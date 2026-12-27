"""Sensors: the bridge's Wi-Fi and boot time, the Pulse's battery,
temperature, radio link and boot time - and, from the live channel, what
the meter itself reports."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.components.sensor import (
    RestoreSensor,
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    DEGREE,
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    PERCENTAGE,
    EntityCategory,
    UnitOfElectricCurrent,
    UnitOfElectricPotential,
    UnitOfEnergy,
    UnitOfFrequency,
    UnitOfPower,
    UnitOfTemperature,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.event import async_call_later
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.util import dt as dt_util

from .const import (
    BATTERY_CURVES,
    BATTERY_HYSTERESIS,
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_WARN,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_WARN,
    DOMAIN,
    NODE_MODELS,
    SIGNAL_HYSTERESIS,
    STATUS_AUTH_FAILED,
    STATUS_BATTERY_CRITICAL,
    STATUS_BATTERY_LOW,
    STATUS_BRIDGE_OFFLINE,
    STATUS_CLOUD_OFFLINE,
    STATUS_LIVE_DOWN,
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
from .coordinator import TibberBridgeCoordinator
from .entity import BridgeEntity, NodeEntity, async_add_node_entities, boot_time
from .live import signal_live

# How far a boot time kept across a restart of Home Assistant may lie from
# the one worked out afresh and still be the same boot - see boot_time. The
# bridge's wanders by seconds, a Pulse's by half a minute.
BRIDGE_BOOT_TOLERANCE = timedelta(seconds=60)
NODE_BOOT_TOLERANCE = timedelta(seconds=120)
# How many spells of a problem the Status sensor keeps in "episode".
EPISODE_SPELLS = 20


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator: TibberBridgeCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_entities(
        [BridgeStatus(coordinator), BridgeWifiSignal(coordinator), BridgeLastBoot(coordinator)]
    )
    async_add_node_entities(
        coordinator,
        entry,
        async_add_entities,
        lambda node_id: [
            NodeBattery(coordinator, node_id),
            NodeBatteryVoltage(coordinator, node_id),
            NodeTemperature(coordinator, node_id),
            NodeSignal(coordinator, node_id),
            NodeLastBoot(coordinator, node_id),
        ],
    )

    # The meter's readings exist once a telegram has brought them: which
    # ones a meter sends is not known before, and a bridge without the live
    # channel sends none.
    live_added: set[tuple[int, str]] = set()

    @callback
    def _live(eui: str) -> None:
        node_id = coordinator.node_of_eui(eui)
        if node_id is None:
            return
        new = [
            key
            for key in coordinator.live.readings.get(eui, {})
            if key in LIVE_SENSORS and (node_id, key) not in live_added
        ]
        if not new:
            return
        live_added.update((node_id, key) for key in new)
        async_add_entities([NodeLiveSensor(coordinator, node_id, key) for key in new])

    entry.async_on_unload(
        async_dispatcher_connect(hass, signal_live(entry.entry_id), _live)
    )


# ---- bridge


def _grade(
    held: str | None, value: float, weak: float, critical: float, margin: float
) -> str | None:
    """A figure against its two thresholds: "bad" below the critical one,
    "warn" below the weak one, else nothing. A level it was held at before
    is left only once the figure is the margin above that threshold."""
    if value < critical or (held == "bad" and value < critical + margin):
        return "bad"
    if value < weak or (held in ("warn", "bad") and value < weak + margin):
        return "warn"
    return None


class BridgeStatus(BridgeEntity, RestoreEntity, SensorEntity):
    """The card's status pill as an entity: "ok" while all is well, else
    the first thing wrong, in the order it matters - the bridge, its
    credentials, its link to Tibber, each Pulse's link; then whatever is
    critical - a battery, the Wi-Fi, a radio link - before whatever is only
    weak, and last a firmware update.
    Stays available while the bridge does not answer: that is one of the
    things it is for. `level` reads ok, warn or bad, the pill's colour.

    It has a memory, which is why it is worked out once per poll and not
    whenever it is read:
    - `levels` holds what is weak or critical right now, per link and per
      battery. A figure counts as fine again only a margin above its
      threshold (see _grade), and the card colours by the same word.
    - `problem_since` and `episode` say since when the status has not been
      "ok" and which states it went through, each with its start and end.
      The blueprint reads from them whether a problem was reported, which
      the last state before "ok" alone does not tell. On "ok" the episode
      is that of the last problem.
    """

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUS_OPTIONS
    # Plumbing for the card and the blueprint, of no use in the history.
    _unrecorded_attributes = frozenset({"levels", "episode"})

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "status")
        self._state: str | None = None
        self._level = "ok"
        self._extra: dict[str, Any] = {}
        self._levels: dict[str, str] = {}
        self._problem_since: str | None = None
        self._episode: list[dict[str, Any]] = []

    @property
    def available(self) -> bool:
        return True

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state in STATUS_OPTIONS:
            self._state = last.state
            levels = last.attributes.get("levels")
            if isinstance(levels, dict):
                self._levels = {
                    str(key): value for key, value in levels.items() if value in ("warn", "bad")
                }
            episode = last.attributes.get("episode")
            if isinstance(episode, list):
                self._episode = [
                    dict(spell)
                    for spell in episode
                    if isinstance(spell, dict) and spell.get("state") in STATUS_OPTIONS
                ][-EPISODE_SPELLS:]
            if last.state != STATUS_OK:
                since = last.attributes.get("problem_since")
                changed = last.last_changed.isoformat(timespec="seconds")
                self._problem_since = since if isinstance(since, str) else changed
                # Written by a version from before the episode was kept.
                if not self._episode or self._episode[-1].get("end") is not None:
                    self._episode = [{"state": last.state, "start": changed, "end": None}]
        self._update()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._update()
        super()._handle_coordinator_update()

    def _update(self) -> None:
        """Take the bridge as it stands now, and keep the course of it."""
        state, self._level, self._extra, self._levels = self._assess()
        previous = self._state
        if state == previous:
            return
        self._state = state
        now = dt_util.utcnow().isoformat(timespec="seconds")
        # New dicts, not the old ones changed: the state written before
        # this one still holds those.
        episode = [dict(spell) for spell in self._episode]
        if episode and episode[-1].get("end") is None:
            episode[-1]["end"] = now
        if state == STATUS_OK:
            self._problem_since = None
        else:
            if previous in (None, STATUS_OK) or self._problem_since is None:
                episode = []
                self._problem_since = now
            episode.append({"state": state, "start": now, "end": None})
        self._episode = episode[-EPISODE_SPELLS:]

    def _assess(self) -> tuple[str, str, dict[str, Any], dict[str, str]]:
        """(state, level, attributes, levels) of the bridge as it stands."""
        coordinator = self.coordinator
        held = self._levels
        # Without an answer nothing is known of the links; what was weak
        # before is kept as it was, for when the bridge is back.
        if coordinator.auth_failed:
            return STATUS_AUTH_FAILED, "bad", {}, held
        data = coordinator.data
        if not coordinator.last_update_success or data is None or data.fetched_at is None:
            return STATUS_BRIDGE_OFFLINE, "bad", {}, held

        options = coordinator.entry.options
        limit = {key: options.get(key, default) for key, default, *_ in SIGNAL_THRESHOLDS}
        warn = options.get(CONF_BATTERY_WARN, DEFAULT_BATTERY_WARN)
        critical = options.get(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL)
        levels: dict[str, str] = {}
        bad: list[tuple[str, str, dict[str, Any]]] = []
        weak: list[tuple[str, str, dict[str, Any]]] = []

        def note(key: str, level: str | None, states: tuple[str, str], extra: dict[str, Any]) -> None:
            if level is None:
                return
            levels[key] = level
            if level == "bad":
                bad.append((states[1], "bad", extra))
            else:
                weak.append((states[0], "warn", extra))

        # Batteries first, then the bridge's Wi-Fi, then each radio link: the
        # first critical one wins, and only without any the first weak one.
        for node_id in sorted(data.nodes):
            metrics = (data.metrics.get(node_id) or {}).get("node") or {}
            if metrics.get("usb_power"):
                continue
            percent = coordinator.battery(metrics.get("battery_voltage"))
            if percent is None:
                continue
            key = f"battery_{node_id}"
            note(
                key,
                _grade(held.get(key), percent, warn, critical, BATTERY_HYSTERESIS),
                (STATUS_BATTERY_LOW, STATUS_BATTERY_CRITICAL),
                {**self._pulse(node_id, data.nodes[node_id]), "battery": percent},
            )
        wifi = (data.status.get("wifi_status") or {}).get("rssi")
        if isinstance(wifi, (int, float)):
            note(
                "wifi",
                _grade(held.get("wifi"), wifi, limit["wifi_weak"], limit["wifi_critical"], SIGNAL_HYSTERESIS),
                (STATUS_WIFI_WEAK, STATUS_WIFI_CRITICAL),
                {"signal": wifi},
            )
        for node_id in sorted(data.nodes):
            node = data.nodes[node_id]
            rssi = node.get("rssi")
            if not isinstance(rssi, (int, float)):
                rssi = node.get("average_rssi")
            if not isinstance(rssi, (int, float)):
                continue
            key = f"radio_{node_id}"
            note(
                key,
                _grade(held.get(key), rssi, limit["radio_weak"], limit["radio_critical"], SIGNAL_HYSTERESIS),
                (STATUS_RADIO_WEAK, STATUS_RADIO_CRITICAL),
                {**self._pulse(node_id, node), "signal": rssi},
            )

        mqtt = data.status.get("mqtt_status") or {}
        if not (mqtt.get("connected") and mqtt.get("subscribed")):
            return STATUS_CLOUD_OFFLINE, "bad", {}, levels
        limit_ms = coordinator.offline_after * 1000
        for node_id in sorted(data.nodes):
            node = data.nodes[node_id]
            seen = node.get("last_seen_ms")
            connected = bool(node.get("available"))
            if isinstance(seen, (int, float)):
                connected = connected and seen < limit_ms
            if not connected:
                return STATUS_PULSE_DISCONNECTED, "bad", self._pulse(node_id, node), levels
        # On the air but reading nothing: its last report counted no valid
        # reading from the meter - the reading head is off the meter's port,
        # or the Pulse is still looking for it. Tibber gets no figures then.
        for node_id in sorted(data.nodes):
            ir = (data.metrics.get(node_id) or {}).get("ir") or {}
            valid = ir.get("valid_meter_readings_count")
            if isinstance(valid, (int, float)) and valid == 0:
                return STATUS_NO_METER_DATA, "bad", self._pulse(node_id, data.nodes[node_id]), levels
        if bad:
            return (*bad[0], levels)
        # Every poll answers and every Pulse is on the air, yet the live
        # channel gives nothing: refused (the token was removed, or has no
        # "stream"), or broken off. Its sensors are unavailable then.
        if coordinator.live.down(coordinator.offline_after):
            return STATUS_LIVE_DOWN, "warn", {}, levels
        if weak:
            return (*weak[0], levels)
        if data.status.get("ota_update_running"):
            return STATUS_UPDATING, "warn", {}, levels
        return STATUS_OK, "ok", {}, levels

    @staticmethod
    def _pulse(node_id: int, node: dict[str, Any]) -> dict[str, Any]:
        model = NODE_MODELS.get(node.get("model", ""), node.get("model") or "Tibber Pulse")
        return {"pulse": f"{model} {node_id}"}

    @property
    def native_value(self) -> str | None:
        return self._state

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "level": self._level,
            # Always there, also while there is nothing to say: the blueprint
            # reads them, and an attribute that only shows up with a problem
            # looks to a checker like Spook as if it did not exist.
            "pulse": None,
            "battery": None,
            "signal": None,
            **self._extra,
            "problem_since": self._problem_since,
            "levels": dict(self._levels),
            "episode": [dict(spell) for spell in self._episode],
        }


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


class _LastBoot(RestoreSensor):
    """A boot time that changes when the device boots, and not otherwise:
    kept across a restart of Home Assistant, and compared by the uptime it
    is worked out from - see boot_time."""

    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _tolerance: timedelta
    _value: datetime | None = None
    _uptime: float | None = None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_sensor_data()
        if last is not None and isinstance(last.native_value, datetime):
            self._value = last.native_value

    def _reading(self) -> tuple[datetime, float] | None:
        """The boot time as the last answer gives it, and the uptime it is
        worked out from - or nothing without one."""
        raise NotImplementedError

    @property
    def native_value(self) -> datetime | None:
        reading = self._reading()
        if reading is None:
            return self._value
        current, uptime = reading
        self._value = boot_time(self._value, current, uptime, self._uptime, self._tolerance)
        self._uptime = uptime
        return self._value


class BridgeLastBoot(BridgeEntity, _LastBoot):

    _tolerance = BRIDGE_BOOT_TOLERANCE

    def __init__(self, coordinator: TibberBridgeCoordinator) -> None:
        super().__init__(coordinator, "last_boot")

    def _reading(self) -> tuple[datetime, float] | None:
        up_ms = self.status.get("up_time")
        fetched_at = self.coordinator.data.fetched_at
        if not isinstance(up_ms, (int, float)) or fetched_at is None:
            return None
        return fetched_at - timedelta(milliseconds=up_ms), up_ms


# ---- node


def _report_time(report: dict[str, Any]) -> datetime | None:
    """When the Pulse made its last metrics report."""
    stamp = (report.get("node") or {}).get("timestamp")
    if not isinstance(stamp, (int, float)) or stamp <= 0:
        return None
    return dt_util.utc_from_timestamp(stamp)


class NodeBattery(NodeEntity, SensorEntity):
    """The battery as a percentage: read off the curve of the kind of cell
    set in the options (BATTERY_CURVES), so an estimate. The voltage sensor
    beside it is the measurement."""

    _attr_device_class = SensorDeviceClass.BATTERY
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = PERCENTAGE

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "battery")

    @property
    def native_value(self) -> int | None:
        return self.coordinator.battery(self.metrics.get("battery_voltage"))

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "voltage": self.metrics.get("battery_voltage"),
            "battery_type": self.coordinator.battery_type,
            "empty_at": BATTERY_CURVES[self.coordinator.battery_type][-1][0],
            "full_at": BATTERY_CURVES[self.coordinator.battery_type][0][0],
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


class NodeLastBoot(NodeEntity, _LastBoot):

    _tolerance = NODE_BOOT_TOLERANCE

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "last_boot")

    def _reading(self) -> tuple[datetime, float] | None:
        # The report carries the moment it was made and the uptime at that
        # moment - from two clocks: the difference wandered over half a
        # minute from one report to the next (66 values in a week).
        up_ms = self.metrics.get("node_uptime")
        reported = _report_time(self.report)
        if reported is None or not isinstance(up_ms, (int, float)):
            return None
        return reported - timedelta(milliseconds=up_ms), up_ms


# ---- the meter, from the live channel

_POWER = (SensorDeviceClass.POWER, UnitOfPower.WATT, SensorStateClass.MEASUREMENT, 0)
_ENERGY = (
    SensorDeviceClass.ENERGY,
    UnitOfEnergy.KILO_WATT_HOUR,
    SensorStateClass.TOTAL_INCREASING,
    3,
)
_VOLTAGE = (
    SensorDeviceClass.VOLTAGE,
    UnitOfElectricPotential.VOLT,
    SensorStateClass.MEASUREMENT,
    1,
)
_CURRENT = (
    SensorDeviceClass.CURRENT,
    UnitOfElectricCurrent.AMPERE,
    SensorStateClass.MEASUREMENT,
    2,
)
_FREQUENCY = (
    SensorDeviceClass.FREQUENCY,
    UnitOfFrequency.HERTZ,
    SensorStateClass.MEASUREMENT,
    1,
)
_ANGLE = (None, DEGREE, SensorStateClass.MEASUREMENT, 1)
# Key (see sml.OBIS_KEYS) -> device class, unit, state class, decimals shown.
LIVE_SENSORS = {
    "power": _POWER,
    "power_l1": _POWER,
    "power_l2": _POWER,
    "power_l3": _POWER,
    "last_meter_consumption": _ENERGY,
    "last_meter_consumption_t1": _ENERGY,
    "last_meter_consumption_t2": _ENERGY,
    "last_meter_consumption_t3": _ENERGY,
    "last_meter_consumption_t4": _ENERGY,
    "last_meter_production": _ENERGY,
    "last_meter_production_t1": _ENERGY,
    "last_meter_production_t2": _ENERGY,
    "last_meter_production_t3": _ENERGY,
    "last_meter_production_t4": _ENERGY,
    "voltage_phase1": _VOLTAGE,
    "voltage_phase2": _VOLTAGE,
    "voltage_phase3": _VOLTAGE,
    "current_l1": _CURRENT,
    "current_l2": _CURRENT,
    "current_l3": _CURRENT,
    "frequency": _FREQUENCY,
    "phase_angle_voltage_l2": _ANGLE,
    "phase_angle_voltage_l3": _ANGLE,
    "phase_angle_current_l1": _ANGLE,
    "phase_angle_current_l2": _ANGLE,
    "phase_angle_current_l3": _ANGLE,
}


class NodeLiveSensor(NodeEntity, SensorEntity):
    """One reading of the meter, as its last telegram gave it. Pushed by
    the bridge every few seconds, not polled; unavailable once no telegram
    has come for as long as a Pulse may be silent before it counts as
    disconnected."""

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int, key: str) -> None:
        super().__init__(coordinator, node_id, key)
        self._key = key
        self._cancel_silence = None
        self._written: float | None = None
        (
            self._attr_device_class,
            self._attr_native_unit_of_measurement,
            self._attr_state_class,
            self._attr_suggested_display_precision,
        ) = LIVE_SENSORS[key]

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(
            async_dispatcher_connect(
                self.hass, signal_live(self.coordinator.entry.entry_id), self._telegram
            )
        )
        self.async_on_remove(self._disarm)
        self._arm()

    @callback
    def _telegram(self, eui: str) -> None:
        if eui != self.coordinator.node_eui(self.node_id):
            return
        self._arm()
        # The meter sends every few seconds; written at most as often as
        # the options say, with the reading of that moment.
        now = self.hass.loop.time()
        if (
            self._written is not None
            and self.available
            and now - self._written < self.coordinator.live_interval
        ):
            return
        self._written = now
        self.async_write_ha_state()

    @callback
    def _arm(self) -> None:
        """Look again once the reading is too old to stand: a bridge that
        has stopped answering is polled, but its entities are not told
        with every poll that fails."""
        self._disarm()
        self._cancel_silence = async_call_later(
            self.hass, self.coordinator.offline_after + 1, self._silent
        )

    @callback
    def _disarm(self) -> None:
        if self._cancel_silence is not None:
            self._cancel_silence()
            self._cancel_silence = None

    @callback
    def _silent(self, _now) -> None:
        self._cancel_silence = None
        self._written = None
        self.async_write_ha_state()

    @property
    def available(self) -> bool:
        # Not the poll's availability: the channel is its own connection.
        eui = self.coordinator.node_eui(self.node_id)
        return eui is not None and self.coordinator.live.fresh(
            eui, self.coordinator.offline_after
        )

    @property
    def native_value(self) -> float | None:
        eui = self.coordinator.node_eui(self.node_id)
        return self.coordinator.live.readings.get(eui or "", {}).get(self._key)
