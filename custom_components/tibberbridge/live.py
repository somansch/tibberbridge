"""The bridge's live channel: every telegram the meter sends, as it arrives.

Firmware 2064 added a WebSocket at /ws. The bridge pushes each telegram a
Pulse passes on - one every few seconds - as a message that starts with a
header, <device:EUI topic:"sml">, followed by the telegram itself. Nothing
is asked for; the connection is opened once and kept.

It needs an API token with the scope "stream" (or the web server's
password, where the bridge takes that for /ws). A bridge that refuses, or
whose firmware has no /ws yet, is asked again later; the polled entities do
not depend on any of this.
"""

from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
import logging
import re

import aiohttp

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.util import dt as dt_util

from .api import TibberBridgeClient
from .const import CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER, DOMAIN, REQUEST_TIMEOUT
from .sml import OBIS_KEYS, SmlError, parse

_LOGGER = logging.getLogger(__name__)

HEADER = re.compile(rb'^<device:([0-9A-Fa-f]+) topic:"([^"]*)">')

# How long to wait before the channel is opened again: after it dropped,
# after the bridge refused it, and when the firmware does not have it.
RETRY_FIRST = 10
RETRY_LONGEST = 300
RETRY_REFUSED = 300
RETRY_NO_CHANNEL = 3600


def signal_live(entry_id: str) -> str:
    """Sent with a Pulse's EUI whenever a telegram of it has been read."""
    return f"{DOMAIN}_live_{entry_id}"


def live_entity_ids(hass: HomeAssistant, entry: ConfigEntry) -> list[str]:
    """The entry's entities for the meter's readings, by the registry."""
    keys = set(OBIS_KEYS.values())
    return [
        entity.entity_id
        for entity in er.async_entries_for_config_entry(
            er.async_get(hass), entry.entry_id
        )
        if entity.domain == "sensor" and entity.unique_id.rsplit("-", 1)[-1] in keys
    ]


async def async_remove_live_entities(hass: HomeAssistant, entry: ConfigEntry) -> int:
    """Delete the meter's entities and what the recorder holds of them:
    their states and their long-term statistics. Not to be undone - the
    options dialog asks before it comes here."""
    entity_ids = live_entity_ids(hass, entry)
    registry = er.async_get(hass)
    for entity_id in entity_ids:
        registry.async_remove(entity_id)
    if entity_ids and "recorder" in hass.config.components:
        from homeassistant.components.recorder import get_instance

        get_instance(hass).async_clear_statistics(entity_ids)
        await hass.services.async_call(
            "recorder",
            "purge_entities",
            {"entity_id": entity_ids, "keep_days": 0},
            blocking=True,
        )
    return len(entity_ids)


class LiveChannel:
    """Keeps the channel open and holds each Pulse's latest readings."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        client: TibberBridgeClient,
        session: aiohttp.ClientSession,
    ) -> None:
        self.hass = hass
        self.entry = entry
        self._client = client
        self._session = session
        # By the Pulse's EUI, lower case, as the header gives it.
        self.readings: dict[str, dict[str, float]] = {}
        self.received: dict[str, datetime] = {}
        self.connected = False
        self._started: datetime | None = None
        # Why the channel is not open, once the bridge has said so:
        # "refused" (no token, or one without the scope) or "missing".
        self.problem: str | None = None
        self._pending: tuple[str, str] | None = None
        self._unreadable: set[str] = set()

    @property
    def started(self) -> bool:
        return self._started is not None

    def start(self) -> None:
        self._started = dt_util.utcnow()
        self.entry.async_create_background_task(
            self.hass, self._run(), f"{DOMAIN} live {self._client.host}"
        )

    def fresh(self, eui: str, within: float) -> bool:
        """Whether a telegram of this Pulse arrived in the last `within`
        seconds."""
        received = self.received.get(eui)
        return received is not None and dt_util.utcnow() - received <= timedelta(
            seconds=within
        )

    @property
    def _silence(self) -> int:
        """How long the open channel may give nothing before it is opened
        anew: as long as a Pulse may be silent before its readings count
        as gone."""
        return self.entry.options.get(CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER)

    def down(self, within: float) -> bool:
        """Whether the channel should give telegrams and has given none for
        `within` seconds after giving some - or the bridge has refused it
        outright. A bridge
        whose firmware has no channel is not down, it never had one."""
        if self.problem == "missing" or self._started is None:
            return False
        if self.problem == "refused":
            return True
        # Only a channel that has given telegrams in this run can break off:
        # some firmwares open one that no telegram can be read from.
        if not self.received:
            return False
        return dt_util.utcnow() - max(self.received.values()) > timedelta(seconds=within)

    async def _run(self) -> None:
        wait = RETRY_FIRST
        while True:
            try:
                wait = await self._listen() or wait
            except asyncio.CancelledError:
                raise
            except aiohttp.WSServerHandshakeError as err:
                wait = self._refused(err.status)
            except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as err:
                _LOGGER.debug("Live channel of %s: %s", self._client.host, err)
            except Exception:  # noqa: BLE001 - the task must not end
                _LOGGER.exception("Live channel of %s failed", self._client.host)
            finally:
                self.connected = False
            await asyncio.sleep(wait)
            wait = min(wait * 2, RETRY_LONGEST) if wait < RETRY_LONGEST else wait

    def _refused(self, status: int) -> int:
        """The bridge answered the request for the channel with an error
        instead of opening it. Said once in the log, not with every try."""
        problem = "missing" if status == 404 else "refused"
        if problem != self.problem:
            self.problem = problem
            if problem == "missing":
                _LOGGER.info(
                    "%s has no live channel: its firmware does not offer one",
                    self._client.host,
                )
            else:
                _LOGGER.warning(
                    "%s refused the live channel (HTTP %s). The API token was "
                    "removed on the bridge or lacks the scope \"stream\"",
                    self._client.host,
                    status,
                )
        return RETRY_NO_CHANNEL if problem == "missing" else RETRY_REFUSED

    async def _listen(self) -> int | None:
        """One connection, until it ends. Returns the wait before the next
        one when that is not the usual one."""
        async with asyncio.timeout(REQUEST_TIMEOUT):
            ws = await self._session.ws_connect(
                self._client.live_url, **self._client.request_auth
            )
        self.connected = True
        self.problem = None
        _LOGGER.debug("Live channel of %s open", self._client.host)
        try:
            while True:
                message = await ws.receive(timeout=self._silence)
                if message.type == aiohttp.WSMsgType.BINARY:
                    self._message(message.data)
                elif message.type == aiohttp.WSMsgType.TEXT:
                    self._message(message.data.encode("latin-1", "replace"))
                elif message.type in (
                    aiohttp.WSMsgType.CLOSE,
                    aiohttp.WSMsgType.CLOSING,
                    aiohttp.WSMsgType.CLOSED,
                    aiohttp.WSMsgType.ERROR,
                ):
                    break
        finally:
            await ws.close()
        # It was open: the next try starts from the short wait again.
        return RETRY_FIRST

    @callback
    def _message(self, data: bytes) -> None:
        """A header with its telegram - in one message, as the bridge sends
        them, or in two, as its documentation describes them."""
        header = HEADER.match(data)
        if header:
            eui = header.group(1).decode().lower()
            topic = header.group(2).decode("latin-1")
            payload = data[header.end() :]
            if not payload:
                self._pending = (eui, topic)
                return
        elif self._pending:
            eui, topic = self._pending
            payload = data
        else:
            return
        self._pending = None
        if topic != "sml":
            # Meters that do not speak SML come under another topic; what
            # they send is not read here.
            if topic not in self._unreadable:
                self._unreadable.add(topic)
                _LOGGER.info(
                    "%s sends live data of the kind \"%s\", which is not read",
                    self._client.host,
                    topic,
                )
            return
        try:
            readings = parse(payload)
        except SmlError as err:
            _LOGGER.debug("Telegram of %s dropped: %s", eui, err)
            return
        if not readings:
            return
        self.readings[eui] = {**self.readings.get(eui, {}), **readings}
        self.received[eui] = dt_util.utcnow()
        async_dispatcher_send(self.hass, signal_live(self.entry.entry_id), eui)
