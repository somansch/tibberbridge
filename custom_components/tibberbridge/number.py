"""Options of the integration as entities, on the device they are about.

The bridge carries its own: the Wi-Fi thresholds. Every Pulse carries the
Pulse's: how long it may be silent before it counts as disconnected, the
battery thresholds and the radio thresholds. They are the same options the
options dialog sets - one value for the entry, so with several Pulses each
one's entity shows and sets that same value. The Status and Connected
sensors and every card read them from here, so nothing can drift apart.
"""

from __future__ import annotations

from homeassistant.components.number import NumberDeviceClass, NumberEntity, NumberMode
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    PERCENTAGE,
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    EntityCategory,
    UnitOfTime,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import (
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_WARN,
    CONF_OFFLINE_AFTER,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_WARN,
    DEFAULT_OFFLINE_AFTER,
    DOMAIN,
    MAX_BATTERY_CRITICAL,
    MAX_BATTERY_WARN,
    MAX_OFFLINE_AFTER,
    MIN_BATTERY_CRITICAL,
    MIN_BATTERY_WARN,
    MIN_OFFLINE_AFTER,
    SIGNAL_THRESHOLDS,
    thresholds_in_order,
)
from .coordinator import TibberBridgeCoordinator
from .entity import BridgeEntity, NodeEntity, async_add_node_entities

# key, default, smallest, largest, unit, device class
_DBM = (SIGNAL_STRENGTH_DECIBELS_MILLIWATT, NumberDeviceClass.SIGNAL_STRENGTH)
BRIDGE_OPTIONS = tuple(
    (key, default, low, high, *_DBM)
    for key, default, low, high in SIGNAL_THRESHOLDS
    if key.startswith("wifi_")
)
PULSE_OPTIONS = (
    (CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER, MIN_OFFLINE_AFTER, MAX_OFFLINE_AFTER,
     UnitOfTime.SECONDS, NumberDeviceClass.DURATION),
    (CONF_BATTERY_WARN, DEFAULT_BATTERY_WARN, MIN_BATTERY_WARN, MAX_BATTERY_WARN, PERCENTAGE, None),
    (CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL, MIN_BATTERY_CRITICAL, MAX_BATTERY_CRITICAL, PERCENTAGE, None),
    *(
        (key, default, low, high, *_DBM)
        for key, default, low, high in SIGNAL_THRESHOLDS
        if key.startswith("radio_")
    ),
)


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator: TibberBridgeCoordinator = hass.data[DOMAIN][entry.entry_id]
    # The Pulse's options used to hang off the bridge; those entities go,
    # so the registry does not keep them as orphans beside their new ones.
    registry = er.async_get(hass)
    for key, *_ in PULSE_OPTIONS:
        old = registry.async_get_entity_id("number", DOMAIN, f"{entry.entry_id}-{key}")
        if old:
            registry.async_remove(old)
    async_add_entities(BridgeOptionNumber(coordinator, *option) for option in BRIDGE_OPTIONS)
    async_add_node_entities(
        coordinator,
        entry,
        async_add_entities,
        lambda node_id: [
            PulseOptionNumber(coordinator, node_id, *option) for option in PULSE_OPTIONS
        ],
    )


class _OptionNumber(NumberEntity):
    """One of the entry's options, as a number. Available while the bridge
    does not answer, like the Status sensor it feeds."""

    _attr_entity_category = EntityCategory.CONFIG
    _attr_native_step = 1
    _attr_mode = NumberMode.BOX
    _key: str
    _default: int

    def _setup_option(self, key, default, low, high, unit, device_class) -> None:
        self._key = key
        self._default = default
        self._attr_native_min_value = low
        self._attr_native_max_value = high
        self._attr_native_unit_of_measurement = unit
        self._attr_device_class = device_class

    @property
    def available(self) -> bool:
        return True

    @property
    def native_value(self) -> float:
        return float(self.coordinator.entry.options.get(self._key, self._default))

    async def async_set_native_value(self, value: float) -> None:
        """Written to the options; the update listener passes it on to the
        sensors and the cards without reloading the entry."""
        entry = self.coordinator.entry
        options = {**entry.options, self._key: int(value)}
        if not thresholds_in_order(options):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="threshold_order"
            )
        self.hass.config_entries.async_update_entry(entry, options=options)
        self.async_write_ha_state()


class BridgeOptionNumber(_OptionNumber, BridgeEntity):
    def __init__(self, coordinator: TibberBridgeCoordinator, key, default, low, high, unit, device_class) -> None:
        BridgeEntity.__init__(self, coordinator, key)
        self._setup_option(key, default, low, high, unit, device_class)


class PulseOptionNumber(_OptionNumber, NodeEntity):
    def __init__(
        self, coordinator: TibberBridgeCoordinator, node_id: int, key, default, low, high, unit, device_class
    ) -> None:
        NodeEntity.__init__(self, coordinator, node_id, key)
        self._setup_option(key, default, low, high, unit, device_class)
