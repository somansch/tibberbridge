<!-- ha-marketplace:exclude-start -->
# <img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/custom_components/tibberbridge/brand/icon.png" width="40" height="40" align="top"> Tibber Bridge Integration for Home Assistant - the bridge's health and your Pulse's battery, straight from your LAN

[![Marketplace (HACS)](https://img.shields.io/badge/Marketplace%20%28HACS%29-Default-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2024.12%2B-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![License](https://img.shields.io/github/license/somansch/tibberbridge?style=for-the-badge)](https://github.com/somansch/tibberbridge/blob/main/LICENSE)
[![Downloads](https://img.shields.io/github/downloads/somansch/tibberbridge/total?style=for-the-badge&label=Downloads)](https://github.com/somansch/tibberbridge/releases)
[![Downloads latest](https://img.shields.io/github/downloads/somansch/tibberbridge/latest/total?style=for-the-badge&label=Downloads%20latest)](https://github.com/somansch/tibberbridge/releases/latest)
[![Version](https://img.shields.io/github/v/release/somansch/tibberbridge?style=for-the-badge&label=Version&color=e83ef7)](https://github.com/somansch/tibberbridge/releases/latest)
<!-- ha-marketplace:exclude-end -->
[![Buy me a coffee](https://img.shields.io/badge/-Buy%20me%20a%20%E2%98%95%2F%F0%9F%8D%BA-ff6b6b?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/ou4lgpvlju)

> **Unofficial.** Not affiliated with, endorsed by or supported by Tibber. "Tibber" and its logo are trademarks of Tibber AS.

**Available languages:** English, Deutsch, Norsk bokmål, Svenska, Nederlands - the languages of the four countries Tibber serves.

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-overview.gif" alt="The Tibber Bridge card in its three formats and with its optional blocks: the route from the internet over the bridge to the Pulse, the two devices side by side, the one-line minimal format, and the status tiles, the battery's course and the details" width="100%">

## Overview

A Home Assistant integration for the **Tibber Bridge** itself: whether it is online and talking to Tibber, how its Wi-Fi is doing, and, for every **Tibber Pulse** paired to it, the **battery voltage**, the temperature and the radio link. The official Tibber integration has none of this; it reads the meter through Tibber's cloud and stops there.

Everything comes from the bridge's own web server on your LAN. Nothing leaves the house.

Typical reasons to use it:

- **Change the batteries before the readings stop.** The Pulse IR runs on two AA cells, and Tibber only tells you once they are flat. Here the voltage and an estimated charge are sensors, with a warning and a critical threshold of your own, and the card draws the battery's course since you last changed them.
- **Be told the moment something breaks.** The bridge not answering, no connection to Tibber, a Pulse the bridge no longer hears, a Pulse that reads nothing from the meter - one [Status sensor](#created-entities) says what is wrong, and the bundled [blueprint](#blueprint-status-alerts) turns it into a push notification, a spoken announcement or whatever you already use. No YAML.
- **See how the links are doing.** The bridge's Wi-Fi and the Pulse's 868 MHz radio link in dBm, each with thresholds that colour the card and feed the Status sensor.
- **Put it on a dashboard.** The [card](#tibber-bridge-card) comes with the integration: the way the data takes from the internet over the bridge to the Pulse, both devices drawn with their lights blinking as the real ones do.

## Quick start

1. **Switch the bridge's web server on** - once, it stays on. See [Before you start](#before-you-start-switch-the-web-server-on).
2. **Install** via [Marketplace (HACS)](#marketplace-hacs) or [manually](#manual), then restart Home Assistant.
3. Go to **Settings → Devices & Services**. Home Assistant finds the bridge on your network by itself and lists it under **Discovered**: **Add**, then the username `admin` and the password printed on the bridge. Or **Add Integration** and search for "Tibber Bridge" - the address of a bridge found on the network is filled in, and can be changed.
4. Put it on a dashboard: **Add card → Tibber Bridge** gives you the [card that comes with the integration](#tibber-bridge-card).
5. Want to be told rather than to look it up? Create an automation from the [Status Alerts blueprint](#blueprint-status-alerts), which is installed along with the integration.
6. Set the day you last changed the Pulse's batteries in its **Battery changed** entity; the card's battery graph starts on it.

That is the whole setup. Everything below covers the individual parts in more depth.

## Quick links

**Setting up**

- [Before you start: switch the web server on](#before-you-start-switch-the-web-server-on)
- [Changing the address or the password](#changing-the-address-or-the-password) - and a bridge that moves to another address
- [Options](#options) - the polling interval and the thresholds for the battery, the Wi-Fi and the radio link

**What it reads**

- [Created entities](#created-entities) - every sensor and every attribute, for your own templates

**Automations**

- [Automation examples](#automation-examples)
  - [Blueprint: Status Alerts](#blueprint-status-alerts)
  - [Use in your own automations](#use-in-your-own-automations)

**Showing it on a dashboard**

- [Tibber Bridge card](#tibber-bridge-card) - the card that comes with the integration
  - [Formats](#formats) - the route, the two devices, or one line
  - [What each state looks like](#what-each-state-looks-like) - every state of the Status sensor on the card
  - [Settings](#settings) - the visual editor

**Installing**

- [Installation](#installation)
- [Help and Contribution](#help-and-contribution)
- [Disclaimer](#disclaimer)

## Before you start: switch the web server on

Tibber ships the bridge with its web server off. Once, and it stays on:

1. Put the bridge into access-point mode (unplug it, plug it in, unplug it again after one or two seconds, plug it in; the LED turns green) and join the Wi-Fi network **Tibber Bridge**. Its password is the nine characters printed on the bridge.
2. Open http://10.133.70.1/ and sign in with the username `admin` and that same password.
3. Under **Params**, set `webserver_force_enable` to true and press **Store params to flash**.
4. Plug the bridge in again. It is back on your Wi-Fi, and its web server answers at the bridge's IP address.

### Firmware

The paths this integration reads (`/status.json`, `/nodes.json`, `/node_metrics.json` - and `/params.json` once, for the bridge's name and MAC) are those of the bridge firmware of 2025 and 2026. Older firmware served `/nodes/<id>/metrics` instead; if your bridge still does, update it through the Tibber app first.

## Changing the address or the password

**Reconfigure** in the ⋮ menu of the integration's entry changes the bridge's address, the username and the password. The fields come filled in with what is stored - the password hidden, with an eye to show it - and the bridge is asked before anything is saved, so a typo is refused on the spot. An address that answers as a different bridge is refused too; set that one up as a new entry.

A bridge that gets another address from the router does not need any of this. It announces itself on the network, Home Assistant finds it at the new address, and the entry takes the address over and reconnects. That goes for an entry set up with an IP address; a name you typed in - the bridge's own `.local` name, or one from your router - is left as it is, since it leads to the bridge wherever that is.

Finding the bridge, at setup and after a move, needs Home Assistant's network discovery (zeroconf, part of the default configuration) and the bridge in the same network as Home Assistant. Without it, enter the address by hand.

## Options

**Configure** on the integration's entry, in two sections, both folded until opened.

**Bridge**

| Option | Default | What it does |
|---|---|---|
| Polling interval | 60 s | How often the bridge is asked: two small requests per poll, and one more for every Pulse. A new interval is in force at once. |
| Wi-Fi weak below | -70 dBm | The Status sensor reads `wifi_weak` and the card shows the bridge's Wi-Fi in the warning colour below this. |
| Wi-Fi critical below | -80 dBm | The Status sensor reads `wifi_critical` and the card shows the bridge's Wi-Fi in the problem colour below this. |

**Pulse**

| Option | Default | What it does |
|---|---|---|
| Counts as disconnected after | 120 s | A Pulse that has not delivered a packet for this long is shown as disconnected. |
| Battery low below | 40 % | The Status sensor reads `battery_low` while a Pulse on batteries is below this. 40 % is 2.9 V on the straight line the [Battery sensor](#created-entities) is worked out on. |
| Battery critical below | 20 % | The Status sensor reads `battery_critical` while a Pulse on batteries is below this. 20 % is 2.7 V; every 10 % is 0.1 V. |
| Radio signal weak below | -85 dBm | The Status sensor reads `radio_weak` and the card shows a Pulse's radio link in the warning colour below this. The 868 MHz link carries much further than Wi-Fi at the same figure. |
| Radio signal critical below | -90 dBm | The Status sensor reads `radio_critical` and the card shows a Pulse's radio link in the problem colour below this. |

All but the polling interval are also number entities, on the device they are about - the Wi-Fi thresholds on the bridge, the rest on every Pulse: an automation or a dashboard can change them, and either way the same option is set, taken over at once without reloading the entry. Whether a Pulse is connected is the Connected sensor's word everywhere, on the card too.

Two rules hold for the thresholds:

- **Weak above critical.** A weak or low threshold has to lie above its critical one - the dialog and the number entities refuse the other way round, in which the weak state could never occur.
- **Not back and forth at the threshold.** A battery, the Wi-Fi or a radio link that has fallen below a threshold counts as above it again only once it is a little higher: 3 dB for a signal, 2 % for a battery. A signal at the threshold itself would otherwise change the status with every poll. The card colours by the same rule.

## Created entities

The integration adds two kinds of device: the bridge, and one per Pulse paired to it. A Pulse paired later gets its device and entities with the next poll. The entities are named in your Home Assistant's language.

The Pulses are remembered with the entry, so every entity is there when Home Assistant starts while the bridge does not answer: Status and Online say so, the others are unavailable until it is back.

**The bridge**

| Entity | What it is |
|---|---|
| Status | What the card's status pill says, as an entity: `ok` while all is well, else the first thing wrong - `bridge_offline`, `auth_failed` (the bridge answers and refuses the username or the password; Home Assistant asks for them again), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (a connected Pulse whose last report counted no valid reading from the meter - the reading head is off the meter's optical port, or the Pulse is still looking for it), then whatever is critical (`battery_critical`, `wifi_critical`, `radio_critical`) before whatever is only weak (`battery_low`, `wifi_weak`, `radio_weak`), and last `updating`. `level` reads `ok`, `warn` or `bad`; `pulse`, `battery` and `signal` name the Pulse, its charge and the signal in dBm where it is about one. `problem_since` is the moment the status left `ok`, and `episode` lists the states it has gone through since - or, back on `ok`, those of the last problem - each with its `start` and `end`; `levels` names what is weak (`warn`) or critical (`bad`) right now, per link and per battery. Stays available while the bridge does not answer. See [Automation example](#use-in-your-own-automations). |
| Online | On while the bridge answers - also while it answers by refusing the credentials, which Status then says. Stays available when it does not answer. The address it is asked at is the attribute `host`. |
| Cloud connection | The bridge's MQTT link to Tibber, through which readings reach the app and the official integration. The bridge's `pairing_status` is an attribute. |
| Firmware | Up to date, or an update is being installed. The installed ESP and EFR versions are attributes. |
| Wi-Fi signal | In dBm, with whether the bridge is on the Wi-Fi, the SSID, the IP and the access point as attributes. |
| Last boot | When the bridge last started. Worked out from its uptime, and held still: it changes when the bridge boots, not with every poll or restart of Home Assistant. |
| Wi-Fi weak below, Wi-Fi critical below | The bridge's two [options](#options) as configuration entities: the same settings as the options dialog, taken over at once. The Status sensor and every card go by them. |

**Every Pulse**

| Entity | What it is |
|---|---|
| Battery | An estimate: a straight line from 2.5 V (empty) to 3.5 V (full), percent = (voltage - 2.5 V) / (3.5 V - 2.5 V) x 100, rounded and held between 0 and 100 - 3.47 V reads 97 %, 2.9 V reads 40 %. The attributes `voltage`, `empty_at` and `full_at` carry what it is worked out from. Neither cell type discharges in a straight line: the lithium cells Tibber recommends start at about 3.6 V and stay at 100 % for a while, hold their voltage for most of their life and fall off near the end; alkaline cells sink steadily. Treat it as a rough gauge, and the voltage as the measurement. |
| Battery voltage | The measurement. The Pulse IR runs on two AA cells. Tibber recommends lithium cells: about 3.6 V fresh, holding their voltage for most of their life and falling off near the end; the Pulse CT's spec names 2.5 V as its lowest. Reported by the Pulse every five minutes at the most, often less often; `reported_at` says when, and `usb_power` whether it ran on USB then. |
| USB power | On while the Pulse is powered over USB instead of its batteries. |
| Temperature | Inside the Pulse. |
| Radio signal | How the bridge hears the Pulse over the 868 MHz link, with the link quality, the packet delivery ratio, the bridge's own averages of signal and quality, and how the Pulse hears the bridge as attributes. |
| Connected | On while the Pulse has delivered a packet within the configured time. The seconds since its last packet, the meter-reading counters, whether it is paired, how it reads the meter and how many messages it sent are attributes. |
| Firmware | Up to date, or the bridge is passing an update to the Pulse. The installed version and the bridge's own word for it are attributes. |
| Last boot | When the Pulse last started - held still like the bridge's. |
| Battery changed | The day the Pulse's batteries were last changed - nothing on the bridge knows it, so it is yours to set, and it is kept across restarts. The card's battery graph starts on it. |
| Disconnected after, Battery low below, Battery critical below, Radio signal weak below, Radio signal critical below | The Pulse's [options](#options) as configuration entities: the same settings as the options dialog, taken over at once. One value for the bridge, so with several Pulses each one's entity shows and sets that same value. The Connected and Status sensors and every card go by them. |

The device carries the Pulse's firmware version and EUI.

## Automation examples

### Blueprint: Status Alerts

A ready-to-use automation [blueprint](custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) built on the Status sensor, without writing any YAML. Its fields are in English: Home Assistant does not translate blueprints.

**It comes with the integration.** After a restart it is waiting under **Settings → Automations & Scenes → Blueprints**, and **Create automation** is the whole of what is left to do. A release that changes the blueprint brings the new version with it, as long as your copy is unchanged. A copy you edited is left alone; delete it and restart to get the new one.

[![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

The button imports the blueprint straight from GitHub instead. With the integration installed you do not need it: its copy lands in `config/blueprints/automation/somansch/`, shows up a second time in the list, and is not kept up to date by the integration.

- **Live alerts, once per change.** One message when the status leaves "All fine" and stays that way for a hold time - five minutes unless set otherwise, so a short Wi-Fi hiccup or a reboot of the bridge says nothing - and one when it is fine again, only if the problem was reported - whatever states it went through on the way. Never right after a restart. A time window keeps it quiet at night; a problem still standing when the window opens is reported then, and so is a "fine again" that fell outside it.
- **"Fine again" replaces the alert** on the phone and in the notification bell, rather than standing beside it.
- **What is reported:** problems only, or warnings too - a low battery, a weak Wi-Fi or radio signal, a firmware update - and each state can be left out on its own. A weak signal and an update are left out until you add them: a signal near its threshold comes and goes. The thresholds are the integration's own, the same the Status sensor and the card go by.
- **Daily report**, off unless switched on: at a time of day, the status of every bridge and, for every Pulse, its battery, voltage, temperature and radio link - only while something is wrong that "What is reported" lets through, unless you want it every day.
- **Notify anywhere**: push via the Companion App, the notification bell and a dashboard helper, text-to-speech, and anything else with the normal action editor.
- **Customizable text.** `{{ status }}` is what the sensor says in your language; the daily report loops over `bridges` and their `pulses` itself.

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-blueprint.png" alt="The Status Alerts blueprint: the Status sensor to pick, then sections for live alerts, what is reported, the daily report, the notification text, mobile push, notifications, text-to-speech and custom actions" width="60%">

### Use in your own automations

A notification when something is wrong for five minutes, and one when it is fine again - the core of what the blueprint does, by hand. "Fine again" is only sent when the status had been off `ok` for those five minutes, which `problem_since` tells; a single failed poll says nothing. The message is the Status sensor's state in your language, with the Pulse's charge where the battery is the matter:

```yaml
alias: Tibber Bridge status
triggers:
  - trigger: state
    entity_id: sensor.tibber_bridge_status
    not_to:
      - ok
      - unavailable
      - unknown
    for:
      minutes: 5
    id: problem
  - trigger: state
    entity_id: sensor.tibber_bridge_status
    to: ok
    not_from:
      - unavailable
      - unknown
    id: fine
conditions:
  - condition: template
    value_template: >-
      {{ trigger.id == 'problem' or
         as_timestamp(now()) - as_timestamp(trigger.from_state.attributes.problem_since, as_timestamp(now())) >= 300 }}
actions:
  - action: notify.mobile_app_phone
    data:
      title: Tibber Bridge
      message: >-
        {{ state_translated('sensor.tibber_bridge_status') }}
        {%- if state_attr('sensor.tibber_bridge_status', 'battery') is not none %}
        ({{ state_attr('sensor.tibber_bridge_status', 'battery') }} %)
        {%- endif %}
mode: queued
```

Replace `notify.mobile_app_phone` with your own notify action. To leave out the warnings - a low battery, an update running - and hear only of real problems, add this to the conditions:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```

## Tibber Bridge card

The integration serves its own dashboard card: nothing to download, no resource to register. **Add card → Tibber Bridge** and pick the bridge.

Every figure on the card is read from the entities above, so the card always shows what the entities show, a state set by hand under **Developer tools → States** included. An entity that is disabled falls back on the figure the integration polled.

### Formats

Three formats, chosen under **Settings → General → Format**:

| Format | What it shows |
|---|---|
| Route (default) | The way the data takes, left to right: Home Assistant's internet symbol (green while the bridge reaches the Tibber server), the Wi-Fi with Home Assistant's signal bars and its figure in dBm, the bridge, the 868 MHz radio link with its own bars, and each Pulse IR - and under them what each device's light means. |
| Device | The bridge and each Pulse IR side by side, drawn larger, each with what its light means under it. |
| Minimal | One line: the Tibber symbol, the name, and the route's states as coloured symbols - internet, Wi-Fi bars, bridge, radio bars, Pulse - with the battery at the end. Each symbol says its state on hover; the line's tooltip says what is wrong. |

In Route and Minimal each of the route's five parts - internet, Wi-Fi, bridge, radio link, Pulse - has its own switch under **Content**; a connection whose symbol is off stays as a bare line. **Show the extra figures** takes away the words and figures beside the symbols - Internet, the signals in dBm, the battery's percentage. Minimal starts without the title. Route and Device take more blocks: what the lights mean (on), the status tiles, the battery with its course and the details (off).

### What it shows

**The bars** go by the Wi-Fi and radio thresholds in the integration's [options](#options): three fixed steps of 10 dB above the weak one, then the alert bars in the warning colour below the weak one and in the problem colour below the critical one; a link without a signal is drawn dashed.

**The bridge** is drawn as it looks, its LED ring in the colour and rhythm the bridge shows now, as the Tibber manual explains them: blue in normal operation, orange blinking during a firmware update, white while it starts, red and yellow blinking when the Tibber server cannot be reached. The state is read off the bridge's own status. The manual's green signals belong to pairing, while the bridge is not on the network, and without Wi-Fi it does not answer at all; both read as not reachable, with the ring drawn unknown.

**The Pulse IR** is drawn the same way, with its battery symbol and the percentage on its housing, and its one white LED in the blink pattern the manual gives: short blinks while it sends data, as often as it did in its last report; a steady light when it is not paired yet; three blinks every ten seconds when the bridge hears nothing from it; four every ten seconds when it gets no data from the meter; two a second while it looks for the meter; no light with the battery at empty. A Pulse of another kind is not drawn.

**The battery** is shown with a symbol per range on the Pulse and in the minimal line - in steps of ten per cent above the warning threshold, then low and critical, each of your choosing under **Layout → Symbols** - and the plug on USB power. The symbol and the percentage turn yellow below the warning threshold (40 %, 2.9 V) and red below the critical one (20 %, 2.7 V), both [options](#options) of the integration, so the Status sensor and every card go by the same figures.

**The battery block** shows the percentage, the voltage and the battery's course as a graph on a fixed scale from 0 to 100 %, from the day in the Pulse's **Battery changed** to now - without that date, the last 30 days. Its line runs in the fine colour above the warning threshold and shades over the warning colour into the problem colour below the critical one; a dot in the present level's colour ends it. The figures are the hourly means Home Assistant keeps in its long-term statistics, and daily ones over more than 45 days, so the graph reaches back further than the recorder's history.

### What each state looks like

The Route format in each state of the [Status sensor](#created-entities), with the pill saying what is wrong and the drawings blinking as the bridge and the Pulse do.

<table>
<tr>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-all-ok.gif" alt="The card in the state ok" width="100%">

`ok` - All OK. The ring is blue, the Pulse flashes each time it sends.

</td>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-bridge_offline.gif" alt="The card in the state bridge_offline" width="100%">

`bridge_offline` - The bridge does not answer. Nothing it would tell is known: internet, links and lights are grey and dashed, the battery keeps its last figure in grey.

</td>
</tr>
<tr>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-cloud_offline.gif" alt="The card in the state cloud_offline" width="100%">

`cloud_offline` - No connection to Tibber. The internet symbol turns red, the ring blinks red and yellow.

</td>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-pulse_disconnected.gif" alt="The card in the state pulse_disconnected" width="100%">

`pulse_disconnected` - The bridge hears nothing from the Pulse. The radio link is crossed out, the Pulse blinks three times every ten seconds.

</td>
</tr>
<tr>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-no_meter_data.gif" alt="The card in the state no_meter_data" width="100%">

`no_meter_data` - The Pulse reads nothing from the meter: four blinks every ten seconds. Adjust the reading head over the meter's optical port.

</td>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-battery_low.gif" alt="The card in the state battery_low" width="100%">

`battery_low` - The battery is below the warning threshold. `battery_critical` looks the same in the problem colour.

</td>
</tr>
<tr>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-radio_weak.gif" alt="The card in the state radio_weak" width="100%">

`radio_weak` - The radio signal is below its weak threshold. `radio_critical`, `wifi_weak` and `wifi_critical` look the same on their link, critical in the problem colour.

</td>
<td width="50%" valign="top">

<img src="https://raw.githubusercontent.com/somansch/tibberbridge/main/docs/tibberbridge-updating.gif" alt="The card in the state updating" width="100%">

`updating` - A firmware update is running. The ring blinks orange.

</td>
</tr>
</table>

### Settings

The editor is the one the [Annuals](https://github.com/somansch/annuals) and [TomTom](https://github.com/somansch/tomtom) cards have, with the same freedom: what the card shows and how every element of it is drawn - colour, font, size, symbol, background - is set in the visual editor, no YAML and no card-mod required. Two panels, of two and three tabs. Every field carries an **i** describing it, and the editor writes only what differs from the default, so a card configured entirely in the interface stays short in YAML.

**Settings**

- **General** - the bridge, the format, the Tibber symbol (and whether a click on it opens the bridge's web page), the title, the subtitle, the status pill and the refresh button, each on its own switch, and the **tap action**: by default every part of the card opens its own entity; any other action - more info, navigate, URL, perform action, toggle, nothing - makes the whole card one tap area, with the refresh button and the Tibber symbol's link to the bridge keeping their own.
- **Content** - only what the chosen format draws, and the **status texts**: the pill's text for each state of the Status sensor - in Minimal the line's tooltip - "All OK" by default, with `{value}` for the figure and `{time}` for how long in a text of your own.

**Layout**

- **General** - the card background, and the colours for fine, warning, problem and unknown that every state is drawn in.
- **Colours and fonts** - the colour and font of every text the card draws right now. The status pill, the lights' headings, the battery's heading and the details' headings start in capitals, the subtitle and the lights' explanations in italics.
- **Symbols** - the Tibber symbol and its size, the refresh button's symbol, colour and size, and a symbol per state, each with its own colour and size; a colour set there replaces the status colour in that state:
  - the internet: connected, not connected, unknown;
  - the Wi-Fi and the radio link per range, each row labelled with its range, then no connection and unknown;
  - the connection line between the route's parts in Route and Minimal: its thickness, its opacity and a colour per state of the link;
  - the battery per range, then USB power and unknown, and the battery graph's line: its thickness and a colour per range;
  - the bridge and the Pulse per state of their light, as the minimal line shows them, and the size of their drawings in Route and Device.

Weak or low and critical follow the thresholds in the integration's [options](#options); above them the links go up in three fixed steps of 10 dB - two, three and four bars by default, the alert bars for weak and critical - and the battery in steps of ten per cent, from `mdi:battery-10` up to `mdi:battery`, with `mdi:battery-20` for low and `mdi:battery-alert-variant-outline` for critical.

## Installation

Needs Home Assistant **2024.12** or newer, and the bridge's web server [switched on](#before-you-start-switch-the-web-server-on).

### What you get

Three things, in one download:

- The **integration** itself.
- The **[Tibber Bridge card](#tibber-bridge-card)**. Served by the integration and handed to every dashboard, so there is no file to copy into `www` and no resource to register.
  After the first installation, load the dashboard page once - a page that is already open holds nothing of the card yet. From then on an update reaches every open page by itself: after Home Assistant restarts, the card checks which version is served and takes the new one over in place, with no reload and no cache to clear.
- The **[Status Alerts blueprint](#blueprint-status-alerts)**, put into `config/blueprints/automation/tibberbridge/` on start.

### Marketplace (HACS)

The recommended way. Tibber Bridge is in the default list of the Marketplace - the store Home Assistant 2026.11 ships, HACS on earlier versions - so there is no repository to add:

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Click the button above, or open Marketplace (HACS) in Home Assistant and search for "Tibber Bridge"
2. Click **Download**
3. Restart Home Assistant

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

If you find a problem, feel free to open an issue and I will do my best to help. If you have something to contribute, your help is greatly appreciated! If you want to add a new feature, please open a pull request first so we can discuss the details.

## Disclaimer

This custom integration is not officially endorsed or supported by Tibber. It reads the web server Tibber builds into the bridge, on your own network and with the bridge's own credentials; that web server is not a documented interface, and a firmware update may change or remove it. Use it at your own risk.

---

[![Buy Me A Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/ou4lgpvlju)
