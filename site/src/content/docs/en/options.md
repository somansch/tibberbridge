---
title: "Options"
description: "The polling interval, the thresholds for the battery, the Wi-Fi and the radio link, the battery type and the meter values."
---

**Configure** on the integration's entry, in three sections, all folded until opened.

## Bridge

| Option | Default | What it does |
|---|---|---|
| Polling interval | 60 s | How often the bridge is asked: two small requests per poll, and one more for every Pulse. A new interval is in force at once. |
| Wi-Fi weak below | -70 dBm | The Status sensor reads `wifi_weak` and the card shows the bridge's Wi-Fi in the warning colour below this. |
| Wi-Fi critical below | -80 dBm | The Status sensor reads `wifi_critical` and the card shows the bridge's Wi-Fi in the problem colour below this. |

## Pulse

| Option | Default | What it does |
|---|---|---|
| Counts as disconnected after | 120 s | A Pulse that has not delivered a packet for this long is shown as disconnected. The [meter's entities](../entities/#the-meter) become unavailable after the same time without a reading. |
| Battery type | Not set | The kind of cells in the Pulse: lithium, alkaline or rechargeable NiMH. Not set, the charge is a straight line from 2.5 V to 3.5 V; with a type chosen it follows that type's curve - see the [Battery sensor](../entities/). One setting for every Pulse of the bridge. |
| Battery low below | 40 % | The Status sensor reads `battery_low` while a Pulse on batteries is below this. With no battery type set, 40 % is 2.9 V on the straight line the [Battery sensor](../entities/) is worked out on. |
| Battery critical below | 20 % | The Status sensor reads `battery_critical` while a Pulse on batteries is below this. With no battery type set, 20 % is 2.7 V; every 10 % is 0.1 V. |
| Radio signal weak below | -85 dBm | The Status sensor reads `radio_weak` and the card shows a Pulse's radio link in the warning colour below this. The 868 MHz link carries much further than Wi-Fi at the same figure. |
| Radio signal critical below | -90 dBm | The Status sensor reads `radio_critical` and the card shows a Pulse's radio link in the problem colour below this. |

## Meter

| Option | Default | What it does |
|---|---|---|
| Read meter values | off | Opens the bridge's live channel and creates the [meter's entities](../entities/#the-meter) on every Pulse. Switching it off again deletes those entities, with their history and their long-term statistics - the dialog asks first and needs a tick; closing it instead keeps everything. |
| Write meter values at most every | 10 s | The meter sends a reading every few seconds. Each entity writes a new value at most this often, which keeps the database small; 0 writes every reading. |

The thresholds and the time after which a Pulse counts as disconnected are also number entities, on the device they are about - the Wi-Fi thresholds on the bridge, the rest on every Pulse: an automation or a dashboard can change them, and either way the same option is set, taken over at once without reloading the entry. Whether a Pulse is connected is the Connected sensor's word everywhere, on the card too.

## Two rules for the thresholds

- **Weak above critical.** A weak or low threshold has to lie above its critical one - the dialog and the number entities refuse the other way round, in which the weak state could never occur.
- **Not back and forth at the threshold.** A battery, the Wi-Fi or a radio link that has fallen below a threshold counts as above it again only once it is a little higher: 3 dB for a signal, 2 % for a battery. A signal at the threshold itself would otherwise change the status with every poll. The card colours by the same rule.
