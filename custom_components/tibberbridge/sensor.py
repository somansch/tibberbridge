"""Sensors: the bridge's Wi-Fi and boot time, the Pulse's battery,
temperature, radio link and boot time."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    PERCENTAGE,
    EntityCategory,
    UnitOfElectricPotential,
    UnitOfTemperature,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import (
    BATTERY_EMPTY_VOLTS,
    BATTERY_FULL_VOLTS,
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_WARN,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_WARN,
    DOMAIN,
    NODE_MODELS,
    STATUS_BATTERY_CRITICAL,
    STATUS_BATTERY_LOW,
    STATUS_BRIDGE_OFFLINE,
    STATUS_CLOUD_OFFLINE,
    STATUS_NO_METER_DATA,
    STATUS_OK,
    STATUS_OPTIONS,
    STATUS_PULSE_DISCONNECTED,
    STATUS_RADIO_CRITICAL,
    STATUS_RADIO_WEAK,
    STATUS_UPDATING,
    STATUS_WIFI_CRITICAL,
    STATUS_WIFI_WEAK,
    SIGNAL_THRESHOLDS,
)
from .coordinator import TibberBridgeCoordinator, battery_percent
from .entity import BridgeEntity, NodeEntity, stable_timestamp

BOOT_TOLERANCE = timedelta(seconds=15)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator: TibberBridgeCoordinator = hass.data[DOMAIN][entry.entry_id]
    entities: list[SensorEntity] = [
        BridgeStatus(coordinator),
        BridgeWifiSignal(coordinator),
        BridgeLastBoot(coordinator),
    ]
    for node_id in coordinator.data.nodes:
        entities += [
            NodeBattery(coordinator, node_id),
            NodeBatteryVoltage(coordinator, node_id),
            NodeTemperature(coordinator, node_id),
            NodeSignal(coordinator, node_id),
            NodeLastBoot(coordinator, node_id),
        ]
    async_add_entities(entities)


# ---- bridge


class BridgeStatus(BridgeEntity, SensorEntity):
    """The card's status pill as an entity: "ok" while all is well, else
    the first thing wrong, in the order it matters - the bridge, its link
    to Tibber, each Pulse's link; then whatever is critical - a battery,
    the Wi-Fi, a radio link - before whatever is only weak, and last a
    firmware update.
    Stays available while the bridge does not answer: that is one of the
    things it is for. `level` reads ok, warn or bad, the pill's colour."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUS_OPTIONS

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "status")

    @property
    def available(self) -> bool:
        return True

    def _assess(self) -> tuple[str, str, dict[str, Any]]:
        """(state, level, attributes) of the bridge as it stands."""
        coordinator = self.coordinator
        if not coordinator.last_update_success or coordinator.data is None:
            return STATUS_BRIDGE_OFFLINE, "bad", {}
        data = coordinator.data
        mqtt = data.status.get("mqtt_status") or {}
        if not (mqtt.get("connected") and mqtt.get("subscribed")):
            return STATUS_CLOUD_OFFLINE, "bad", {}
        limit_ms = coordinator.offline_after * 1000
        for node_id in sorted(data.nodes):
            node = data.nodes[node_id]
            seen = node.get("last_seen_ms")
            connected = bool(node.get("available"))
            if isinstance(seen, (int, float)):
                connected = connected and seen < limit_ms
            if not connected:
                return STATUS_PULSE_DISCONNECTED, "bad", self._pulse(node_id, node)
        # On the air but reading nothing: its last report counted no valid
        # reading from the meter - the reading head is off the meter's port,
        # or the Pulse is still looking for it. Tibber gets no figures then.
        for node_id in sorted(data.nodes):
            ir = (data.metrics.get(node_id) or {}).get("ir") or {}
            valid = ir.get("valid_meter_readings_count")
            if isinstance(valid, (int, float)) and valid == 0:
                return STATUS_NO_METER_DATA, "bad", self._pulse(node_id, data.nodes[node_id])
        options = coordinator.entry.options
        limit = {key: options.get(key, default) for key, default, *_ in SIGNAL_THRESHOLDS}
        warn = options.get(CONF_BATTERY_WARN, DEFAULT_BATTERY_WARN)
        critical = options.get(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL)
        bad: list[tuple[str, str, dict[str, Any]]] = []
        weak: list[tuple[str, str, dict[str, Any]]] = []
        # Batteries first, then the bridge's Wi-Fi, then each radio link: the
        # first critical one wins, and only without any the first weak one.
        for node_id in sorted(data.nodes):
            metrics = (data.metrics.get(node_id) or {}).get("node") or {}
            if metrics.get("usb_power"):
                continue
            percent = battery_percent(metrics.get("battery_voltage"))
            if percent is None:
                continue
            extra = {**self._pulse(node_id, data.nodes[node_id]), "battery": percent}
            if percent < critical:
                bad.append((STATUS_BATTERY_CRITICAL, "bad", extra))
            elif percent < warn:
                weak.append((STATUS_BATTERY_LOW, "warn", extra))
        wifi = (data.status.get("wifi_status") or {}).get("rssi")
        if isinstance(wifi, (int, float)):
            if wifi < limit["wifi_critical"]:
                bad.append((STATUS_WIFI_CRITICAL, "bad", {"signal": wifi}))
            elif wifi < limit["wifi_weak"]:
                weak.append((STATUS_WIFI_WEAK, "warn", {"signal": wifi}))
        for node_id in sorted(data.nodes):
            node = data.nodes[node_id]
            rssi = node.get("rssi")
            if not isinstance(rssi, (int, float)):
                rssi = node.get("average_rssi")
            if not isinstance(rssi, (int, float)):
                continue
            extra = {**self._pulse(node_id, node), "signal": rssi}
            if rssi < limit["radio_critical"]:
                bad.append((STATUS_RADIO_CRITICAL, "bad", extra))
            elif rssi < limit["radio_weak"]:
                weak.append((STATUS_RADIO_WEAK, "warn", extra))
        if bad:
            return bad[0]
        if weak:
            return weak[0]
        if data.status.get("ota_update_running"):
            return STATUS_UPDATING, "warn", {}
        return STATUS_OK, "ok", {}

    @staticmethod
    def _pulse(node_id: int, node: dict[str, Any]) -> dict[str, Any]:
        model = NODE_MODELS.get(node.get("model", ""), node.get("model") or "Tibber Pulse")
        return {"pulse": f"{model} {node_id}"}

    @property
    def native_value(self) -> str:
        return self._assess()[0]

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        _, level, extra = self._assess()
        return {"level": level, **extra}


class BridgeWifiSignal(BridgeEntity, SensorEntity):

    _attr_device_class = SensorDeviceClass.SIGNAL_STRENGTH
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = SIGNAL_STRENGTH_DECIBELS_MILLIWATT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "wifi_signal")

    @property
    def native_value(self) -> int | None:
        return (self.status.get("wifi_status") or {}).get("rssi")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        wifi = self.status.get("wifi_status") or {}
        return {
            "connected": wifi.get("connected"),
            "ssid": wifi.get("ssid"),
            "ip": wifi.get("ip"),
            "access_point": wifi.get("bssid"),
        }


class BridgeLastBoot(BridgeEntity, SensorEntity):

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "last_boot")
        self._value: datetime | None = None

    @property
    def native_value(self) -> datetime | None:
        up_ms = self.status.get("up_time")
        if not isinstance(up_ms, (int, float)):
            return self._value
        current = self.coordinator.data.fetched_at - timedelta(milliseconds=up_ms)
        self._value = stable_timestamp(self._value, current, BOOT_TOLERANCE)
        return self._value


# ---- node


def _report_time(report: dict[str, Any]) -> datetime | None:
    """When the Pulse made its last metrics report."""
    stamp = (report.get("node") or {}).get("timestamp")
    if not isinstance(stamp, (int, float)) or stamp <= 0:
        return None
    return dt_util.utc_from_timestamp(stamp)


class NodeBattery(NodeEntity, SensorEntity):
    """The battery as a percentage: a straight line from BATTERY_EMPTY_VOLTS
    to BATTERY_FULL_VOLTS, so an estimate. The voltage sensor beside it
    is the measurement."""

    _attr_device_class = SensorDeviceClass.BATTERY
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = PERCENTAGE

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "battery")

    @property
    def native_value(self) -> int | None:
        return battery_percent(self.metrics.get("battery_voltage"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "voltage": self.metrics.get("battery_voltage"),
            "empty_at": BATTERY_EMPTY_VOLTS,
            "full_at": BATTERY_FULL_VOLTS,
        }


class NodeBatteryVoltage(NodeEntity, SensorEntity):

    _attr_device_class = SensorDeviceClass.VOLTAGE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfElectricPotential.VOLT
    _attr_suggested_display_precision = 2

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "battery_voltage")

    @property
    def native_value(self) -> float | None:
        return self.metrics.get("battery_voltage")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        reported = _report_time(self.report)
        return {
            "usb_power": self.metrics.get("usb_power"),
            "reported_at": reported.isoformat() if reported else None,
        }


class NodeTemperature(NodeEntity, SensorEntity):

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_suggested_display_precision = 0

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "temperature")

    @property
    def native_value(self) -> float | None:
        return self.metrics.get("temperature")


class NodeSignal(NodeEntity, SensorEntity):
    """How the bridge hears the Pulse. The attributes add the link's
    quality and delivery ratio, and how the Pulse hears the bridge."""

    _attr_device_class = SensorDeviceClass.SIGNAL_STRENGTH
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = SIGNAL_STRENGTH_DECIBELS_MILLIWATT
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "signal")

    @property
    def native_value(self) -> int | None:
        return self.node.get("rssi")

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        node = self.node
        return {
            "average_rssi": node.get("average_rssi"),
            "link_quality": node.get("lqi"),
            "average_link_quality": node.get("average_lqi"),
            "packet_delivery_ratio": node.get("pdr"),
            "rssi_at_pulse": self.metrics.get("avg_rssi"),
        }


class NodeLastBoot(NodeEntity, SensorEntity):

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "last_boot")
        self._value: datetime | None = None

    @property
    def native_value(self) -> datetime | None:
        # The report carries both the moment it was made and the uptime
        # at that moment, so the boot time needs no smoothing.
        up_ms = self.metrics.get("node_uptime")
        reported = _report_time(self.report)
        if reported is None or not isinstance(up_ms, (int, float)):
            return self._value
        self._value = reported - timedelta(milliseconds=up_ms)
        return self._value
