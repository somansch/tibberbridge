---
title: "Optionen"
description: "Das Abfrageintervall, die Schwellen für die Batterie, das WLAN und die Funkverbindung, der Batterietyp und die Zählerwerte."
---

Die Optionen öffnest du am Eintrag der Integration über den Knopf zum Konfigurieren. Sie stehen in drei Abschnitten, alle eingeklappt, bis du sie öffnest.

## Bridge

| Option | Vorgabe | Was sie tut |
|---|---|---|
| Abfrageintervall | 60 s | Wie oft die Bridge gefragt wird: zwei kleine Anfragen pro Abfrage, und eine weitere für jeden Pulse. Ein neues Intervall gilt sofort. |
| WLAN schwach unter | -70 dBm | Darunter meldet der Status-Sensor `wifi_weak`, und die Karte zeigt das WLAN der Bridge in der Warnfarbe. |
| WLAN kritisch unter | -80 dBm | Darunter meldet der Status-Sensor `wifi_critical`, und die Karte zeigt das WLAN der Bridge in der Problemfarbe. |

## Pulse

| Option | Vorgabe | Was sie tut |
|---|---|---|
| Gilt als getrennt nach | 120 s | Ein Pulse, der so lange kein Paket geliefert hat, wird als getrennt angezeigt. Die [Entitäten des Zählers](../entities/#der-zähler) werden nach derselben Zeit ohne Messwert nicht verfügbar. |
| Batterietyp | Nicht festgelegt | Die Art der Zellen im Pulse: Lithium, Alkaline oder NiMH-Akku. Ist kein Typ festgelegt, ist der Ladestand eine Gerade von 2,5 V bis 3,5 V; ist ein Typ gewählt, folgt er der Kurve dieses Typs - siehe den [Sensor Batterie](../entities/). Eine Einstellung für alle Pulses der Bridge. |
| Batterie schwach unter | 40 % | Der Status-Sensor meldet `battery_low`, solange ein Pulse im Batteriebetrieb darunter liegt. Ist kein Batterietyp festgelegt, sind 40 % 2,9 V auf der Geraden, über die der [Sensor Batterie](../entities/) berechnet wird. |
| Batterie kritisch unter | 20 % | Der Status-Sensor meldet `battery_critical`, solange ein Pulse im Batteriebetrieb darunter liegt. Ist kein Batterietyp festgelegt, sind 20 % 2,7 V; je 10 % sind 0,1 V. |
| Funksignal schwach unter | -85 dBm | Darunter meldet der Status-Sensor `radio_weak`, und die Karte zeigt die Funkverbindung eines Pulse in der Warnfarbe. Die 868-MHz-Verbindung reicht beim selben Wert viel weiter als WLAN. |
| Funksignal kritisch unter | -90 dBm | Darunter meldet der Status-Sensor `radio_critical`, und die Karte zeigt die Funkverbindung eines Pulse in der Problemfarbe. |

## Zähler

| Option | Vorgabe | Was sie tut |
|---|---|---|
| Zählerwerte lesen | aus | Öffnet den Live-Kanal der Bridge und legt an jedem Pulse die [Entitäten des Zählers](../entities/#der-zähler) an. Wieder ausschalten löscht diese Entitäten, mit ihrer Historie und ihrer Langzeitstatistik - der Dialog fragt vorher und verlangt einen Haken; schließt du ihn stattdessen, bleibt alles erhalten. |
| Zählerwerte höchstens schreiben alle | 10 s | Der Zähler sendet alle paar Sekunden einen Messwert. Jede Entität schreibt höchstens so oft einen neuen Wert, was die Datenbank klein hält; 0 schreibt jeden Messwert. |

Die Schwellen und die Zeit, nach der ein Pulse als getrennt gilt, sind auch Zahlen-Entitäten, an dem Gerät, um das es geht - die WLAN-Schwellen an der Bridge, die übrigen an jedem Pulse: Eine Automation oder ein Dashboard kann sie ändern, und so oder so wird dieselbe Option gesetzt und sofort übernommen, ohne den Eintrag neu zu laden. Ob ein Pulse verbunden ist, sagt überall der Sensor Verbunden, auch auf der Karte.

## Zwei Regeln für die Schwellen

- **Schwach über kritisch.** Eine Schwelle für schwach muss über der für kritisch liegen - der Dialog und die Zahlen-Entitäten lehnen die umgekehrte Reihenfolge ab, in der der Zustand schwach nie eintreten könnte.
- **Kein Hin und Her an der Schwelle.** Eine Batterie, das WLAN oder eine Funkverbindung, die unter eine Schwelle gefallen ist, gilt erst dann wieder als darüber, wenn sie ein Stück höher liegt: 3 dB bei einem Signal, 2 % bei einer Batterie. Ein Signal genau an der Schwelle würde den Status sonst mit jeder Abfrage ändern. Die Karte färbt nach derselben Regel.
