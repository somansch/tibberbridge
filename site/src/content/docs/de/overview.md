---
title: "Überblick"
description: "Was die Tibber-Bridge-Integration für Home Assistant tut, für wen sie gedacht ist, und der Schnellstart."
---

Eine Home-Assistant-Integration für die **Tibber Bridge** selbst: ob sie online ist und Tibber erreicht, wie es um ihr WLAN steht und, für jeden mit ihr gekoppelten **Tibber Pulse**, die **Batteriespannung**, die Temperatur und die Funkverbindung. Die offizielle Tibber-Integration hat nichts davon; sie liest den Zähler über Tibbers Cloud, und dabei bleibt es.

Alles kommt vom eigenen Webserver der Bridge in deinem Netz. Nichts verlässt das Haus.

Typische Gründe, sie zu nutzen:

- **Die Batterien wechseln, bevor die Messwerte ausbleiben.** Der Pulse IR läuft mit zwei AA-Zellen, und Tibber meldet sich erst, wenn sie leer sind. Hier sind die Spannung und ein geschätzter Ladestand Sensoren, mit einer eigenen Warn- und einer kritischen Schwelle, und die Karte zeichnet den Verlauf der Batterie seit dem letzten Wechsel.
- **Sofort erfahren, wenn etwas ausfällt.** Die Bridge antwortet nicht, keine Verbindung zu Tibber, ein Pulse, den die Bridge nicht mehr hört, ein Pulse, der nichts vom Zähler liest - ein [Status-Sensor](entities/) sagt, was nicht stimmt, und der mitgelieferte [Blueprint](blueprint/) macht daraus eine Push-Nachricht, eine Sprachansage oder was du ohnehin nutzt. Ohne YAML.
- **Sehen, wie gut die Verbindungen sind.** Das WLAN der Bridge und die 868-MHz-Funkverbindung des Pulse in dBm, jeweils mit Schwellen, die die Karte einfärben und in den Status-Sensor eingehen.
- **Aufs Dashboard damit.** Die [Karte](card/) kommt mit der Integration: der Weg der Daten vom Internet über die Bridge zum Pulse, beide Geräte gezeichnet, ihre Lichter blinken wie die echten.

## Schnellstart

1. **Den Webserver der Bridge einschalten** - einmalig, er bleibt an. Siehe [Webserver einschalten](web-server/).
2. **Installieren** über den [Marketplace (HACS)](installation/#marketplace-hacs) oder [von Hand](installation/#manuell), danach Home Assistant neu starten.
3. Öffne **Einstellungen → Geräte & Dienste**. Home Assistant findet die Bridge in deinem Netzwerk von selbst und führt sie dort bei den gefundenen Geräten auf: Füge sie hinzu und gib den Benutzernamen `admin` und das auf der Bridge aufgedruckte Passwort ein. Oder wähle **Integration hinzufügen** und suche nach „Tibber Bridge“ - die Adresse einer im Netzwerk gefundenen Bridge ist vorausgefüllt und lässt sich ändern.
4. Aufs Dashboard legen: **Karte hinzufügen → Tibber Bridge** gibt dir die [Karte, die mit der Integration kommt](card/).
5. Lieber benachrichtigt werden als nachsehen? Erstelle eine Automation aus dem [Blueprint Status Alerts](blueprint/), der zusammen mit der Integration installiert wird.
6. Trage den Tag, an dem du die Batterien des Pulse zuletzt gewechselt hast, in seine Entität **Batterie gewechselt** ein; der Batteriegraph der Karte beginnt an diesem Tag.

Das ist die ganze Einrichtung. Die anderen Seiten gehen auf die einzelnen Teile genauer ein.
