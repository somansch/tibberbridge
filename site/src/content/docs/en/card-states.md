---
title: "What each state looks like"
description: "The card in each state of the Status sensor."
---

The Route format in each state of the [Status sensor](../entities/), with the pill saying what is wrong and the drawings blinking as the bridge and the Pulse do.

## ok

![The card in the state ok](/tibberbridge/docs/tibberbridge-all-ok.gif)

`ok` - All OK. The ring is blue, the Pulse flashes each time it sends.

## bridge_offline

![The card in the state bridge_offline](/tibberbridge/docs/tibberbridge-bridge_offline.gif)

`bridge_offline` - The bridge does not answer. Nothing it would tell is known: internet, links and lights are grey and dashed, the battery keeps its last figure in grey.

## cloud_offline

![The card in the state cloud_offline](/tibberbridge/docs/tibberbridge-cloud_offline.gif)

`cloud_offline` - No connection to Tibber. The internet symbol turns red, the ring blinks red and yellow.

## pulse_disconnected

![The card in the state pulse_disconnected](/tibberbridge/docs/tibberbridge-pulse_disconnected.gif)

`pulse_disconnected` - The bridge hears nothing from the Pulse. The radio link is crossed out, the Pulse blinks three times every ten seconds.

## no_meter_data

![The card in the state no_meter_data](/tibberbridge/docs/tibberbridge-no_meter_data.gif)

`no_meter_data` - The Pulse reads nothing from the meter: four blinks every ten seconds. Adjust the reading head over the meter's optical port.

## battery_low

![The card in the state battery_low](/tibberbridge/docs/tibberbridge-battery_low.gif)

`battery_low` - The battery is below the warning threshold. `battery_critical` looks the same in the problem colour.

## radio_weak

![The card in the state radio_weak](/tibberbridge/docs/tibberbridge-radio_weak.gif)

`radio_weak` - The radio signal is below its weak threshold. `radio_critical`, `wifi_weak` and `wifi_critical` look the same on their link, critical in the problem colour.

## live_channel_down

`live_channel_down` - The meter values are switched on, but the bridge's live channel gives nothing. The pill says so in the warning colour.

## updating

![The card in the state updating](/tibberbridge/docs/tibberbridge-updating.gif)

`updating` - A firmware update is running. The ring blinks orange.
