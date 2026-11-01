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

from .api import TibberBridgeAuthError, TibberBridgeClient, TibberBridgeError
from .const import (
    BATTERY_EMPTY_VOLTS,
    BATTERY_FULL_VOLTS,
    CONF_OFFLINE_AFTER,
    DEFAULT_OFFLINE_AFTER,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    MANUFACTURER,
    MODEL_BRIDGE,
    NODE_MODELS,
)

_LOGGER = logging.getLogger(__name__)

# via_device is deprecated since Home Assistant 2026.8 in favour of the
# registry id; older versions know only the identifier tuple.
VIA_DEVICE_ID = "via_device_id" in getattr(DeviceInfo, "__annotations__", {})


def battery_percent(volts: float | None) -> int | None:
    """The battery as a share of the way from empty to full, a straight
    line - the one estimate the integration and the card agree on."""
    if not isinstance(volts, (int, float)):
        return None
    share = (volts - BATTERY_EMPTY_VOLTS) / (BATTERY_FULL_VOLTS - BATTERY_EMPTY_VOLTS)
    return round(max(0.0, min(1.0, share)) * 100)


@dataclass
class BridgeData:
    status: dict[str, Any]
    nodes: dict[int, dict[str, Any]]
    # Keyed by node id. A node whose metrics could not be read keeps the
    # last report that was.
    metrics: dict[int, dict[str, Any]] = field(default_factory=dict)
    # When this poll's answers arrived: the bridge gives ages and uptimes
    # in milliseconds relative to that moment.
    fetched_at: datetime = field(default_factory=dt_util.utcnow)


class TibberBridgeCoordinator(DataUpdateCoordinator[BridgeData]):

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.entry = entry
        # The registry id of the bridge device, once it is registered:
        # what a Pulse device points at as its way in.
        self.bridge_device_id: str | None = None
        self.client = TibberBridgeClient(
            async_get_clientsession(hass),
            entry.data[CONF_HOST],
            entry.data[CONF_USERNAME],
            entry.data[CONF_PASSWORD],
        )
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN} {self.client.host}",
            update_interval=timedelta(
                seconds=entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
            ),
        )

    @property
    def offline_after(self) -> int:
        return self.entry.options.get(CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER)

    async def _async_update_data(self) -> BridgeData:
        try:
            status = await self.client.async_status()
            nodes = await self.client.async_nodes()
        except TibberBridgeAuthError as err:
            raise ConfigEntryAuthFailed from err
        except TibberBridgeError as err:
            raise UpdateFailed(str(err)) from err

        previous = self.data.metrics if self.data else {}
        metrics: dict[int, dict[str, Any]] = {}
        by_id: dict[int, dict[str, Any]] = {}
        for node in nodes:
            node_id = node["node_id"]
            by_id[node_id] = node
            try:
                metrics[node_id] = await self.client.async_node_metrics(node_id)
            except TibberBridgeAuthError as err:
                raise ConfigEntryAuthFailed from err
            except TibberBridgeError as err:
                _LOGGER.debug("Metrics of node %s not read: %s", node_id, err)
                if node_id in previous:
                    metrics[node_id] = previous[node_id]
        return BridgeData(status=status, nodes=by_id, metrics=metrics)

    # ---- devices

    def register_bridge_device(self) -> None:
        """Registers the bridge before any entity does, so that the Pulse
        devices can point at it by registry id."""
        device = dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id, **self.bridge_device
        )
        self.bridge_device_id = device.id

    @property
    def bridge_device(self) -> DeviceInfo:
        status = self.data.status if self.data else {}
        firmware = status.get("firmware") or {}
        versions = [
            f"{label} {firmware[key]}"
            for key, label in (("esp", "ESP"), ("efr", "EFR"))
            if firmware.get(key)
        ]
        mac = self.entry.unique_id or ""
        info = DeviceInfo(
            identifiers={(DOMAIN, self.entry.entry_id)},
            name=self.entry.title,
            manufacturer=MANUFACTURER,
            model=MODEL_BRIDGE,
            sw_version=" · ".join(versions) or None,
            configuration_url=self.client.base_url,
        )
        if len(mac) == 12:
            info["connections"] = {(CONNECTION_NETWORK_MAC, format_mac(mac))}
        return info

    def node_device(self, node_id: int) -> DeviceInfo:
        node = self.data.nodes.get(node_id, {}) if self.data else {}
        eui = node.get("eui") or f"{self.entry.entry_id}-node-{node_id}"
        model = NODE_MODELS.get(node.get("model", ""), node.get("model") or "Tibber Pulse")
        name = model
        if self.data and len(self.data.nodes) > 1:
            name = f"{model} {node_id}"
        info = DeviceInfo(
            identifiers={(DOMAIN, eui)},
            name=name,
            manufacturer=MANUFACTURER,
            model=model,
            model_id=node.get("product_model") or None,
            serial_number=node.get("eui") or None,
            sw_version=node.get("version") or None,
        )
        if VIA_DEVICE_ID and self.bridge_device_id:
            info["via_device_id"] = self.bridge_device_id
        else:
            info["via_device"] = (DOMAIN, self.entry.entry_id)
        return info
