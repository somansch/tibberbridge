---
title: "Die Dashboard-Karte"
description: "Die Karte, die mit der Integration kommt: ihre drei Formate und was sie zeichnet."
---

![Die Tibber-Bridge-Karte in ihren drei Formaten und mit ihren optionalen Blöcken: die Strecke vom Internet über die Bridge zum Pulse, die beiden Geräte nebeneinander, das einzeilige Format Minimal, dazu die Statuskacheln, der Verlauf der Batterie und die Details](/tibberbridge/docs/tibberbridge-overview.gif)

Die Integration liefert ihre eigene Dashboard-Karte aus: nichts herunterzuladen, keine Ressource einzutragen. **Karte hinzufügen → Tibber Bridge**, dann die Bridge auswählen.

Jeder Wert auf der Karte wird aus den [Entitäten](../entities/) gelesen, die Karte zeigt also immer, was die Entitäten zeigen, auch einen Zustand, der in den Entwicklerwerkzeugen von Home Assistant von Hand gesetzt wurde. Eine deaktivierte Entität fällt auf den Wert zurück, den die Integration abgefragt hat.

## Formate

Drei Formate, gewählt unter **Einstellungen → Allgemein → Format**:

| Format | Was es zeigt |
|---|---|
| Strecke (Vorgabe) | Der Weg der Daten, von links nach rechts: das Internet-Symbol von Home Assistant (grün, solange die Bridge den Tibber-Server erreicht), das WLAN mit den Signalbalken von Home Assistant und seinem Wert in dBm, die Bridge, die 868-MHz-Funkverbindung mit eigenen Balken, und jeder Pulse IR - und darunter, was das Licht jedes Geräts bedeutet. |
| Gerät | Die Bridge und jeder Pulse IR nebeneinander, größer gezeichnet, jeweils mit dem, was sein Licht bedeutet, darunter. |
| Minimal | Eine Zeile: das Tibber-Symbol, der Name und die Zustände der Strecke als farbige Symbole - Internet, WLAN-Balken, Bridge, Funkbalken, Pulse - mit der Batterie am Ende. Jedes Symbol nennt seinen Zustand, wenn du mit der Maus darüberfährst; der Tooltip der Zeile sagt, was nicht stimmt. |

In Strecke und Minimal hat jeder der fünf Teile der Strecke - Internet, WLAN, Bridge, Funkverbindung, Pulse - einen eigenen Schalter unter **Inhalt**; eine Verbindung, deren Symbol aus ist, bleibt als bloße Linie. **Zusatzinfos anzeigen** nimmt die Wörter und Zahlen neben den Symbolen weg - Internet, die Signale in dBm, die Prozentzahl der Batterie. Minimal beginnt ohne den Titel. Strecke und Gerät nehmen weitere Blöcke auf: was die Lichter bedeuten (an), die Statuskacheln, die Batterie mit ihrem Verlauf und die Details (aus).

## Was sie zeigt

**Die Balken** richten sich nach den WLAN- und Funk-Schwellen in den [Optionen](../options/) der Integration: drei feste Stufen zu 10 dB oberhalb der Schwelle für schwach, dann die Warnbalken in der Warnfarbe unter der Schwelle für schwach und in der Problemfarbe unter der kritischen; eine Verbindung ohne Signal wird gestrichelt gezeichnet.

**Die Bridge** wird gezeichnet, wie sie aussieht, ihr LED-Ring in der Farbe und dem Takt, den die Bridge gerade zeigt, wie die Tibber-Anleitung sie erklärt: blau im Normalbetrieb, orange blinkend während eines Firmware-Updates, weiß, während sie startet, rot und gelb blinkend, wenn der Tibber-Server nicht erreichbar ist. Der Zustand wird aus dem eigenen Status der Bridge abgelesen. Die grünen Signale der Anleitung gehören zum Koppeln, während die Bridge nicht im Netzwerk ist, und ohne WLAN antwortet sie gar nicht; beides erscheint als nicht erreichbar, mit unbekanntem Ring.

**Der Pulse IR** wird genauso gezeichnet, mit seinem Batteriesymbol und der Prozentzahl auf dem Gehäuse, und seiner einen weißen LED im Blinkmuster, das die Anleitung nennt: kurzes Blinken, während er Daten sendet, so oft wie in seinem letzten Bericht; Dauerlicht, wenn er noch nicht gekoppelt ist; dreimal Blinken alle zehn Sekunden, wenn die Bridge nichts von ihm hört; viermal alle zehn Sekunden, wenn er keine Daten vom Zähler bekommt; zweimal pro Sekunde, während er den Zähler sucht; kein Licht bei leerer Batterie. Ein Pulse anderer Bauart wird nicht gezeichnet.

**Die Batterie** wird mit einem Symbol je Bereich am Pulse und in der Minimalzeile gezeigt - in Stufen zu zehn Prozent oberhalb der Warnschwelle, dann schwach und kritisch, jedes nach deiner Wahl unter **Layout → Symbole** - und mit dem Stecker bei USB-Strom. Das Symbol und die Prozentzahl werden unter der Warnschwelle gelb (40 %, 2,9 V) und unter der kritischen rot (20 %, 2,7 V), beides [Optionen](../options/) der Integration, sodass sich der Status-Sensor und jede Karte nach denselben Werten richten.

**Der Batterieblock** zeigt die Prozentzahl, die Spannung und den Verlauf der Batterie als Graph auf einer festen Skala von 0 bis 100 %, vom Tag in **Batterie gewechselt** des Pulse bis jetzt - ohne dieses Datum die letzten 30 Tage. Seine Linie läuft über der Warnschwelle in der Farbe für „Alles in Ordnung“ und geht über die Warnfarbe in die Problemfarbe unter der kritischen Schwelle über; ein Punkt in der Farbe des aktuellen Stands schließt sie ab. Die Werte sind die Stundenmittel, die Home Assistant in seiner Langzeitstatistik hält, und über mehr als 45 Tage die Tagesmittel, sodass der Graph weiter zurückreicht als der Verlauf des Recorders.
