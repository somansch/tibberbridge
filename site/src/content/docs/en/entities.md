---
title: "Entities"
description: "Every entity the integration creates for the bridge and for each Pulse, with its attributes."
---

The integration adds two kinds of device: the bridge, and one per Pulse paired to it. A Pulse paired later gets its device and entities with the next poll. The entities are named in your Home Assistant's language.

The Pulses are remembered with the entry, so every entity is there when Home Assistant starts while the bridge does not answer: Status and Online say so, the others are unavailable until it is back.

## The bridge

| Entity | What it is |
|---|---|
| Status | What the card's status pill says, as an entity: `ok` while all is well, else the first thing wrong - `bridge_offline`, `auth_failed` (the bridge answers and refuses the username or the password; Home Assistant asks for them again), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (a connected Pulse whose last report counted no valid reading from the meter - the reading head is off the meter's optical port, or the Pulse is still looking for it), then whatever is critical (`battery_critical`, `wifi_critical`, `radio_critical`) before whatever is only weak (`battery_low`, `wifi_weak`, `radio_weak`), and last `updating`. `level` reads `ok`, `warn` or `bad`; `pulse`, `battery` and `signal` name the Pulse, its charge and the signal in dBm where it is about one. `problem_since` is the moment the status left `ok`, and `episode` lists the states it has gone through since - or, back on `ok`, those of the last problem - each with its `start` and `end`; `levels` names what is weak (`warn`) or critical (`bad`) right now, per link and per battery. Stays available while the bridge does not answer. See [Your own automations](../automations/). |
| Online | On while the bridge answers - also while it answers by refusing the credentials, which Status then says. Stays available when it does not answer. The address it is asked at is the attribute `host`. |
| Cloud connection | The bridge's MQTT link to Tibber, through which readings reach the app and the official integration. The bridge's `pairing_status` is an attribute. |
| Firmware | Up to date, or an update is being installed. The installed ESP and EFR versions are attributes. |
| Wi-Fi signal | In dBm, with whether the bridge is on the Wi-Fi, the SSID, the IP and the access point as attributes. |
| Last boot | When the bridge last started. Worked out from its uptime, and held still: it changes when the bridge boots, not with every poll or restart of Home Assistant. |
| Wi-Fi weak below, Wi-Fi critical below | The bridge's two [options](../options/) as configuration entities: the same settings as the options dialog, taken over at once. The Status sensor and every card go by them. |

## Every Pulse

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
| Disconnected after, Battery low below, Battery critical below, Radio signal weak below, Radio signal critical below | The Pulse's [options](../options/) as configuration entities: the same settings as the options dialog, taken over at once. One value for the bridge, so with several Pulses each one's entity shows and sets that same value. The Connected and Status sensors and every card go by them. |

The device carries the Pulse's firmware version and EUI.
