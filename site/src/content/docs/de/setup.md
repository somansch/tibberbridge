---
title: "Einrichtung"
description: "Die Bridge zu Home Assistant hinzufügen, der Tag des Batteriewechsels, und Adresse oder Passwort später ändern."
---

## Die Bridge hinzufügen

Öffne **Einstellungen → Geräte & Dienste**. Home Assistant findet die Bridge in deinem Netzwerk von selbst und führt sie dort bei den gefundenen Geräten auf: Füge sie hinzu und gib den Benutzernamen `admin` und das auf der Bridge aufgedruckte Passwort ein. Oder wähle **Integration hinzufügen** und suche nach „Tibber Bridge“ - die Adresse einer im Netzwerk gefundenen Bridge ist vorausgefüllt und lässt sich ändern.

## Der Tag des Batteriewechsels

Trage den Tag, an dem du die Batterien des Pulse zuletzt gewechselt hast, in seine Entität **Batterie gewechselt** ein; der Batteriegraph der Karte beginnt an diesem Tag.

## Adresse oder Passwort ändern

Der Menüpunkt zum Neukonfigurieren im ⋮-Menü des Integrationseintrags ändert die Adresse der Bridge, den Benutzernamen und das Passwort. Die Felder sind mit dem ausgefüllt, was gespeichert ist - das Passwort verdeckt, mit einem Auge zum Anzeigen -, und die Bridge wird gefragt, bevor etwas gespeichert wird; ein Tippfehler wird also sofort abgelehnt. Eine Adresse, unter der eine andere Bridge antwortet, wird ebenfalls abgelehnt; richte diese als neuen Eintrag ein.

Eine Bridge, die vom Router eine andere Adresse bekommt, braucht nichts davon. Sie meldet sich im Netzwerk, Home Assistant findet sie unter der neuen Adresse, und der Eintrag übernimmt die Adresse und verbindet sich neu. Das gilt für einen Eintrag, der mit einer IP-Adresse eingerichtet wurde; ein Name, den du eingetippt hast - der eigene `.local`-Name der Bridge oder einer von deinem Router -, bleibt, wie er ist, denn er führt zur Bridge, wo immer sie ist.

Um die Bridge zu finden, bei der Einrichtung und nach einem Adresswechsel, braucht es die Netzwerkerkennung von Home Assistant (zeroconf, Teil der Standardkonfiguration) und die Bridge im selben Netzwerk wie Home Assistant. Ohne sie gibst du die Adresse von Hand ein.
