"""Binary sensors: whether the bridge answers and talks to Tibber, whether
the Pulse is on the air and on USB power."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN, NODE_OTA_IDLE
from .coordinator import TibberBridgeCoordinator
from .entity import BridgeEntity, NodeEntity, async_add_node_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator: TibberBridgeCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [BridgeOnline(coordinator), BridgeCloud(coordinator), BridgeFirmware(coordinator)]
    )
    async_add_node_entities(
        coordinator,
        entry,
        async_add_entities,
        lambda node_id: [
            NodeConnected(coordinator, node_id),
            NodeFirmware(coordinator, node_id),
            NodeUsbPower(coordinator, node_id),
        ],
    )


# ---- bridge


class BridgeOnline(BridgeEntity, BinarySensorEntity):
    """On while the bridge answers - also while it answers by refusing the
    credentials, which Status then says. Stays available when it does not
    answer: that is the whole point of it."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "online")

    @property
    def available(self) -> bool:
        return True

    @property
    def is_on(self) -> bool:
        return self.coordinator.last_update_success or self.coordinator.auth_failed

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"host": self.coordinator.client.host}


class BridgeCloud(BridgeEntity, BinarySensorEntity):
    """The bridge's MQTT connection to Tibber, which is how readings
    reach the app and the official integration."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "cloud")

    @property
    def is_on(self) -> bool:
        mqtt = self.status.get("mqtt_status") or {}
        return bool(mqtt.get("connected")) and bool(mqtt.get("subscribed"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {"pairing_status": self.status.get("pairing_status")}


class BridgeFirmware(BridgeEntity, BinarySensorEntity):
    """Off reads "up to date", on reads "update available": on while the
    bridge is installing one."""

    _attr_device_class = BinarySensorDeviceClass.UPDATE
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "firmware")

    @property
    def is_on(self) -> bool:
        return bool(self.status.get("ota_update_running"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        firmware = self.status.get("firmware") or {}
        return {"esp": firmware.get("esp"), "efr": firmware.get("efr")}


# ---- node


class NodeConnected(NodeEntity, BinarySensorEntity):
    """On while the Pulse has delivered a packet within the configured
    time. The attributes carry the meter-reading counters and how the
    Pulse is getting on with the meter."""

    _attr_device_class = BinarySensorDeviceClass.CONNECTIVITY

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "connected")

    @property
    def is_on(self) -> bool:
        node = self.node
        last_seen_ms = node.get("last_seen_ms")
        if not isinstance(last_seen_ms, (int, float)):
            return bool(node.get("available"))
        return bool(node.get("available")) and (
            last_seen_ms < self.coordinator.offline_after * 1000
        )

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        node = self.node
        ir = self.report.get("ir") or {}
        seen = node.get("last_seen_ms")
        metrics = self.metrics
        return {
            "seconds_since_last_packet": round(seen / 1000, 1) if isinstance(seen, (int, float)) else None,
            "valid_meter_readings": ir.get("valid_meter_readings_count"),
            "invalid_meter_readings": ir.get("invalid_meter_readings_count"),
            "paired": node.get("paired"),
            "meter_mode": metrics.get("meter_mode"),
            "meter_messages_sent": metrics.get("meter_msg_count_sent_delta"),
        }


class NodeFirmware(NodeEntity, BinarySensorEntity):
    """The Pulse's counterpart of the bridge's Firmware: off reads "up to
    date", on reads "update available" - on while the bridge is passing an
    update to the Pulse. The bridge says "up2date" when there is none, and
    "inactive_node" when it has lost touch with the Pulse for a while -
    neither is an update (NODE_OTA_IDLE). Any other word of it counts as an
    update on its way; the word itself is an attribute."""

    _attr_device_class = BinarySensorDeviceClass.UPDATE
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "firmware")

    @property
    def is_on(self) -> bool | None:
        status = self.node.get("ota_distribute_status")
        if not status:
            return None
        return status not in NODE_OTA_IDLE

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        node = self.node
        return {"version": node.get("version"), "status": node.get("ota_distribute_status")}


class NodeUsbPower(NodeEntity, BinarySensorEntity):

    _attr_device_class = BinarySensorDeviceClass.PLUG

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "usb_power")

    @property
    def is_on(self) -> bool | None:
        value = self.metrics.get("usb_power")
        return None if value is None else bool(value)
