"""Finding bridges on the LAN.

With its web server switched on, the bridge announces it over mDNS as
"Tibber Bridge Web Server" under _http._tcp, on the host Bridge<last four
bytes of its MAC>.local - for 24:dc:c3:9d:31:60 that is Bridgec39d3160.local.
The same announcement feeds Home Assistant's own discovery (see the zeroconf
matcher in manifest.json) and the search the setup form runs.
"""

from __future__ import annotations

import asyncio
import logging

from zeroconf import IPVersion, ServiceStateChange
from zeroconf.asyncio import AsyncServiceBrowser, AsyncServiceInfo

from homeassistant.components import zeroconf
from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

ZEROCONF_TYPE = "_http._tcp.local."
SERVICE_PREFIX = "tibber bridge"
HOST_PREFIX = "bridge"

# How long the setup form listens for answers before it is shown. Bridges
# that are already in the cache answer at once; a fresh query needs a moment.
SEARCH_SECONDS = 2.0


def mac_suffix(hostname: str | None) -> str:
    """The MAC bytes in the announced host name, "" when it is not a bridge's."""
    label = (hostname or "").split(".", 1)[0].lower()
    if not label.startswith(HOST_PREFIX):
        return ""
    suffix = label[len(HOST_PREFIX):]
    # Exactly the four bytes the bridge puts there: a shorter run of hex
    # would end many a MAC, and an entry is moved to the address it matches.
    return suffix if len(suffix) == 8 and all(c in "0123456789abcdef" for c in suffix) else ""


async def async_find_bridges(hass: HomeAssistant) -> dict[str, str]:
    """The bridges answering on the LAN, as IP address -> announced host name."""
    try:
        aiozc = await zeroconf.async_get_async_instance(hass)
    except Exception:  # noqa: BLE001 - no zeroconf, no search; the form still works
        _LOGGER.debug("No zeroconf instance to search with", exc_info=True)
        return {}
    names: set[str] = set()

    def _on_change(
        zeroconf, service_type: str, name: str, state_change: ServiceStateChange
    ) -> None:
        if state_change is not ServiceStateChange.Removed and name.lower().startswith(
            SERVICE_PREFIX
        ):
            names.add(name)

    browser = AsyncServiceBrowser(aiozc.zeroconf, ZEROCONF_TYPE, handlers=[_on_change])
    try:
        await asyncio.sleep(SEARCH_SECONDS)
    finally:
        await browser.async_cancel()

    found: dict[str, str] = {}
    for name in sorted(names):
        info = AsyncServiceInfo(ZEROCONF_TYPE, name)
        if not await info.async_request(aiozc.zeroconf, 1500):
            continue
        addresses = info.parsed_scoped_addresses(IPVersion.V4Only)
        if addresses:
            found[addresses[0]] = (info.server or "").rstrip(".")
    _LOGGER.debug("Bridges found on the LAN: %s", found)
    return found
