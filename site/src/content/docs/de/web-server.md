---
title: "Webserver einschalten"
description: "Den Webserver der Tibber Bridge für die Anmeldung mit Benutzername und Passwort einschalten, und welche Firmware die Integration braucht."
---

Nur nötig, wenn du dich mit Benutzername und Passwort anmeldest. Mit einem [API-Token](../setup/#mit-einem-api-token-anmelden) muss nichts eingeschaltet werden.

Tibber liefert die Bridge mit ausgeschaltetem Webserver aus. Einmal einschalten, dann bleibt er an:

1. Versetze die Bridge in den Access-Point-Modus (ausstecken, einstecken, nach ein bis zwei Sekunden wieder ausstecken, einstecken; die LED wird grün) und verbinde dich mit dem WLAN **Tibber Bridge**. Das Passwort sind die neun Zeichen, die auf der Bridge aufgedruckt sind.
2. Öffne http://10.133.70.1/ und melde dich mit dem Benutzernamen `admin` und demselben Passwort an.
3. Setze unter **Params** den Wert `webserver_force_enable` auf true und drücke **Store params to flash**.
4. Stecke die Bridge neu ein. Sie ist wieder in deinem WLAN, und ihr Webserver antwortet unter der IP-Adresse der Bridge.

## Firmware

Die Pfade, die diese Integration liest (`/status.json`, `/nodes.json`, `/node_metrics.json` - und einmalig `/params.json`, für Name und MAC der Bridge), sind die der Bridge-Firmware von 2025 und 2026. Ältere Firmware lieferte stattdessen `/nodes/<id>/metrics`; falls deine Bridge das noch tut, aktualisiere sie zuerst über die Tibber-App.

Die [Zählerwerte](../entities/#der-zähler) kommen über den Live-Kanal der Bridge (`/ws`), und [API-Tokens](../setup/#mit-einem-api-token-anmelden) werden auf der Webseite der Bridge angelegt. Beides wurde mit der Bridge-Firmware 2064 vom Dezember 2026 gebaut und getestet.
