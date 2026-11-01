"""The two kinds of entity: one on the bridge, one on a Pulse."""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.helpers.device_registry import DeviceInfo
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


def stable_timestamp(
    previous: datetime | None, current: datetime | None, tolerance: timedelta
) -> datetime | None:
    """A boot time worked out from an uptime wanders by the request's
    latency; keep the previous value while the new one is within reach."""
    if previous is None or current is None:
        return current
    if abs(current - previous) <= tolerance:
        return previous
    return current
