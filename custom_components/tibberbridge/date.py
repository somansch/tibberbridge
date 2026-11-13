"""When a Pulse's batteries were last changed, as a date to set.

The card draws the battery's course from this day on. Nothing on the
bridge knows it, so it is the user's to set, and kept across restarts.
"""

from __future__ import annotations

from datetime import date

from homeassistant.components.date import DateEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import DOMAIN
from .coordinator import TibberBridgeCoordinator
from .entity import NodeEntity, async_add_node_entities


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coordinator: TibberBridgeCoordinator = hass.data[DOMAIN][entry.entry_id]
    async_add_node_entities(
        coordinator,
        entry,
        async_add_entities,
        lambda node_id: [PulseBatteryChanged(coordinator, node_id)],
    )


class PulseBatteryChanged(NodeEntity, DateEntity, RestoreEntity):
    """Settable whether the bridge answers or not, like the options."""

    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int) -> None:
        super().__init__(coordinator, node_id, "battery_changed")
        self._attr_native_value: date | None = None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is None or last.state in (STATE_UNKNOWN, STATE_UNAVAILABLE):
            return
        try:
            self._attr_native_value = date.fromisoformat(last.state)
        except ValueError:
            self._attr_native_value = None

    @property
    def available(self) -> bool:
        return True

    async def async_set_value(self, value: date) -> None:
        self._attr_native_value = value
        self.async_write_ha_state()
