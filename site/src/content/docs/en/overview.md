---
title: "Overview"
description: "What the Tibber Bridge integration for Home Assistant does, who it is for, and the quick start."
---

A Home Assistant integration for the **Tibber Bridge** itself: whether it is online and talking to Tibber, how its Wi-Fi is doing, and, for every **Tibber Pulse** paired to it, the **battery voltage**, the temperature and the radio link. The official Tibber integration has none of this; it reads the meter through Tibber's cloud and stops there. On request the integration also reads the **meter's own values** - power, meter readings, voltage and current - from the bridge every few seconds.

Everything comes from the bridge itself, on your LAN. Nothing leaves the house.

Typical reasons to use it:

- **Change the batteries before the readings stop.** The Pulse IR runs on two AA cells, and Tibber only tells you once they are flat. Here the voltage and an estimated charge are sensors, with a warning and a critical threshold of your own, and the card draws the battery's course since you last changed them.
- **Be told the moment something breaks.** The bridge not answering, no connection to Tibber, a Pulse the bridge no longer hears, a Pulse that reads nothing from the meter - one [Status sensor](entities/) says what is wrong, and the bundled [blueprint](blueprint/) turns it into a push notification, a spoken announcement or whatever you already use. No YAML.
- **See how the links are doing.** The bridge's Wi-Fi and the Pulse's 868 MHz radio link in dBm, each with thresholds that colour the card and feed the Status sensor.
- **Read the meter without the cloud.** Switched on in the [options](options/#meter), the meter's power, readings, voltages and currents become entities, sent by the bridge every few seconds.
- **Put it on a dashboard.** The [card](card/) comes with the integration: the way the data takes from the internet over the bridge to the Pulse, both devices drawn with their lights blinking as the real ones do.

## Quick start

1. **Create an API token** on the bridge's web page (bridge firmware 2064 of December 2026 and later) - see [Setup](setup/#signing-in-with-an-api-token). To sign in with the username and the password instead, [switch the bridge's web server on](web-server/) - once, it stays on.
2. **Install** via [Marketplace (HACS)](installation/#marketplace-hacs) or [manually](installation/#manual).
3. Go to **Settings → Devices & Services**. Home Assistant finds the bridge on your network by itself and lists it under **Discovered**: **Add**, then sign in with an API token from the bridge's web page, or with the username `admin` and the password printed on the bridge. Or **Add Integration** and search for "Tibber Bridge" - the address of a bridge found on the network is filled in, and can be changed.
4. Put it on a dashboard: **Add card → Tibber Bridge** gives you the [card that comes with the integration](card/).
5. Want to be told rather than to look it up? Create an automation from the [Status Alerts blueprint](blueprint/), which is installed along with the integration.
6. Set the day you last changed the Pulse's batteries in its **Battery changed** entity; the card's battery graph starts on it.

That is the whole setup. The other pages cover the individual parts in more depth.
