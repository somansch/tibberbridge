---
title: "Switch the web server on"
description: "Switching on the Tibber Bridge's own web server, which the integration reads, and the firmware it needs."
---

Tibber ships the bridge with its web server off. Once, and it stays on:

1. Put the bridge into access-point mode (unplug it, plug it in, unplug it again after one or two seconds, plug it in; the LED turns green) and join the Wi-Fi network **Tibber Bridge**. Its password is the nine characters printed on the bridge.
2. Open http://10.133.70.1/ and sign in with the username `admin` and that same password.
3. Under **Params**, set `webserver_force_enable` to true and press **Store params to flash**.
4. Plug the bridge in again. It is back on your Wi-Fi, and its web server answers at the bridge's IP address.

## Firmware

The paths this integration reads (`/status.json`, `/nodes.json`, `/node_metrics.json` - and `/params.json` once, for the bridge's name and MAC) are those of the bridge firmware of 2025 and 2026. Older firmware served `/nodes/<id>/metrics` instead; if your bridge still does, update it through the Tibber app first.
