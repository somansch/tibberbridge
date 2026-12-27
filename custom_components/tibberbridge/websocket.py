"""What the dashboard card reads, over Home Assistant's own websocket.

The card reads every figure it shows from the integration's entities, so
a state set by hand shows up on it like a polled one. What it asks for here
is the frame around them: the bridge's address, each Pulse's ids and model,
and which entity holds which figure. The figures themselves still ride
along, for an entity that has been disabled. Nothing in this file writes to
the bridge.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util

from .bundle import CARD_VERSION_DATA
from .const import (
    BATTERY_CURVES,
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_WARN,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_WARN,
    DOMAIN,
    NODE_MODELS,
    SIGNAL_ENTRY_LOADED,
    SIGNAL_THRESHOLDS,
)
from .coordinator import BridgeData, TibberBridgeCoordinator

# The entities the card reads its figures from, by translation key.
_BRIDGE_SENSORS = {
    "status": "sensor",
    **{key: "number" for key, *_ in SIGNAL_THRESHOLDS if key.startswith("wifi_")},
    "online": "binary_sensor",
    "cloud": "binary_sensor",
    "firmware": "binary_sensor",
    "wifi_signal": "sensor",
    "last_boot": "sensor",
}
_NODE_SENSORS = {
    "battery": "sensor",
    "battery_voltage": "sensor",
    "temperature": "sensor",
    "signal": "sensor",
    "last_boot": "sensor",
    "connected": "binary_sensor",
    "firmware": "binary_sensor",
    "usb_power": "binary_sensor",
    "battery_changed": "date",
    "offline_after": "number",
    "battery_warn": "number",
    "battery_critical": "number",
    **{key: "number" for key, *_ in SIGNAL_THRESHOLDS if key.startswith("radio_")},
}


def _coordinators(hass: HomeAssistant) -> dict[str, TibberBridgeCoordinator]:
    return {
        entry.entry_id: hass.data[DOMAIN][entry.entry_id]
        for entry in hass.config_entries.async_entries(DOMAIN)
        if entry.state is ConfigEntryState.LOADED and entry.entry_id in hass.data.get(DOMAIN, {})
    }


def _coordinator(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> TibberBridgeCoordinator | None:
    """The entry a message names, or the only one there is."""
    found = _coordinators(hass)
    entry_id = msg.get("entry_id")
    coordinator = found.get(entry_id) if entry_id else next(iter(found.values()), None)
    if coordinator is None:
        connection.send_error(msg["id"], "not_found", "No Tibber Bridge entry is set up and loaded")
    return coordinator


def _iso(value: datetime | None) -> str | None:
    return value.isoformat() if value is not None else None


def _number(value: Any) -> int | float | None:
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def _since(fetched_at: datetime | None, milliseconds: Any) -> datetime | None:
    ms = _number(milliseconds)
    if ms is None or fetched_at is None:
        return None
    return fetched_at - timedelta(milliseconds=ms)


def _bridge(data: BridgeData) -> dict[str, Any]:
    status = data.status
    wifi = status.get("wifi_status") or {}
    mqtt = status.get("mqtt_status") or {}
    firmware = status.get("firmware") or {}
    return {
        "online": True,
        "cloud": bool(mqtt.get("connected")) and bool(mqtt.get("subscribed")),
        "update_running": bool(status.get("ota_update_running")),
        "pairing_status": status.get("pairing_status"),
        "wifi_connected": wifi.get("connected"),
        "wifi_rssi": _number(wifi.get("rssi")),
        "ssid": wifi.get("ssid"),
        "ip": wifi.get("ip"),
        "firmware_esp": firmware.get("esp"),
        "firmware_efr": firmware.get("efr"),
        "boot": _iso(_since(data.fetched_at, status.get("up_time"))),
    }


def _node(
    coordinator: TibberBridgeCoordinator, registry: er.EntityRegistry, node_id: int
) -> dict[str, Any]:
    data = coordinator.data
    node = data.nodes.get(node_id, {})
    report = data.metrics.get(node_id) or {}
    metrics = report.get("node") or {}
    ir = report.get("ir") or {}
    last_seen_ms = _number(node.get("last_seen_ms"))
    connected = bool(node.get("available"))
    if last_seen_ms is not None:
        connected = connected and last_seen_ms < coordinator.offline_after * 1000
    stamp = _number(metrics.get("timestamp"))
    reported_at = dt_util.utc_from_timestamp(stamp) if stamp else None
    boot = _since(reported_at, metrics.get("node_uptime")) if reported_at else None
    volts = _number(metrics.get("battery_voltage"))
    ident = node.get("eui") or f"node{node_id}"
    entry_id = coordinator.entry.entry_id
    return {
        "node_id": node_id,
        "eui": node.get("eui"),
        "model": NODE_MODELS.get(node.get("model", ""), node.get("model") or "Tibber Pulse"),
        "product_model": node.get("product_model"),
        "version": node.get("version"),
        "firmware_status": node.get("ota_distribute_status"),
        "connected": connected,
        "seconds_since_last_packet": round(last_seen_ms / 1000, 1) if last_seen_ms is not None else None,
        "rssi": _number(node.get("rssi")),
        "average_rssi": _number(node.get("average_rssi")),
        "lqi": _number(node.get("lqi")),
        "average_lqi": _number(node.get("average_lqi")),
        "pdr": _number(node.get("pdr")),
        "rssi_at_pulse": _number(metrics.get("avg_rssi")),
        "battery_voltage": volts,
        "battery": coordinator.battery(volts),
        "usb_power": None if metrics.get("usb_power") is None else bool(metrics.get("usb_power")),
        "temperature": _number(metrics.get("temperature")),
        "boot": _iso(boot),
        "reported_at": _iso(reported_at),
        "paired": node.get("paired"),
        "meter_mode": _number(metrics.get("meter_mode")),
        "meter_messages_sent": _number(metrics.get("meter_msg_count_sent_delta")),
        "valid_readings": _number(ir.get("valid_meter_readings_count")),
        "invalid_readings": _number(ir.get("invalid_meter_readings_count")),
        "sensors": {
            key: registry.async_get_entity_id(platform, DOMAIN, f"{entry_id}-{ident}-{key}")
            for key, platform in _NODE_SENSORS.items()
        },
    }


def _snapshot(hass: HomeAssistant, coordinator: TibberBridgeCoordinator) -> dict[str, Any]:
    """The last poll, in the shape the card reads.

    After a failed poll the figures are the last ones read, with "ok" false
    and the bridge marked offline - which is the moment the card is for.
    Before the bridge has answered at all since Home Assistant started there
    are no figures, only the frame: the entities and the Pulses last known.
    """
    data = coordinator.data
    registry = er.async_get(hass)
    bridge = _bridge(data)
    bridge["online"] = coordinator.last_update_success
    entry_id = coordinator.entry.entry_id
    bridge["sensors"] = {
        key: registry.async_get_entity_id(platform, DOMAIN, f"{entry_id}-{key}")
        for key, platform in _BRIDGE_SENSORS.items()
    }
    return {
        "entry_id": coordinator.entry.entry_id,
        "name": coordinator.entry.title,
        "ok": coordinator.last_update_success,
        "updated": _iso(data.fetched_at),
        "host": coordinator.client.host,
        "url": coordinator.client.base_url,
        "offline_after": coordinator.offline_after,
        "battery_type": coordinator.battery_type,
        "battery_empty": BATTERY_CURVES[coordinator.battery_type][-1][0],
        "battery_warn": coordinator.entry.options.get(CONF_BATTERY_WARN, DEFAULT_BATTERY_WARN),
        "battery_critical": coordinator.entry.options.get(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL),
        **{key: coordinator.entry.options.get(key, default) for key, default, *_ in SIGNAL_THRESHOLDS},
        "bridge": bridge,
        "nodes": [_node(coordinator, registry, node_id) for node_id in sorted(data.nodes)],
    }


@websocket_api.websocket_command({vol.Required("type"): "tibberbridge/entries"})
@callback
def websocket_entries(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The bridges the card can be pointed at."""
    connection.send_result(
        msg["id"],
        [
            {"entry_id": entry_id, "name": coordinator.entry.title}
            for entry_id, coordinator in _coordinators(hass).items()
        ],
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "tibberbridge/subscribe", vol.Optional("entry_id"): str}
)
@callback
def websocket_subscribe(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The bridge now, and again after every poll.

    The subscription outlives the coordinator it reads from: an entry that
    is reloaded after its options were saved comes back with a new one, and
    the card moves over to it. An entry still setting up is waited for, which
    is what a dashboard opened while Home Assistant starts runs into.
    """
    wanted = msg.get("entry_id")
    entries = {entry.entry_id: entry for entry in hass.config_entries.async_entries(DOMAIN)}
    if not entries:
        connection.send_error(msg["id"], "not_found", "No Tibber Bridge entry is set up")
        return
    # A card pinned to an entry that has been removed or switched off would
    # wait for it for ever: nothing ever loads it.
    if wanted and (wanted not in entries or entries[wanted].disabled_by):
        connection.send_error(
            msg["id"], "entry_gone", "The Tibber Bridge entry this card shows is removed or disabled"
        )
        return
    listening: list[Any] = []

    @callback
    def _attach(entry_id: str, coordinator: TibberBridgeCoordinator) -> None:
        if wanted and entry_id != wanted:
            return
        if not wanted and listening and listening[0] != entry_id:
            return
        if listening:
            listening[1]()

        @callback
        def _send() -> None:
            if coordinator.data is not None:
                connection.send_message(
                    websocket_api.event_message(msg["id"], _snapshot(hass, coordinator))
                )

        listening[:] = [entry_id, coordinator.async_add_listener(_send)]
        _send()

    unsub_signal = async_dispatcher_connect(hass, SIGNAL_ENTRY_LOADED, _attach)

    @callback
    def _unsubscribe() -> None:
        unsub_signal()
        if listening:
            listening[1]()

    connection.subscriptions[msg["id"]] = _unsubscribe
    connection.send_result(msg["id"])
    loaded = _coordinators(hass)
    if wanted in loaded:
        _attach(wanted, loaded[wanted])
    elif not wanted and loaded:
        entry_id, coordinator = next(iter(loaded.items()))
        _attach(entry_id, coordinator)


@websocket_api.websocket_command(
    {vol.Required("type"): "tibberbridge/refresh", vol.Optional("entry_id"): str}
)
@websocket_api.async_response
async def websocket_refresh(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Poll the bridge again now - the card's refresh symbol. What it found
    reaches the card over its subscription, like any other poll."""
    if (coordinator := _coordinator(hass, connection, msg)) is None:
        return
    await coordinator.async_refresh()
    if not coordinator.last_update_success:
        connection.send_error(msg["id"], "bridge_error", str(coordinator.last_exception))
        return
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/card_version"})
@callback
def websocket_card_version(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """The version the card is served under right now - what the loader in
    an open page asks after Home Assistant has restarted, to fetch a newer
    card into that page without anyone reloading it."""
    connection.send_result(msg["id"], {"version": hass.data.get(CARD_VERSION_DATA) or 0})


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, websocket_entries)
    websocket_api.async_register_command(hass, websocket_subscribe)
    websocket_api.async_register_command(hass, websocket_refresh)
    websocket_api.async_register_command(hass, websocket_card_version)
