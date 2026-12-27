"""Tibber Bridge: the bridge's own status and the Pulse's battery,
read from the bridge's local web server, the meter's readings from its live
channel - and a dashboard card for them."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_SCAN_INTERVAL, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType

from . import websocket
from .bundle import CARD_RESOURCE_PATHS, async_install_blueprints, async_register_card
from .const import (
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    OLD_RADIO_DEFAULTS,
    SIGNAL_ENTRY_LOADED,
    SIGNAL_THRESHOLDS,
)
from .coordinator import TibberBridgeCoordinator
from .lovelace_resource import async_unregister as async_unregister_resource

PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.DATE, Platform.NUMBER, Platform.SENSOR]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Put the dashboard card and the blueprint in place, once for the
    domain - before the first entry is set up, and whether or not one ever
    is. See bundle.py; websocket.py is what the card reads."""
    await async_register_card(hass)
    await async_install_blueprints(hass)
    websocket.async_register(hass)
    return True


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """1.1 -> 1.2: the radio thresholds' new defaults reach an installation
    that has the old ones. A figure that is not the old default was chosen
    by the user and stays; so does one whose new default would put weak at
    or below critical."""
    if entry.version > 1:
        return False
    if entry.minor_version < 2:
        defaults = {key: default for key, default, *_ in SIGNAL_THRESHOLDS}
        options = dict(entry.options)
        moved = {
            key: defaults[key]
            for key, old in OLD_RADIO_DEFAULTS.items()
            if options.get(key, old) == old
        }
        after = {**{key: options.get(key, defaults[key]) for key in OLD_RADIO_DEFAULTS}, **moved}
        if after["radio_weak"] > after["radio_critical"]:
            for key in moved:
                options[key] = moved[key]
        hass.config_entries.async_update_entry(entry, options=options, minor_version=2)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    coordinator = TibberBridgeCoordinator(hass, entry)
    # A plain refresh, not the "first refresh" that gives the entry up for
    # now when the bridge does not answer: an entry without entities cannot
    # say "the bridge is not answering", and saying that is what Status,
    # Online, the card and the blueprint are for. Refused credentials start
    # the sign-in again by themselves; the polling picks the bridge up as
    # soon as it is back.
    await coordinator.async_refresh()
    coordinator.use_last_known()
    coordinator.register_bridge_device()
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = coordinator
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    # For the cards already open: their subscription moves to this coordinator.
    async_dispatcher_send(hass, SIGNAL_ENTRY_LOADED, entry.entry_id, coordinator)
    # Ends with the entry: it is one of its background tasks.
    if coordinator.live_enabled:
        coordinator.live.start()
    return True


async def _async_update_listener(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Every option takes effect in place, without a reload: the polling
    interval is handed to the coordinator, and the entities and cards read
    the others afresh - so a threshold changed on a card shows at once."""
    coordinator: TibberBridgeCoordinator | None = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if coordinator is None:
        await hass.config_entries.async_reload(entry.entry_id)
        return
    # The live channel is opened or closed with the entry.
    if coordinator.live_enabled != coordinator.live.started:
        await hass.config_entries.async_reload(entry.entry_id)
        return
    interval = timedelta(seconds=entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL))
    if coordinator.update_interval != interval:
        coordinator.update_interval = interval
        # The next poll is already set for the old interval, an hour off at
        # the longest. Asking now puts the new one in force.
        await coordinator.async_request_refresh()
    coordinator.async_update_listeners()


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        hass.data[DOMAIN].pop(entry.entry_id, None)
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Take the card back out of the dashboards' resources with the last
    entry. Home Assistant takes the entry off its list before calling this,
    so an empty list means nothing of the integration is left."""
    if hass.config_entries.async_entries(DOMAIN):
        return
    await async_unregister_resource(hass, CARD_RESOURCE_PATHS)
