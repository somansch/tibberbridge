---
title: "Entitäten"
description: "Jede Entität, die die Integration für die Bridge und für jeden Pulse anlegt, mit ihren Attributen."
---

Die Integration legt zwei Arten von Geräten an: die Bridge, und eines für jeden mit ihr gekoppelten Pulse. Ein später gekoppelter Pulse bekommt sein Gerät und seine Entitäten mit der nächsten Abfrage. Die Entitäten sind in der Sprache deines Home Assistant benannt.

Die Pulses werden mit dem Eintrag gespeichert, sodass jede Entität da ist, wenn Home Assistant startet, während die Bridge nicht antwortet: Status und Online sagen das, die anderen sind nicht verfügbar, bis sie wieder da ist.

## Die Bridge

| Entität | Was sie ist |
|---|---|
| Status | Was die Status-Pille der Karte sagt, als Entität: `ok`, solange alles in Ordnung ist, sonst das Erste, was nicht stimmt - `bridge_offline`, `auth_failed` (die Bridge antwortet und lehnt Benutzername oder Passwort ab; Home Assistant fragt erneut danach), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (ein verbundener Pulse, dessen letzter Bericht keine gültige Lesung vom Zähler gezählt hat - der Lesekopf sitzt nicht auf der optischen Schnittstelle des Zählers, oder der Pulse sucht sie noch), dann alles, was kritisch ist (`battery_critical`, `wifi_critical`, `radio_critical`), vor allem, was nur schwach ist (`battery_low`, `wifi_weak`, `radio_weak`), und zuletzt `updating`. `level` lautet `ok`, `warn` oder `bad`; `pulse`, `battery` und `signal` nennen den Pulse, seinen Ladestand und das Signal in dBm, wenn es um einen geht. `problem_since` ist der Zeitpunkt, an dem der Status `ok` verlassen hat, und `episode` listet die Zustände auf, die er seitdem durchlaufen hat - oder, zurück auf `ok`, die des letzten Problems -, jeden mit `start` und `end`; `levels` nennt, was gerade schwach (`warn`) oder kritisch (`bad`) ist, je Verbindung und je Batterie. Bleibt verfügbar, während die Bridge nicht antwortet. Siehe [Eigene Automationen](../automations/). |
| Online | An, solange die Bridge antwortet - auch wenn sie antwortet, indem sie die Zugangsdaten ablehnt, was dann Status sagt. Bleibt verfügbar, wenn sie nicht antwortet. Die Adresse, unter der sie gefragt wird, ist das Attribut `host`. |
| Cloud-Verbindung | Die MQTT-Verbindung der Bridge zu Tibber, über die die Messwerte die App und die offizielle Integration erreichen. Der `pairing_status` der Bridge ist ein Attribut. |
| Firmware | Aktuell, oder ein Update wird installiert. Die installierten ESP- und EFR-Versionen sind Attribute. |
| WLAN-Signal | In dBm; ob die Bridge im WLAN ist, die SSID, die IP und der Access Point sind Attribute. |
| Letzter Start | Wann die Bridge zuletzt gestartet ist. Aus ihrer Laufzeit berechnet und festgehalten: Er ändert sich, wenn die Bridge neu startet, nicht mit jeder Abfrage oder jedem Neustart von Home Assistant. |
| WLAN schwach unter, WLAN kritisch unter | Die beiden [Optionen](../options/) der Bridge als Konfigurations-Entitäten: dieselben Einstellungen wie im Optionsdialog, sofort übernommen. Der Status-Sensor und jede Karte richten sich nach ihnen. |

## Jeder Pulse

| Entität | Was sie ist |
|---|---|
| Batterie | Eine Schätzung: eine Gerade von 2,5 V (leer) bis 3,5 V (voll), Prozent = (Spannung - 2,5 V) / (3,5 V - 2,5 V) x 100, gerundet und zwischen 0 und 100 gehalten - 3,47 V ergeben 97 %, 2,9 V ergeben 40 %. Die Attribute `voltage`, `empty_at` und `full_at` enthalten, woraus sie berechnet wird. Keiner der beiden Zellentypen entlädt sich geradlinig: Die Lithiumzellen, die Tibber empfiehlt, beginnen bei etwa 3,6 V und bleiben eine Weile bei 100 %, halten ihre Spannung den größten Teil ihrer Lebensdauer und fallen gegen Ende ab; Alkalizellen sinken stetig. Nimm sie als grobe Anzeige und die Spannung als den Messwert. |
| Batteriespannung | Der Messwert. Der Pulse IR läuft mit zwei AA-Zellen. Tibber empfiehlt Lithiumzellen: frisch etwa 3,6 V, sie halten ihre Spannung den größten Teil ihrer Lebensdauer und fallen gegen Ende ab; die Spezifikation des Pulse CT nennt 2,5 V als unterste Spannung. Der Pulse meldet sie höchstens alle fünf Minuten, oft seltener; `reported_at` sagt, wann, und `usb_power`, ob er dabei an USB lief. |
| USB-Strom | An, solange der Pulse über USB statt aus seinen Batterien versorgt wird. |
| Temperatur | Im Inneren des Pulse. |
| Funksignal | Wie die Bridge den Pulse über die 868-MHz-Verbindung hört; die Verbindungsqualität, die Paketzustellrate, die eigenen Mittelwerte der Bridge für Signal und Qualität und wie der Pulse die Bridge hört, sind Attribute. |
| Verbunden | An, solange der Pulse innerhalb der eingestellten Zeit ein Paket geliefert hat. Die Sekunden seit seinem letzten Paket, die Zähler der Zählerlesungen, ob er gekoppelt ist, wie er den Zähler liest und wie viele Nachrichten er gesendet hat, sind Attribute. |
| Firmware | Aktuell, oder die Bridge gibt gerade ein Update an den Pulse weiter. Die installierte Version und die eigene Angabe der Bridge dazu sind Attribute. |
| Letzter Start | Wann der Pulse zuletzt gestartet ist - festgehalten wie bei der Bridge. |
| Batterie gewechselt | Der Tag, an dem die Batterien des Pulse zuletzt gewechselt wurden - nichts an der Bridge weiß das, also trägst du ihn selbst ein, und er bleibt über Neustarts erhalten. Der Batteriegraph der Karte beginnt an diesem Tag. |
| Getrennt nach, Batterie schwach unter, Batterie kritisch unter, Funksignal schwach unter, Funksignal kritisch unter | Die [Optionen](../options/) des Pulse als Konfigurations-Entitäten: dieselben Einstellungen wie im Optionsdialog, sofort übernommen. Ein Wert für die ganze Bridge: Bei mehreren Pulses zeigt und setzt die Entität jedes einzelnen denselben Wert. Die Sensoren Verbunden und Status und jede Karte richten sich nach ihnen. |

Das Gerät trägt die Firmware-Version und die EUI des Pulse.
