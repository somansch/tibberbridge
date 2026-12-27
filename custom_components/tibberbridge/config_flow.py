"""Config flow: the bridge's address and the sign-in to its web server -
an API token, or the username and password."""

from __future__ import annotations

from ipaddress import ip_address
import logging
from typing import TYPE_CHECKING, Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_SCAN_INTERVAL, CONF_USERNAME
from homeassistant.core import callback
from homeassistant.data_entry_flow import section
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.selector import selector

from .api import (
    TibberBridgeAuthError,
    TibberBridgeClient,
    TibberBridgeConnectionError,
    TibberBridgeError,
    is_mac,
    normalize_host,
)
from .const import (
    BATTERY_CURVES,
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_TYPE,
    CONF_BATTERY_WARN,
    CONF_LIVE,
    CONF_LIVE_INTERVAL,
    CONF_OFFLINE_AFTER,
    CONF_TOKEN,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_TYPE,
    DEFAULT_BATTERY_WARN,
    DEFAULT_LIVE_INTERVAL,
    DEFAULT_OFFLINE_AFTER,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_USERNAME,
    DOMAIN,
    MAX_BATTERY_CRITICAL,
    MAX_BATTERY_WARN,
    MAX_LIVE_INTERVAL,
    MAX_OFFLINE_AFTER,
    MAX_SCAN_INTERVAL,
    MIN_BATTERY_CRITICAL,
    MIN_BATTERY_WARN,
    MIN_LIVE_INTERVAL,
    MIN_OFFLINE_AFTER,
    MIN_SCAN_INTERVAL,
    SIGNAL_THRESHOLDS,
    thresholds_in_order,
)
from .discovery import async_find_bridges, mac_suffix
from .live import async_remove_live_entities, live_entity_ids

if TYPE_CHECKING:
    from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo

_LOGGER = logging.getLogger(__name__)

PASSWORD = selector({"text": {"type": "password"}})

CREDENTIAL_KEYS = (CONF_TOKEN, CONF_USERNAME, CONF_PASSWORD)


def _credential_fields(values: dict[str, Any], *, suggest: bool = False) -> dict:
    """The sign-in's three fields: the token, or the username and password.
    A token that is filled in is what is used. `suggest` puts the stored
    secrets into the form - for Reconfigure, where they are to be seen."""

    def secret(key: str):
        if suggest and values.get(key):
            return vol.Optional(key, description={"suggested_value": values[key]})
        return vol.Optional(key)

    return {
        secret(CONF_TOKEN): PASSWORD,
        vol.Optional(
            CONF_USERNAME, default=values.get(CONF_USERNAME) or DEFAULT_USERNAME
        ): str,
        secret(CONF_PASSWORD): PASSWORD,
    }


def _credentials(user_input: dict[str, Any]) -> dict[str, str]:
    """What of the form is kept with the entry: the token alone when there
    is one, else the username and password."""
    token = (user_input.get(CONF_TOKEN) or "").strip()
    if token:
        return {CONF_TOKEN: token}
    return {
        CONF_USERNAME: user_input.get(CONF_USERNAME) or DEFAULT_USERNAME,
        CONF_PASSWORD: user_input.get(CONF_PASSWORD) or "",
    }


def _live_field(user_input: dict[str, Any] | None) -> dict:
    """The setup forms' tick for the meter's readings."""
    return {
        vol.Optional(CONF_LIVE, default=bool((user_input or {}).get(CONF_LIVE))): bool
    }


def _without_credentials(data) -> dict[str, Any]:
    return {key: value for key, value in data.items() if key not in CREDENTIAL_KEYS}


def _is_ip(host: str | None) -> bool:
    try:
        ip_address(host or "")
    except ValueError:
        return False
    return True


def _seconds(minimum: int, maximum: int):
    return selector(
        {
            "number": {
                "min": minimum,
                "max": maximum,
                "step": 1,
                "mode": "box",
                "unit_of_measurement": "s",
            }
        }
    )


def _dbm(minimum: int, maximum: int):
    return selector(
        {
            "number": {
                "min": minimum,
                "max": maximum,
                "step": 1,
                "mode": "box",
                "unit_of_measurement": "dBm",
            }
        }
    )


def _percent(minimum: int, maximum: int):
    return selector(
        {
            "number": {
                "min": minimum,
                "max": maximum,
                "step": 1,
                "mode": "box",
                "unit_of_measurement": "%",
            }
        }
    )


class TibberBridgeConfigFlow(ConfigFlow, domain=DOMAIN):

    VERSION = 1
    # 2: the radio thresholds' defaults moved from -90/-100 to -85/-90 dBm -
    # see async_migrate_entry.
    MINOR_VERSION = 2

    def __init__(self) -> None:
        self._reauth_entry: ConfigEntry | None = None
        # Bridges the setup form found on the LAN, IP -> announced host name.
        self._found: dict[str, str] | None = None
        # The address a discovery announced, for zeroconf_confirm.
        self._discovered_host: str | None = None

    async def _async_try(
        self, host: str, user_input: dict[str, Any]
    ) -> tuple[dict[str, str], dict[str, str]]:
        """Talk to the bridge once. Returns the form errors and, when
        there are none, the bridge's identity."""
        credentials = _credentials(user_input)
        if not credentials.get(CONF_TOKEN) and not credentials.get(CONF_PASSWORD):
            return {"base": "credentials_missing"}, {}
        client = TibberBridgeClient(
            async_get_clientsession(self.hass),
            host,
            credentials.get(CONF_USERNAME, ""),
            credentials.get(CONF_PASSWORD, ""),
            credentials.get(CONF_TOKEN),
        )
        try:
            await client.async_status()
        except TibberBridgeAuthError:
            return {"base": "invalid_auth"}, {}
        except TibberBridgeConnectionError:
            return {"base": "cannot_connect"}, {}
        except TibberBridgeError:
            _LOGGER.exception("Unexpected answer from %s", client.host)
            return {"base": "unknown"}, {}
        try:
            identity = await client.async_identity()
        except TibberBridgeError:
            identity = {"hostname": "", "mac": ""}
        return {}, identity

    async def _async_create(
        self, host: str, user_input: dict[str, Any], identity: dict[str, str]
    ):
        """The entry for a bridge that answered - unless it is set up already,
        in which case that entry takes the address it answered on."""
        mac = identity.get("mac") or ""
        await self.async_set_unique_id(mac or host, raise_on_progress=False)
        self._abort_if_unique_id_configured(updates={CONF_HOST: host})
        # A discovery of this bridge, still waiting under its short id, is
        # done with once the bridge is set up here.
        for flow in self._async_in_progress(include_uninitialized=True):
            short = flow["context"].get("unique_id") or ""
            if mac and short and short != mac and mac.endswith(short):
                self.hass.config_entries.flow.async_abort(flow["flow_id"])
        title = "Tibber Bridge"
        if self._async_current_entries(include_ignore=False):
            title = f"Tibber Bridge {identity.get('hostname') or host}"
        return self.async_create_entry(
            title=title,
            data={CONF_HOST: host, **_credentials(user_input)},
            # The meter's readings are an option, off unless ticked here.
            options={CONF_LIVE: True} if user_input.get(CONF_LIVE) else {},
        )

    def _host_field(self, typed: str | None):
        """The address field: what was typed, else the bridges found on the
        LAN - one filled in, several to pick from, either way editable."""
        configured = {
            entry.data.get(CONF_HOST) for entry in self._async_current_entries()
        }
        found = {
            ip: name for ip, name in (self._found or {}).items() if ip not in configured
        }
        if typed is None and found:
            typed = next(iter(found))
        key = vol.Required(CONF_HOST, default=typed or "")
        if len(found) < 2:
            return key, str
        options = [
            {"value": ip, "label": f"{ip} ({name})" if name else ip}
            for ip, name in found.items()
        ]
        return key, selector(
            {"select": {"options": options, "custom_value": True, "mode": "dropdown"}}
        )

    async def async_step_user(self, user_input=None):
        errors: dict[str, str] = {}
        if user_input is not None:
            host = normalize_host(user_input[CONF_HOST])
            errors, identity = await self._async_try(host, user_input)
            if not errors:
                return await self._async_create(host, user_input, identity)
        if self._found is None:
            self._found = await async_find_bridges(self.hass)
        host_key, host_selector = self._host_field(
            user_input.get(CONF_HOST) if user_input else None
        )
        schema = vol.Schema(
            {
                host_key: host_selector,
                **_credential_fields(user_input or {}),
                **_live_field(user_input),
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_zeroconf(self, discovery_info: ZeroconfServiceInfo):
        """A bridge announced itself. One that is set up already takes the
        address it was found on; a new one is offered for setup."""
        host = str(discovery_info.ip_address)
        suffix = mac_suffix(discovery_info.hostname)
        if not suffix:
            return self.async_abort(reason="not_tibber_bridge")
        for entry in self._async_current_entries(include_ignore=False):
            known = entry.unique_id or ""
            stored = entry.data.get(CONF_HOST)
            # An entry set up while the bridge would not give its MAC is
            # known by its address; at that address it is this bridge.
            if not is_mac(known) and stored == host:
                return self.async_abort(reason="already_configured")
            if is_mac(known) and known.lower().endswith(suffix):
                # Only an IP address follows the bridge. A name somebody
                # typed - the bridge's own .local name, one from the router,
                # an address with a port - still leads to it, and is theirs.
                if stored != host and _is_ip(stored):
                    _LOGGER.info(
                        "Tibber Bridge %s moved from %s to %s", entry.title, stored, host
                    )
                    self.hass.config_entries.async_update_entry(
                        entry, data={**entry.data, CONF_HOST: host}
                    )
                    self.hass.config_entries.async_schedule_reload(entry.entry_id)
                return self.async_abort(reason="already_configured")
        # Only the last four bytes of the MAC are known before signing in;
        # they keep a second announcement - and an ignored bridge - from
        # starting another flow. The full MAC replaces them on setup.
        await self.async_set_unique_id(suffix)
        self._abort_if_unique_id_configured()
        self._discovered_host = host
        self.context["title_placeholders"] = {"name": f"Tibber Bridge ({host})"}
        return await self.async_step_zeroconf_confirm()

    async def async_step_zeroconf_confirm(self, user_input=None):
        host = self._discovered_host
        assert host is not None
        errors: dict[str, str] = {}
        if user_input is not None:
            errors, identity = await self._async_try(host, user_input)
            if not errors:
                return await self._async_create(host, user_input, identity)
        schema = vol.Schema(
            {**_credential_fields(user_input or {}), **_live_field(user_input)}
        )
        return self.async_show_form(
            step_id="zeroconf_confirm",
            data_schema=schema,
            errors=errors,
            description_placeholders={"host": host},
        )

    async def async_step_reconfigure(self, user_input=None):
        """Another address or other credentials for a bridge that is set up."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        values = {**entry.data, **(user_input or {})}
        if user_input is not None:
            host = normalize_host(user_input[CONF_HOST])
            errors, identity = await self._async_try(host, user_input)
            if not errors:
                # A bridge set up by its MAC must still be that bridge. One
                # known by its address (the MAC could not be read then) has
                # nothing to compare with, and takes the MAC now - unless
                # that is another entry's bridge.
                mac = identity.get("mac") or ""
                updates: dict[str, Any] = {}
                if is_mac(mac):
                    if is_mac(entry.unique_id):
                        if mac != entry.unique_id:
                            return self.async_abort(reason="wrong_device")
                    elif any(
                        other.unique_id == mac
                        for other in self._async_current_entries()
                        if other.entry_id != entry.entry_id
                    ):
                        return self.async_abort(reason="wrong_device")
                    else:
                        updates["unique_id"] = mac
                # The sign-in is replaced as a whole: a token takes the
                # place of the username and password, and the other way.
                # Updated and reloaded by hand: Home Assistant's own helper
                # for this complains about an entry that has an update
                # listener, and this one's listener is for the options.
                self.hass.config_entries.async_update_entry(
                    entry,
                    data={
                        **_without_credentials(entry.data),
                        CONF_HOST: host,
                        **_credentials(user_input),
                    },
                    **updates,
                )
                self.hass.config_entries.async_schedule_reload(entry.entry_id)
                return self.async_abort(reason="reconfigure_successful")
        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=values.get(CONF_HOST, "")): str,
                **_credential_fields(values, suggest=True),
            }
        )
        return self.async_show_form(
            step_id="reconfigure", data_schema=schema, errors=errors
        )

    async def async_step_reauth(self, entry_data):
        self._reauth_entry = self.hass.config_entries.async_get_entry(
            self.context["entry_id"]
        )
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input=None):
        entry = self._reauth_entry
        assert entry is not None
        errors: dict[str, str] = {}
        if user_input is not None:
            errors, _ = await self._async_try(entry.data[CONF_HOST], user_input)
            if not errors:
                self.hass.config_entries.async_update_entry(
                    entry,
                    data={**_without_credentials(entry.data), **_credentials(user_input)},
                )
                await self.hass.config_entries.async_reload(entry.entry_id)
                return self.async_abort(reason="reauth_successful")
        schema = vol.Schema(_credential_fields(user_input or entry.data))
        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=schema,
            errors=errors,
            description_placeholders={"host": entry.data[CONF_HOST]},
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return TibberBridgeOptionsFlow()


class TibberBridgeOptionsFlow(OptionsFlow):

    def __init__(self) -> None:
        # The options typed, held while the question about deleting the
        # meter's entities is open.
        self._pending: dict[str, Any] | None = None

    async def async_step_init(self, user_input=None):
        """Three sections, all folded until opened: the bridge's polling
        and Wi-Fi, the Pulse's silence, battery and radio, and the meter's
        readings. Switching those off deletes their entities, so that is
        asked about in a step of its own.
        Stored flat, as before - the sections are only how they are shown."""
        errors: dict[str, str] = {}
        options = self.config_entry.options
        if user_input is not None:
            flat = {
                **user_input.get("bridge", {}),
                **user_input.get("pulse", {}),
                **user_input.get("meter", {}),
            }
            typed = {
                key: value
                if key == CONF_BATTERY_TYPE
                else bool(value)
                if key == CONF_LIVE
                else int(value)
                for key, value in flat.items()
            }
            if thresholds_in_order(typed):
                if options.get(CONF_LIVE) and not typed.get(CONF_LIVE):
                    self._pending = typed
                    return await self.async_step_live_off()
                return self.async_create_entry(title="", data=typed)
            errors["base"] = "threshold_order"
            options = {**options, **typed}

        def dbm(key: str):
            default, low, high = next(
                (d, lo, hi) for k, d, lo, hi in SIGNAL_THRESHOLDS if k == key
            )
            return {vol.Required(key, default=options.get(key, default)): _dbm(low, high)}

        bridge = vol.Schema(
            {
                vol.Required(
                    CONF_SCAN_INTERVAL,
                    default=options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL),
                ): _seconds(MIN_SCAN_INTERVAL, MAX_SCAN_INTERVAL),
                **dbm("wifi_weak"),
                **dbm("wifi_critical"),
            }
        )
        pulse = vol.Schema(
            {
                vol.Required(
                    CONF_OFFLINE_AFTER,
                    default=options.get(CONF_OFFLINE_AFTER, DEFAULT_OFFLINE_AFTER),
                ): _seconds(MIN_OFFLINE_AFTER, MAX_OFFLINE_AFTER),
                vol.Required(
                    CONF_BATTERY_TYPE,
                    default=options.get(CONF_BATTERY_TYPE, DEFAULT_BATTERY_TYPE),
                ): selector(
                    {
                        "select": {
                            "options": list(BATTERY_CURVES),
                            "translation_key": CONF_BATTERY_TYPE,
                            "mode": "dropdown",
                        }
                    }
                ),
                vol.Required(
                    CONF_BATTERY_WARN,
                    default=options.get(CONF_BATTERY_WARN, DEFAULT_BATTERY_WARN),
                ): _percent(MIN_BATTERY_WARN, MAX_BATTERY_WARN),
                vol.Required(
                    CONF_BATTERY_CRITICAL,
                    default=options.get(CONF_BATTERY_CRITICAL, DEFAULT_BATTERY_CRITICAL),
                ): _percent(MIN_BATTERY_CRITICAL, MAX_BATTERY_CRITICAL),
                **dbm("radio_weak"),
                **dbm("radio_critical"),
            }
        )
        meter = vol.Schema(
            {
                vol.Required(CONF_LIVE, default=bool(options.get(CONF_LIVE, False))): bool,
                vol.Required(
                    CONF_LIVE_INTERVAL,
                    default=options.get(CONF_LIVE_INTERVAL, DEFAULT_LIVE_INTERVAL),
                ): _seconds(MIN_LIVE_INTERVAL, MAX_LIVE_INTERVAL),
            }
        )
        schema = vol.Schema(
            {
                # Folded until opened - and open when the form comes back
                # with an error, which is about a field inside one of them.
                vol.Required("bridge"): section(bridge, {"collapsed": not errors}),
                vol.Required("pulse"): section(pulse, {"collapsed": not errors}),
                vol.Required("meter"): section(meter, {"collapsed": not errors}),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema, errors=errors)

    async def async_step_live_off(self, user_input=None):
        """The meter's readings are being switched off: their entities go,
        and with them their history. Only on a tick; closing the dialog
        leaves everything as it was."""
        assert self._pending is not None
        errors: dict[str, str] = {}
        if user_input is not None:
            if user_input.get("confirm"):
                await async_remove_live_entities(self.hass, self.config_entry)
                return self.async_create_entry(title="", data=self._pending)
            errors["base"] = "confirm_required"
        return self.async_show_form(
            step_id="live_off",
            data_schema=vol.Schema({vol.Required("confirm", default=False): bool}),
            errors=errors,
            description_placeholders={
                "count": str(len(live_entity_ids(self.hass, self.config_entry)))
            },
        )
