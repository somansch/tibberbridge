"""One poll of the bridge: its status, its nodes, and each node's last
metrics report."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_SCAN_INTERVAL, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, DeviceInfo, format_mac
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed
from homeassistant.util import dt as dt_util

from .api import TibberBridgeAuthError, TibberBridgeClient, TibberBridgeError, is_mac
from .const import (
    BATTERY_CURVES,
    CONF_BATTERY_TYPE,
    CONF_LIVE,
    CONF_LIVE_INTERVAL,
    DEFAULT_LIVE_INTERVAL,
    DEFAULT_BATTERY_TYPE,
    CONF_NODES,
    CONF_OFFLINE_AFTER,
    CONF_TOKEN,
    DEFAULT_OFFLINE_AFTER,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_USERNAME,
    DOMAIN,
    MANUFACTURER,
    MODEL_BRIDGE,
    NODE_MODELS,
)
from .live import LiveChannel

_LOGGER = logging.getLogger(__name__)

# via_device is deprecated since Home Assistant 2026.8 in favour of the
# registry id; older versions know only the identifier tuple.
VIA_DEVICE_ID = "via_device_id" in getattr(DeviceInfo, "__annotations__", {})

# What of a Pulse is remembered with the entry, so that its entities are
# there when Home Assistant starts while the bridge does not answer.
NODE_IDENTITY = ("node_id", "eui", "model", "product_model", "version")


def battery_percent(volts: float | None, kind: str = DEFAULT_BATTERY_TYPE) -> int | None:
    """The charge the voltage stands for, along the curve of that kind of
    cell - the one estimate the integration and the card agree on."""
    if isinstance(volts, bool) or not isinstance(volts, (int, float)):
        return None
    curve = BATTERY_CURVES.get(kind, BATTERY_CURVES[DEFAULT_BATTERY_TYPE])
    if volts >= curve[0][0]:
        return curve[0][1]
    for (high_v, high_p), (low_v, low_p) in zip(curve, curve[1:]):
        if volts >= low_v:
            return round(low_p + (volts - low_v) / (high_v - low_v) * (high_p - low_p))
    return curve[-1][1]


def empty_report(report: dict[str, Any]) -> bool:
    """Whether a metrics answer is the blank one the bridge gives after it
    has started, until the Pulse's next report arrives - minutes later. It
    is all zeros: no report time, 0 V, 0 degrees, no reading counted. Taken
    at its word, that is an empty battery and a Pulse that reads nothing."""
    node = report.get("node") or {}
    stamp = node.get("timestamp")
    if not isinstance(stamp, (int, float)) or stamp <= 0:
        return True
    return not node.get("battery_voltage") and not node.get("node_uptime")


@dataclass
class BridgeData:
    status: dict[str, Any]
    nodes: dict[int, dict[str, Any]]
    # Keyed by node id. A node whose metrics could not be read keeps the
    # last report that was; one the bridge has no report of yet - it has
    # just started - has none, and its figures are unknown.
    metrics: dict[int, dict[str, Any]] = field(default_factory=dict)
    # When this poll's answers arrived: the bridge gives ages and uptimes
    # in milliseconds relative to that moment. None while the bridge has not
    # answered since Home Assistant started (see use_last_known).
    fetched_at: datetime | None = field(default_factory=dt_util.utcnow)


class TibberBridgeCoordinator(DataUpdateCoordinator[BridgeData]):

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.entry = entry
        # The registry id of the bridge device, once it is registered:
        # what a Pulse device points at as its way in.
        self.bridge_device_id: str | None = None
        # Whether the bridge has been asked for its MAC since this start -
        # see _adopt_mac.
        self._mac_asked = False
        session = async_get_clientsession(hass)
        self.client = TibberBridgeClient(
            session,
            entry.data[CONF_HOST],
            entry.data.get(CONF_USERNAME, DEFAULT_USERNAME),
            entry.data.get(CONF_PASSWORD, ""),
            entry.data.get(CONF_TOKEN),
        )
        # The meter's telegrams as they arrive - see live.py. Started by
        # the entry's setup, once the entities are there to take them.
        self.live = LiveChannel(hass, entry, self.client, session)
        super().__init__(
            hass,
            _LOGGER,
            config_entry=entry,
            name=f"{DOMAIN} {self.client.host}",
            update_interval=timedelta(
                seconds=entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
            ),
        )

    @property
    def battery_type(self) -> str:
        kind = self.entry.options.get(CONF_BATTERY_TYPE, DEFAULT_BATTERY_TYPE)
        return kind if kind in BATTERY_CURVES else DEFAULT_BATTERY_TYPE

    def battery(self, volts: float | None) -> int | None:
        """The charge in percent, for the kind of cell set in the options."""
        return battery_percent(volts, self.battery_type)

    @property
    def live_enabled(self) -> bool:
        """Whether the meter's readings are wanted - an option, off unless
        it was switched on."""
        return bool(self.entry.options.get(CONF_LIVE, False))

    @property
    def live_interval(self) -> int:
        return self.entry.options.get(CONF_LIVE_INTERVAL, DEFAULT_LIVE_INTERVAL)

    @property
    def offline_after(self) -> int:
        return self.entry.options.get(CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER)

    @property
    def auth_failed(self) -> bool:
        """The bridge answered the last poll, and refused the credentials.
        Home Assistant stops polling then, until they are entered again."""
        return not self.last_update_success and isinstance(
            self.last_exception, ConfigEntryAuthFailed
        )

    async def _async_update_data(self) -> BridgeData:
        try:
            status = await self.client.async_status()
            nodes = await self.client.async_nodes()
        except TibberBridgeAuthError as err:
            raise ConfigEntryAuthFailed from err
        except TibberBridgeError as err:
            raise UpdateFailed(str(err)) from err
        # Before the metrics are asked for: the ages in the two answers
        # above count from here, and a slow metrics request must not make
        # the bridge look as if it had booted later.
        fetched_at = dt_util.utcnow()

        previous = self.data.metrics if self.data else {}
        metrics: dict[int, dict[str, Any]] = {}
        by_id: dict[int, dict[str, Any]] = {}
        for node in nodes:
            node_id = node["node_id"]
            by_id[node_id] = node
            try:
                report = await self.client.async_node_metrics(node_id)
                if not empty_report(report):
                    metrics[node_id] = report
            except TibberBridgeAuthError as err:
                raise ConfigEntryAuthFailed from err
            except TibberBridgeError as err:
                _LOGGER.debug("Metrics of node %s not read: %s", node_id, err)
                if node_id in previous:
                    metrics[node_id] = previous[node_id]
        data = BridgeData(status=status, nodes=by_id, metrics=metrics, fetched_at=fetched_at)
        self._remember_nodes(by_id)
        self._sync_devices(data)
        await self._adopt_mac()
        return data

    # ---- what is kept for a start without the bridge

    def known_nodes(self) -> dict[int, dict[str, Any]]:
        """The Pulses the bridge had when it last answered."""
        nodes: dict[int, dict[str, Any]] = {}
        for node in self.entry.data.get(CONF_NODES) or []:
            if isinstance(node, dict) and isinstance(node.get("node_id"), int):
                nodes[node["node_id"]] = dict(node)
        return nodes

    def use_last_known(self) -> None:
        """Until the bridge has answered once: no status, and the Pulses it
        had when it last did. The entities are set up from that, so Status
        and Online can say that the bridge does not answer - which a setup
        that waits for the bridge never could."""
        if self.data is None:
            self.data = BridgeData(status={}, nodes=self.known_nodes(), metrics={}, fetched_at=None)

    def _remember_nodes(self, nodes: dict[int, dict[str, Any]]) -> None:
        known = [
            {key: node[key] for key in NODE_IDENTITY if node.get(key) is not None}
            for _, node in sorted(nodes.items())
        ]
        # An empty list is not taken for "no Pulse any more": one bad
        # answer must not take the entities away at the next start.
        if known and known != (self.entry.data.get(CONF_NODES) or []):
            self.hass.config_entries.async_update_entry(
                self.entry, data={**self.entry.data, CONF_NODES: known}
            )

    async def _adopt_mac(self) -> None:
        """An entry set up while the bridge's parameter list could not be
        read is known by its address instead of its MAC. Discovery and
        Reconfigure both go by the MAC, so it is asked for again here, once
        per start, and taken as soon as the bridge gives it."""
        if self._mac_asked or is_mac(self.entry.unique_id):
            return
        self._mac_asked = True
        try:
            mac = (await self.client.async_identity()).get("mac") or ""
        except TibberBridgeError:
            return
        if not is_mac(mac):
            return
        for other in self.hass.config_entries.async_entries(DOMAIN):
            if other.entry_id != self.entry.entry_id and other.unique_id == mac:
                return
        self.hass.config_entries.async_update_entry(self.entry, unique_id=mac)

    # ---- devices

    def register_bridge_device(self) -> None:
        """Registers the bridge before any entity does, so that the Pulse
        devices can point at it by registry id."""
        device = dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id, **self._bridge_device_fields()
        )
        self.bridge_device_id = device.id

    @staticmethod
    def _bridge_versions(status: dict[str, Any]) -> str | None:
        firmware = status.get("firmware") or {}
        versions = [
            f"{label} {firmware[key]}"
            for key, label in (("esp", "ESP"), ("efr", "EFR"))
            if firmware.get(key)
        ]
        return " · ".join(versions) or None

    def _sync_devices(self, data: BridgeData) -> None:
        """A device's firmware version is written when its first entity is
        added and not again; an update of the bridge or of a Pulse would
        show the old one until the entry is reloaded."""
        registry = dr.async_get(self.hass)
        if self.bridge_device_id and (device := registry.async_get(self.bridge_device_id)):
            version = self._bridge_versions(data.status)
            if version and device.sw_version != version:
                registry.async_update_device(device.id, sw_version=version)
        for node in data.nodes.values():
            eui, version = node.get("eui"), node.get("version")
            if not eui or not version:
                continue
            # By identifier and config entry, where Home Assistant has that
            # lookup: identifiers are no longer unique across entries, and
            # the one without the entry stops working in 2027.8.
            if hasattr(registry, "async_get_device_by_identifier"):
                device = registry.async_get_device_by_identifier(
                    (DOMAIN, eui), self.entry.entry_id
                )
            else:
                device = registry.async_get_device(identifiers={(DOMAIN, eui)})
            if device and device.sw_version != version:
                registry.async_update_device(device.id, sw_version=version)

    def _bridge_device_fields(self) -> dict[str, Any]:
        """The bridge's device as plain fields: a device info is a dataclass
        since Home Assistant 2026.12 and can no longer be unpacked or
        written to by key."""
        status = self.data.status if self.data else {}
        mac = self.entry.unique_id or ""
        fields: dict[str, Any] = {
            "identifiers": {(DOMAIN, self.entry.entry_id)},
            "name": self.entry.title,
            "manufacturer": MANUFACTURER,
            "model": MODEL_BRIDGE,
            "configuration_url": self.client.base_url,
        }
        # Left out rather than emptied while the bridge has not answered.
        if version := self._bridge_versions(status):
            fields["sw_version"] = version
        if is_mac(mac):
            fields["connections"] = {(CONNECTION_NETWORK_MAC, format_mac(mac))}
        return fields

    @property
    def bridge_device(self) -> DeviceInfo:
        return DeviceInfo(**self._bridge_device_fields())

    def node_eui(self, node_id: int) -> str | None:
        """A Pulse's EUI as the live channel names it: lower case."""
        node = self.data.nodes.get(node_id, {}) if self.data else {}
        eui = node.get("eui")
        return eui.lower() if isinstance(eui, str) and eui else None

    def node_of_eui(self, eui: str) -> int | None:
        for node_id in self.data.nodes if self.data else ():
            if self.node_eui(node_id) == eui:
                return node_id
        return None

    def node_device(self, node_id: int) -> DeviceInfo:
        node = self.data.nodes.get(node_id, {}) if self.data else {}
        eui = node.get("eui") or f"{self.entry.entry_id}-node-{node_id}"
        model = NODE_MODELS.get(node.get("model", ""), node.get("model") or "Tibber Pulse")
        name = model
        if self.data and len(self.data.nodes) > 1:
            name = f"{model} {node_id}"
        fields: dict[str, Any] = {
            "identifiers": {(DOMAIN, eui)},
            "name": name,
            "manufacturer": MANUFACTURER,
            "model": model,
            "model_id": node.get("product_model") or None,
            "serial_number": node.get("eui") or None,
            "sw_version": node.get("version") or None,
        }
        if VIA_DEVICE_ID and self.bridge_device_id:
            fields["via_device_id"] = self.bridge_device_id
        else:
            fields["via_device"] = (DOMAIN, self.entry.entry_id)
        return DeviceInfo(**fields)
