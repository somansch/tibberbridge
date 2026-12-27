<!-- ha-marketplace:exclude-start -->
# <img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/custom_components/tibberbridge/brand/icon.png" width="40" height="40" align="top"> Tibber Bridge Integration for Home Assistant - the bridge's health, your Pulse's battery and your meter's readings, straight from your LAN

[![Marketplace (HACS)](https://img.shields.io/badge/Marketplace%20%28HACS%29-Default-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.12%2B-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![License](https://img.shields.io/github/license/somansch/tibberbridge?style=for-the-badge)](https://github.com/somansch/tibberbridge/blob/main/LICENSE)
[![Downloads](https://img.shields.io/github/downloads/somansch/tibberbridge/total?style=for-the-badge&label=Downloads)](https://github.com/somansch/tibberbridge/releases)
[![Downloads latest](https://img.shields.io/github/downloads/somansch/tibberbridge/latest/total?style=for-the-badge&label=Downloads%20latest)](https://github.com/somansch/tibberbridge/releases/latest)
[![Version](https://img.shields.io/github/v/release/somansch/tibberbridge?style=for-the-badge&label=Version&color=e83ef7)](https://github.com/somansch/tibberbridge/releases/latest) <!-- ha-marketplace:exclude-end -->
[![Website](https://img.shields.io/badge/Website-Docs%20%26%20Live%20Demo-E17000?style=for-the-badge)](https://somansch.github.io/tibberbridge/)
[![Buy me a coffee](https://img.shields.io/badge/-Buy%20me%20a%20%E2%98%95%2F%F0%9F%8D%BA-ff6b6b?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/ou4lgpvlju)

> **Unofficial.** Not affiliated with, endorsed by or supported by Tibber. "Tibber" and its logo are trademarks of Tibber AS.

**Available languages:** English, Deutsch, Norsk bokmål, Svenska, Nederlands - the languages of the four countries Tibber serves.

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-overview.gif" alt="The Tibber Bridge card in its three formats and with its optional blocks: the route from the internet over the bridge to the Pulse, the two devices side by side, the one-line minimal format, and the status tiles, the battery's course and the details" width="100%">

**[Website and documentation](https://somansch.github.io/tibberbridge/)** - try the card live in your browser, and read how every part works, in 5 languages.

## Overview

A Home Assistant integration for the **Tibber Bridge** itself: whether it is online and talking to Tibber, how its Wi-Fi is doing, and, for every **Tibber Pulse** paired to it, the **battery voltage**, the temperature and the radio link. The official Tibber integration has none of this; it reads the meter through Tibber's cloud and stops there. On request the integration also reads the **meter's own values** - power, meter readings, voltage and current - from the bridge every few seconds.

Everything comes from the bridge itself, on your LAN. Nothing leaves the house.

Typical reasons to use it:

- **Change the batteries before the readings stop.** The Pulse IR runs on two AA cells, and Tibber only tells you once they are flat. Here the voltage and an estimated charge are sensors, with a warning and a critical threshold of your own, and the card draws the battery's course since you last changed them.
- **Be told the moment something breaks.** The bridge not answering, no connection to Tibber, a Pulse the bridge no longer hears, a Pulse that reads nothing from the meter - one [Status sensor](https://somansch.github.io/tibberbridge/docs/entities/) says what is wrong, and the bundled [blueprint](https://somansch.github.io/tibberbridge/docs/blueprint/) turns it into a push notification, a spoken announcement or whatever you already use. No YAML.
- **See how the links are doing.** The bridge's Wi-Fi and the Pulse's 868 MHz radio link in dBm, each with thresholds that colour the card and feed the Status sensor.
- **Read the meter without the cloud.** Switched on in the [options](https://somansch.github.io/tibberbridge/docs/options/#meter), the meter's power, readings, voltages and currents become entities, sent by the bridge every few seconds.
- **Put it on a dashboard.** The [card](https://somansch.github.io/tibberbridge/docs/card/) comes with the integration: the way the data takes from the internet over the bridge to the Pulse, both devices drawn with their lights blinking as the real ones do.

## Quick start

1. **Create an API token** on the bridge's web page (bridge firmware 2064 of December 2026 and later) - see [Setup](https://somansch.github.io/tibberbridge/docs/setup/#signing-in-with-an-api-token). To sign in with the username and the password instead, [switch the bridge's web server on](https://somansch.github.io/tibberbridge/docs/web-server/) - once, it stays on.
2. **Install** via [Marketplace (HACS)](#marketplace-hacs) or [manually](#manual).
3. Go to **Settings → Devices & Services**. Home Assistant finds the bridge on your network by itself and lists it under **Discovered**: **Add**, then sign in with an API token from the bridge's web page, or with the username `admin` and the password printed on the bridge. Or **Add Integration** and search for "Tibber Bridge" - the address of a bridge found on the network is filled in, and can be changed.
4. Put it on a dashboard: **Add card → Tibber Bridge** gives you the [card that comes with the integration](https://somansch.github.io/tibberbridge/docs/card/).
5. Want to be told rather than to look it up? Create an automation from the [Status Alerts blueprint](https://somansch.github.io/tibberbridge/docs/blueprint/), which is installed along with the integration.
6. Set the day you last changed the Pulse's batteries in its **Battery changed** entity; the card's battery graph starts on it.

That is the whole setup. The [documentation](https://somansch.github.io/tibberbridge/docs/) covers the individual parts in more depth.

## Documentation

The documentation lives on the [website](https://somansch.github.io/tibberbridge/docs/):

- [Switch the web server on](https://somansch.github.io/tibberbridge/docs/web-server/) and [Setup](https://somansch.github.io/tibberbridge/docs/setup/) - with the API token and changing the address or the sign-in
- [Options](https://somansch.github.io/tibberbridge/docs/options/) - the polling interval, the thresholds for the battery, the Wi-Fi and the radio link, the battery type and the meter values
- [Created entities](https://somansch.github.io/tibberbridge/docs/entities/) - every sensor and every attribute, for your own templates
- [Blueprint: Status Alerts](https://somansch.github.io/tibberbridge/docs/blueprint/) and [your own automations](https://somansch.github.io/tibberbridge/docs/automations/)
- [Dashboard card](https://somansch.github.io/tibberbridge/docs/card/), [what each state looks like](https://somansch.github.io/tibberbridge/docs/card-states/) and its [visual editor](https://somansch.github.io/tibberbridge/docs/card-editor/)

## Installation

Needs Home Assistant **2024.12** or newer, and a sign-in to the bridge: an [API token](https://somansch.github.io/tibberbridge/docs/setup/#signing-in-with-an-api-token) from its web page, or - for the username and the password - the bridge's web server [switched on](https://somansch.github.io/tibberbridge/docs/web-server/).

### What you get

Three things, in one download:

- The **integration** itself.
- The **[Tibber Bridge card](https://somansch.github.io/tibberbridge/docs/card/)**. Served by the integration and handed to every dashboard, so there is no file to copy into `www` and no resource to register.
  After the first installation, load the dashboard page once - a page that is already open holds nothing of the card yet. From then on an update reaches every open page by itself: after Home Assistant restarts, the card checks which version is served and takes the new one over in place, with no reload and no cache to clear.
- The **[Status Alerts blueprint](https://somansch.github.io/tibberbridge/docs/blueprint/)**, put into `config/blueprints/automation/tibberbridge/` on start.

### Marketplace (HACS)

The recommended way. Tibber Bridge is in the default list of the Marketplace - the store Home Assistant 2026.11 ships, HACS on earlier versions - so there is no repository to add:

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Click the button above, or open Marketplace (HACS) in Home Assistant and search for "Tibber Bridge"
2. Click **Download**

### Manual

Download `tibberbridge.zip` from the [latest release](https://github.com/somansch/tibberbridge/releases/latest) and extract it to `config/custom_components/tibberbridge`:

```bash
mkdir -p custom_components/tibberbridge
cd custom_components/tibberbridge
wget https://github.com/somansch/tibberbridge/releases/latest/download/tibberbridge.zip
unzip tibberbridge.zip
rm tibberbridge.zip
```

## Help and Contribution

If you find a problem, feel free to open an issue and I will do my best to help. If you have something to contribute, your help is greatly appreciated! If you want to add a new feature, please open an issue first before working on the pull request so we can discuss the details.

## Disclaimer

This custom integration is not officially endorsed or supported by Tibber. It reads the web server Tibber builds into the bridge, on your own network, with an API token or the bridge's own credentials; that web server is not a documented interface, and a firmware update may change or remove it. Use it at your own risk.

---

[![Buy Me A Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/ou4lgpvlju)
