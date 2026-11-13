"""The two kinds of entity: one on the bridge, one on a Pulse."""

from __future__ import annotations

from collections.abc import Callable, Iterable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .coordinator import TibberBridgeCoordinator


class BridgeEntity(CoordinatorEntity[TibberBridgeCoordinator]):

    _attr_has_entity_name = True

    def __init__(self, coordinator: TibberBridgeCoordinator, key: str) -> None:
        super().__init__(coordinator)
        self._attr_translation_key = key
        self._attr_unique_id = f"{coordinator.entry.entry_id}-{key}"

    @property
    def device_info(self) -> DeviceInfo:
        return self.coordinator.bridge_device

    @property
    def status(self) -> dict[str, Any]:
        return self.coordinator.data.status if self.coordinator.data else {}


class NodeEntity(CoordinatorEntity[TibberBridgeCoordinator]):

    _attr_has_entity_name = True

    def __init__(self, coordinator: TibberBridgeCoordinator, node_id: int, key: str) -> None:
        super().__init__(coordinator)
        self.node_id = node_id
        self._attr_translation_key = key
        # The EUI is the Pulse's hardware id and survives a re-pairing
        # that hands it a new node id.
        node = coordinator.data.nodes.get(node_id, {})
        ident = node.get("eui") or f"node{node_id}"
        self._attr_unique_id = f"{coordinator.entry.entry_id}-{ident}-{key}"

    @property
    def device_info(self) -> DeviceInfo:
        return self.coordinator.node_device(self.node_id)

    @property
    def available(self) -> bool:
        return super().available and self.node_id in self.coordinator.data.nodes

    @property
    def node(self) -> dict[str, Any]:
        return self.coordinator.data.nodes.get(self.node_id, {})

    @property
    def metrics(self) -> dict[str, Any]:
        """The 'node' part of the last metrics report, or nothing."""
        return self.report.get("node") or {}

    @property
    def report(self) -> dict[str, Any]:
        return self.coordinator.data.metrics.get(self.node_id) or {}


def async_add_node_entities(
    coordinator: TibberBridgeCoordinator,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
    make: Callable[[int], Iterable[Entity]],
) -> None:
    """A platform's entities for every Pulse: the ones known now, and any
    that shows up in a later poll - a Pulse paired after the setup, or one
    that was not known yet when Home Assistant started without the bridge."""
    added: set[int] = set()

    @callback
    def _check() -> None:
        new = [node_id for node_id in coordinator.data.nodes if node_id not in added]
        if not new:
            return
        added.update(new)
        async_add_entities([entity for node_id in new for entity in make(node_id)])

    _check()
    entry.async_on_unload(coordinator.async_add_listener(_check))


def boot_time(
    previous: datetime | None,
    current: datetime | None,
    uptime: float,
    previous_uptime: float | None,
    tolerance: timedelta,
) -> datetime | None:
    """A boot time is worked out from an uptime, and wanders: by the
    request's latency, by the seconds a report takes to arrive, by two
    clocks that do not run alike - half a minute between one report of a
    Pulse and the next. It is a new boot only when the uptime has started
    over. Without an uptime to compare with - the first reading after
    Home Assistant itself restarted, against the value it kept - it is one
    when the time is further off than that wander goes."""
    if previous is None or current is None:
        return current
    if previous_uptime is not None:
        return current if uptime < previous_uptime else previous
    return previous if abs(current - previous) <= tolerance else current
