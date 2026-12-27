"""The Tibber Bridge's local web server.

Tibber ships the bridge with a web server that is off unless the user
switches it on (parameter webserver_force_enable). Behind a sign-in - the web
server's password, or since firmware 2064 an API token made on the bridge's
"API tokens" page - it serves JSON about the bridge itself and about every
Pulse paired to it.
The paths below are those of the 2025/2026 firmware; older firmware had
/nodes/<id>/metrics and friends, which this firmware no longer answers.
"""

from __future__ import annotations

import asyncio
import logging
from typing import Any

import aiohttp

from .const import REQUEST_TIMEOUT

_LOGGER = logging.getLogger(__name__)


class TibberBridgeError(Exception):
    """The bridge answered, but not with what was asked for."""


class TibberBridgeAuthError(TibberBridgeError):
    """The bridge refused the credentials."""


class TibberBridgeConnectionError(TibberBridgeError):
    """The bridge could not be reached."""


def normalize_host(host: str) -> str:
    """Just the host: no scheme, no path, no trailing slash."""
    host = host.strip()
    for prefix in ("http://", "https://"):
        if host.lower().startswith(prefix):
            host = host[len(prefix):]
    return host.split("/", 1)[0].strip()


def is_mac(value: str | None) -> bool:
    """Whether this is a MAC as the bridge gives it: twelve hex digits."""
    text = value or ""
    return len(text) == 12 and all(c in "0123456789abcdef" for c in text.lower())


class TibberBridgeClient:
    """Reads the bridge's JSON endpoints."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        host: str,
        username: str = "",
        password: str = "",
        token: str | None = None,
    ) -> None:
        self._session = session
        self.host = normalize_host(host)
        self.token = (token or "").strip() or None
        self._auth = None if self.token else aiohttp.BasicAuth(username, password)

    @property
    def base_url(self) -> str:
        return f"http://{self.host}"

    @property
    def live_url(self) -> str:
        """The live channel, limited to the telegrams as the meter sends
        them: the decoded kind needs a module the bridge does not have."""
        return f"ws://{self.host}/ws?kind=raw"

    @property
    def request_auth(self) -> dict[str, Any]:
        """The sign-in as the arguments of a request: the token as a
        header, else the username and password."""
        if self.token:
            return {"headers": {"Authorization": f"Bearer {self.token}"}}
        return {"auth": self._auth}

    async def _get_json(self, path: str) -> Any:
        url = f"{self.base_url}{path}"
        try:
            async with asyncio.timeout(REQUEST_TIMEOUT):
                async with self._session.get(url, **self.request_auth) as response:
                    if response.status == 401:
                        raise TibberBridgeAuthError("credentials refused")
                    if response.status != 200:
                        raise TibberBridgeError(f"{path}: HTTP {response.status}")
                    # The bridge labels its JSON text/html.
                    return await response.json(content_type=None)
        except (aiohttp.ClientError, asyncio.TimeoutError, OSError) as err:
            raise TibberBridgeConnectionError(f"{self.host}: {err}") from err
        except ValueError as err:
            raise TibberBridgeError(f"{path}: not JSON") from err

    async def async_status(self) -> dict[str, Any]:
        """Uptime, firmware, Wi-Fi and the connection to Tibber's cloud."""
        data = await self._get_json("/status.json?timeout=0")
        if not isinstance(data, dict):
            raise TibberBridgeError("status.json: unexpected shape")
        return data

    async def async_nodes(self) -> list[dict[str, Any]]:
        """Every Pulse paired to the bridge, with its radio link."""
        data = await self._get_json("/nodes.json")
        if not isinstance(data, list):
            raise TibberBridgeError("nodes.json: unexpected shape")
        return [node for node in data if isinstance(node, dict) and "node_id" in node]

    async def async_node_metrics(self, node_id: int) -> dict[str, Any]:
        """What the Pulse last reported about itself: battery, temperature,
        uptime, meter readings. Sent by the Pulse every five minutes at the
        most, and often less often; the bridge hands out the last report it
        got."""
        data = await self._get_json(f"/node_metrics.json?node_id={node_id}")
        if not isinstance(data, dict):
            raise TibberBridgeError("node_metrics.json: unexpected shape")
        return data

    async def async_identity(self) -> dict[str, str]:
        """The bridge's hostname and MAC, from its parameter list.

        Only those two leave this method: the list also holds the web
        server's password and the Wi-Fi credentials, which must never end
        up in a log, a diagnostic or an attribute.
        """
        data = await self._get_json("/params.json")
        wanted = {"hostname": "", "mqtt_client_id": ""}
        if isinstance(data, list):
            for param in data:
                if not isinstance(param, dict):
                    continue
                name = param.get("name")
                if name in wanted:
                    value = param.get("value")
                    if isinstance(value, list) and value:
                        value = value[0]
                    if isinstance(value, str):
                        wanted[name] = value
        return {"hostname": wanted["hostname"], "mac": wanted["mqtt_client_id"].lower()}
