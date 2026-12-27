---
title: "Einrichtung"
description: "Die Bridge zu Home Assistant hinzufügen, die Anmeldung mit einem API-Token, der Tag des Batteriewechsels, und Adresse oder Anmeldung später ändern."
---

## Die Bridge hinzufügen

Öffne **Einstellungen → Geräte & Dienste**. Home Assistant findet die Bridge in deinem Netzwerk von selbst und führt sie dort bei den gefundenen Geräten auf: Füge sie hinzu und melde dich mit einem API-Token von der Webseite der Bridge an, oder mit dem Benutzernamen `admin` und dem auf der Bridge aufgedruckten Passwort. Oder wähle **Integration hinzufügen** und suche nach „Tibber Bridge“ - die Adresse einer im Netzwerk gefundenen Bridge ist vorausgefüllt und lässt sich ändern.

Setze den Haken bei **Zählerwerte lesen**, um auch die [Werte des Zählers selbst](../entities/#der-zähler) als Entitäten zu bekommen. Die Option ist standardmäßig aus und lässt sich später in den [Optionen](../options/#zähler) einschalten.

## Mit einem API-Token anmelden

Die Bridge-Firmware vom Dezember 2026 (2064) kann API-Tokens ausstellen. Lege auf der Webseite der Bridge unter **API tokens** einen mit den Berechtigungen `auth` und `stream` an und kopiere ihn - er wird nur einmal angezeigt. Im Token-Feld eingetragen, ersetzt er Benutzername und Passwort, und die Integration speichert dann kein Passwort. `auth` öffnet, was die Integration abfragt, `stream` den Live-Kanal, über den die Zählerwerte kommen. An einer Bridge, deren Webseite keine API-Tokens kennt, meldest du dich mit Benutzername und Passwort an.

## Der Tag des Batteriewechsels

Trage den Tag, an dem du die Batterien des Pulse zuletzt gewechselt hast, in seine Entität **Batterie gewechselt** ein; der Batteriegraph der Karte beginnt an diesem Tag.

## Adresse oder Anmeldung ändern

Der Menüpunkt zum Neukonfigurieren im ⋮-Menü des Integrationseintrags ändert die Adresse der Bridge und die Anmeldung: einen API-Token, oder Benutzername und Passwort. Die Felder sind mit dem ausgefüllt, was gespeichert ist - Token und Passwort verdeckt, mit einem Auge zum Anzeigen -, und die Bridge wird gefragt, bevor etwas gespeichert wird; ein Tippfehler wird also sofort abgelehnt. Eine Adresse, unter der eine andere Bridge antwortet, wird ebenfalls abgelehnt; richte diese als neuen Eintrag ein.

Eine Bridge, die vom Router eine andere Adresse bekommt, braucht nichts davon. Sie meldet sich im Netzwerk, Home Assistant findet sie unter der neuen Adresse, und der Eintrag übernimmt die Adresse und verbindet sich neu. Das gilt für einen Eintrag, der mit einer IP-Adresse eingerichtet wurde; ein Name, den du eingetippt hast - der eigene `.local`-Name der Bridge oder einer von deinem Router -, bleibt, wie er ist, denn er führt zur Bridge, wo immer sie ist.

Um die Bridge zu finden, bei der Einrichtung und nach einem Adresswechsel, braucht es die Netzwerkerkennung von Home Assistant (zeroconf, Teil der Standardkonfiguration) und die Bridge im selben Netzwerk wie Home Assistant. Ohne sie gibst du die Adresse von Hand ein.
