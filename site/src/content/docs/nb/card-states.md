---
title: "Slik ser hver tilstand ut"
description: "Kortet i hver tilstand av Status-sensoren."
---

Formatet Rute i hver tilstand av [Status-sensoren](../entities/), der pillen sier hva som er galt, og tegningene blinker slik bridgen og Pulsen gjør.

## ok

![Kortet i tilstanden ok](/tibberbridge/docs/tibberbridge-all-ok.gif)

`ok` - Alt OK. Ringen er blå, Pulsen blinker hver gang den sender.

## bridge_offline

![Kortet i tilstanden bridge_offline](/tibberbridge/docs/tibberbridge-bridge_offline.gif)

`bridge_offline` - Bridgen svarer ikke. Ingenting av det den ville fortalt, er kjent: internett, forbindelser og lys er grå og stiplet, batteriet beholder det siste tallet i grått.

## cloud_offline

![Kortet i tilstanden cloud_offline](/tibberbridge/docs/tibberbridge-cloud_offline.gif)

`cloud_offline` - Ingen tilkobling til Tibber. Internettsymbolet blir rødt, ringen blinker rødt og gult.

## pulse_disconnected

![Kortet i tilstanden pulse_disconnected](/tibberbridge/docs/tibberbridge-pulse_disconnected.gif)

`pulse_disconnected` - Bridgen hører ingenting fra Pulsen. Radioforbindelsen er krysset over, Pulsen blinker tre ganger hvert tiende sekund.

## no_meter_data

![Kortet i tilstanden no_meter_data](/tibberbridge/docs/tibberbridge-no_meter_data.gif)

`no_meter_data` - Pulsen leser ingenting fra måleren: fire blink hvert tiende sekund. Juster lesehodet over målerens optiske port.

## battery_low

![Kortet i tilstanden battery_low](/tibberbridge/docs/tibberbridge-battery_low.gif)

`battery_low` - Batteriet er under varslingsterskelen. `battery_critical` ser likt ut, i problemfargen.

## radio_weak

![Kortet i tilstanden radio_weak](/tibberbridge/docs/tibberbridge-radio_weak.gif)

`radio_weak` - Radiosignalet er under terskelen for svakt. `radio_critical`, `wifi_weak` og `wifi_critical` ser like ut på sin forbindelse, kritisk i problemfargen.

## live_channel_down

`live_channel_down` - Målerverdiene er slått på, men bridgens sanntidskanal gir ingenting. Pillen sier det i advarselsfargen.

## updating

![Kortet i tilstanden updating](/tibberbridge/docs/tibberbridge-updating.gif)

`updating` - En fastvareoppdatering pågår. Ringen blinker oransje.
