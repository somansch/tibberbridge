---
title: "Så ser varje tillstånd ut"
description: "Kortet i varje tillstånd hos Status-sensorn."
---

Formatet Sträcka i varje tillstånd hos [Status-sensorn](../entities/), där brickan säger vad som är fel och ritningarna blinkar som Bridgen och Pulse gör.

## ok

![Kortet i tillståndet ok](/tibberbridge/docs/tibberbridge-all-ok.gif)

`ok` - Allt OK. Ringen är blå, Pulse blinkar till varje gång den skickar.

## bridge_offline

![Kortet i tillståndet bridge_offline](/tibberbridge/docs/tibberbridge-bridge_offline.gif)

`bridge_offline` - Bridgen svarar inte. Det den skulle ha berättat är okänt: internet, länkar och lampor är grå och streckade, batteriet behåller sitt senaste värde i grått.

## cloud_offline

![Kortet i tillståndet cloud_offline](/tibberbridge/docs/tibberbridge-cloud_offline.gif)

`cloud_offline` - Ingen anslutning till Tibber. Internetsymbolen blir röd, ringen blinkar rött och gult.

## pulse_disconnected

![Kortet i tillståndet pulse_disconnected](/tibberbridge/docs/tibberbridge-pulse_disconnected.gif)

`pulse_disconnected` - Bridgen hör ingenting från Pulse. Radiolänken är överkryssad, Pulse blinkar tre gånger var tionde sekund.

## no_meter_data

![Kortet i tillståndet no_meter_data](/tibberbridge/docs/tibberbridge-no_meter_data.gif)

`no_meter_data` - Pulse läser ingenting från mätaren: fyra blinkningar var tionde sekund. Justera läshuvudet över mätarens optiska port.

## battery_low

![Kortet i tillståndet battery_low](/tibberbridge/docs/tibberbridge-battery_low.gif)

`battery_low` - Batteriet ligger under varningsgränsen. `battery_critical` ser likadant ut i problemfärgen.

## radio_weak

![Kortet i tillståndet radio_weak](/tibberbridge/docs/tibberbridge-radio_weak.gif)

`radio_weak` - Radiosignalen ligger under sin gräns för svag. `radio_critical`, `wifi_weak` och `wifi_critical` ser likadana ut på sin länk, de kritiska i problemfärgen.

## live_channel_down

`live_channel_down` - Mätarvärdena är påslagna, men Bridgens livekanal ger ingenting. Brickan säger det i varningsfärgen.

## updating

![Kortet i tillståndet updating](/tibberbridge/docs/tibberbridge-updating.gif)

`updating` - En firmwareuppdatering pågår. Ringen blinkar orange.
