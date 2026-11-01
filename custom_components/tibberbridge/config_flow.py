"""Config flow: the bridge's address and the web server's credentials."""

from __future__ import annotations

import logging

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
    normalize_host,
)
from .const import (
    CONF_BATTERY_CRITICAL,
    CONF_BATTERY_WARN,
    CONF_OFFLINE_AFTER,
    DEFAULT_BATTERY_CRITICAL,
    DEFAULT_BATTERY_WARN,
    DEFAULT_OFFLINE_AFTER,
    DEFAULT_SCAN_INTERVAL,
    DEFAULT_USERNAME,
    DOMAIN,
    MAX_BATTERY_CRITICAL,
    MAX_BATTERY_WARN,
    MAX_OFFLINE_AFTER,
    MAX_SCAN_INTERVAL,
    MIN_BATTERY_CRITICAL,
    MIN_BATTERY_WARN,
    MIN_OFFLINE_AFTER,
    MIN_SCAN_INTERVAL,
    SIGNAL_THRESHOLDS,
)

_LOGGER = logging.getLogger(__name__)

PASSWORD = selector({"text": {"type": "password"}})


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

    def __init__(self) -> None:
        self._reauth_entry: ConfigEntry | None = None

    async def _async_try(
        self, host: str, username: str, password: str
    ) -> tuple[dict[str, str], dict[str, str]]:
        """Talk to the bridge once. Returns the form errors and, when
        there are none, the bridge's identity."""
        client = TibberBridgeClient(
            async_get_clientsession(self.hass), host, username, password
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

    async def async_step_user(self, user_input=None):
        errors: dict[str, str] = {}
        user_input = user_input or {}
        if user_input:
            host = normalize_host(user_input[CONF_HOST])
            errors, identity = await self._async_try(
                host, user_input[CONF_USERNAME], user_input[CONF_PASSWORD]
            )
            if not errors:
                await self.async_set_unique_id(identity.get("mac") or host)
                self._abort_if_unique_id_configured(updates={CONF_HOST: host})
                title = "Tibber Bridge"
                if self._async_current_entries():
                    title = f"Tibber Bridge {identity.get('hostname') or host}"
                return self.async_create_entry(
                    title=title,
                    data={
                        CONF_HOST: host,
                        CONF_USERNAME: user_input[CONF_USERNAME],
                        CONF_PASSWORD: user_input[CONF_PASSWORD],
                    },
                )
        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=user_input.get(CONF_HOST, "")): str,
                vol.Required(
                    CONF_USERNAME, default=user_input.get(CONF_USERNAME, DEFAULT_USERNAME)
                ): str,
                vol.Required(CONF_PASSWORD): PASSWORD,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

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
            errors, _ = await self._async_try(
                entry.data[CONF_HOST], user_input[CONF_USERNAME], user_input[CONF_PASSWORD]
            )
            if not errors:
                self.hass.config_entries.async_update_entry(
                    entry,
                    data={
                        **entry.data,
                        CONF_USERNAME: user_input[CONF_USERNAME],
                        CONF_PASSWORD: user_input[CONF_PASSWORD],
                    },
                )
                await self.hass.config_entries.async_reload(entry.entry_id)
                return self.async_abort(reason="reauth_successful")
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_USERNAME, default=entry.data.get(CONF_USERNAME, DEFAULT_USERNAME)
                ): str,
                vol.Required(CONF_PASSWORD): PASSWORD,
            }
        )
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

    async def async_step_init(self, user_input=None):
        """Two sections, one per device, both folded until opened: the
        bridge's polling and Wi-Fi, the Pulse's silence, battery and radio.
        Stored flat, as before - the sections are only how they are shown."""
        if user_input is not None:
            flat = {**user_input.get("bridge", {}), **user_input.get("pulse", {})}
            return self.async_create_entry(
                title="", data={key: int(value) for key, value in flat.items()}
            )
        options = self.config_entry.options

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
        schema = vol.Schema(
            {
                vol.Required("bridge"): section(bridge, {"collapsed": True}),
                vol.Required("pulse"): section(pulse, {"collapsed": True}),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
