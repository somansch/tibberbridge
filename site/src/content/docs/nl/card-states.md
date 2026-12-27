---
title: "Hoe elke toestand eruitziet"
description: "De kaart in elke toestand van de Status-sensor."
---

De weergave Route in elke toestand van de [Status-sensor](../entities/), met het label dat zegt wat er mis is en de tekeningen die knipperen zoals de bridge en de Pulse dat doen.

## ok

![De kaart in de toestand ok](/tibberbridge/docs/tibberbridge-all-ok.gif)

`ok` - Alles OK. De ring is blauw, de Pulse licht op telkens wanneer hij verzendt.

## bridge_offline

![De kaart in de toestand bridge_offline](/tibberbridge/docs/tibberbridge-bridge_offline.gif)

`bridge_offline` - De bridge reageert niet. Niets van wat hij zou melden is bekend: internet, verbindingen en lampjes zijn grijs en gestreept, de batterij houdt haar laatste waarde in het grijs.

## cloud_offline

![De kaart in de toestand cloud_offline](/tibberbridge/docs/tibberbridge-cloud_offline.gif)

`cloud_offline` - Geen verbinding met Tibber. Het internetpictogram wordt rood, de ring knippert rood en geel.

## pulse_disconnected

![De kaart in de toestand pulse_disconnected](/tibberbridge/docs/tibberbridge-pulse_disconnected.gif)

`pulse_disconnected` - De bridge hoort niets van de Pulse. De radioverbinding is doorgestreept, de Pulse knippert drie keer per tien seconden.

## no_meter_data

![De kaart in de toestand no_meter_data](/tibberbridge/docs/tibberbridge-no_meter_data.gif)

`no_meter_data` - De Pulse leest niets van de meter: vier knippers per tien seconden. Richt de leeskop opnieuw uit op de optische poort van de meter.

## battery_low

![De kaart in de toestand battery_low](/tibberbridge/docs/tibberbridge-battery_low.gif)

`battery_low` - De batterij zit onder de waarschuwingsdrempel. `battery_critical` ziet er hetzelfde uit, in de probleemkleur.

## radio_weak

![De kaart in de toestand radio_weak](/tibberbridge/docs/tibberbridge-radio_weak.gif)

`radio_weak` - Het radiosignaal zit onder zijn drempel voor zwak. `radio_critical`, `wifi_weak` en `wifi_critical` zien er op hun verbinding hetzelfde uit, kritiek in de probleemkleur.

## live_channel_down

`live_channel_down` - De meterwaarden zijn ingeschakeld, maar het livekanaal van de bridge levert niets. Het label zegt dat in de waarschuwingskleur.

## updating

![De kaart in de toestand updating](/tibberbridge/docs/tibberbridge-updating.gif)

`updating` - Er loopt een firmware-update. De ring knippert oranje.
