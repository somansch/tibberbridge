---
title: "Wie jeder Zustand aussieht"
description: "Die Karte in jedem Zustand des Status-Sensors."
---

Das Format Strecke in jedem Zustand des [Status-Sensors](../entities/); die Pille sagt, was nicht stimmt, und die Bilder blinken wie die Bridge und der Pulse.

## ok

![Die Karte im Zustand ok](/tibberbridge/docs/tibberbridge-all-ok.gif)

`ok` - Alles OK. Der Ring ist blau, der Pulse blitzt jedes Mal auf, wenn er sendet.

## bridge_offline

![Die Karte im Zustand bridge_offline](/tibberbridge/docs/tibberbridge-bridge_offline.gif)

`bridge_offline` - Die Bridge antwortet nicht. Was sie melden würde, ist unbekannt: Internet, Verbindungen und Lichter sind grau und gestrichelt, die Batterie behält ihren letzten Wert in Grau.

## cloud_offline

![Die Karte im Zustand cloud_offline](/tibberbridge/docs/tibberbridge-cloud_offline.gif)

`cloud_offline` - Keine Verbindung zu Tibber. Das Internet-Symbol wird rot, der Ring blinkt rot und gelb.

## pulse_disconnected

![Die Karte im Zustand pulse_disconnected](/tibberbridge/docs/tibberbridge-pulse_disconnected.gif)

`pulse_disconnected` - Die Bridge hört nichts vom Pulse. Die Funkverbindung ist durchgestrichen, der Pulse blinkt dreimal alle zehn Sekunden.

## no_meter_data

![Die Karte im Zustand no_meter_data](/tibberbridge/docs/tibberbridge-no_meter_data.gif)

`no_meter_data` - Der Pulse liest nichts vom Zähler: viermal Blinken alle zehn Sekunden. Richte den Lesekopf über der optischen Schnittstelle des Zählers neu aus.

## battery_low

![Die Karte im Zustand battery_low](/tibberbridge/docs/tibberbridge-battery_low.gif)

`battery_low` - Die Batterie liegt unter der Warnschwelle. `battery_critical` sieht genauso aus, in der Problemfarbe.

## radio_weak

![Die Karte im Zustand radio_weak](/tibberbridge/docs/tibberbridge-radio_weak.gif)

`radio_weak` - Das Funksignal liegt unter seiner Schwelle für schwach. `radio_critical`, `wifi_weak` und `wifi_critical` sehen an ihrer Verbindung genauso aus, kritisch in der Problemfarbe.

## live_channel_down

`live_channel_down` - Die Zählerwerte sind eingeschaltet, aber der Live-Kanal der Bridge liefert nichts. Die Pille sagt das in der Warnfarbe.

## updating

![Die Karte im Zustand updating](/tibberbridge/docs/tibberbridge-updating.gif)

`updating` - Ein Firmware-Update läuft. Der Ring blinkt orange.
