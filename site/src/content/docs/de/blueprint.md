---
title: "Blueprint: Status Alerts"
description: "Der Automations-Blueprint, der mit der Integration kommt: Meldungen, wenn sich der Status ändert, und ein Tagesbericht."
---

Ein fertiger Automations-[Blueprint](https://github.com/somansch/tibberbridge/blob/main/custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) auf Basis des Status-Sensors, ohne eine Zeile YAML zu schreiben. Seine Felder sind auf Englisch: Home Assistant übersetzt Blueprints nicht.

**Er kommt mit der Integration.** Nach einem Neustart wartet er in den Einstellungen von Home Assistant in der Liste der Blueprints, bei den Automationen, und daraus eine Automation zu erstellen ist alles, was noch zu tun bleibt. Ein Release, das den Blueprint ändert, bringt die neue Version mit, solange deine Kopie unverändert ist. Eine Kopie, die du bearbeitet hast, bleibt unangetastet; lösche sie und starte neu, um die neue zu bekommen.

[![Öffne deine Home-Assistant-Instanz und zeige den Dialog zum Importieren eines Blueprints, mit einem bestimmten Blueprint vorausgefüllt.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

Der Knopf importiert den Blueprint stattdessen direkt von GitHub. Ist die Integration installiert, brauchst du ihn nicht: Seine Kopie landet in `config/blueprints/automation/somansch/`, taucht ein zweites Mal in der Liste auf und wird von der Integration nicht aktuell gehalten.

- **Live-Meldungen (Live alerts), einmal pro Änderung.** Eine Nachricht, wenn der Status „Alles in Ordnung“ verlässt und eine Haltezeit lang so bleibt - fünf Minuten, wenn nichts anderes eingestellt ist, sodass ein kurzer WLAN-Aussetzer oder ein Neustart der Bridge nichts meldet -, und eine, wenn wieder alles in Ordnung ist, nur wenn das Problem gemeldet wurde - egal, welche Zustände er unterwegs durchlaufen hat. Nie direkt nach einem Neustart. Ein Zeitfenster hält ihn nachts still; ein Problem, das noch besteht, wenn das Fenster öffnet, wird dann gemeldet, und ebenso ein „Wieder in Ordnung“, das außerhalb davon lag.
- **„Wieder in Ordnung“ ersetzt die Meldung** auf dem Telefon und in der Benachrichtigungsglocke, statt daneben zu stehen.
- **Was gemeldet wird (What is reported):** nur Probleme, oder auch Warnungen - eine schwache Batterie, ein schwaches WLAN- oder Funksignal, ein Firmware-Update -, und jeder Zustand lässt sich einzeln weglassen. Ein schwaches Signal und ein Update bleiben weg, bis du sie hinzufügst: Ein Signal nahe an seiner Schwelle kommt und geht. Die Schwellen sind die der Integration, dieselben, nach denen sich der Status-Sensor und die Karte richten.
- **Tagesbericht (Daily report)**, aus, bis du ihn einschaltest: zu einer Uhrzeit der Status jeder Bridge und, für jeden Pulse, seine Batterie, Spannung, Temperatur und Funkverbindung - nur solange etwas nicht stimmt, das „What is reported“ durchlässt, es sei denn, du willst ihn jeden Tag.
- **Benachrichtigen, wo du willst**: Push über die Companion App, die Benachrichtigungsglocke und ein Dashboard-Helfer, Sprachausgabe (Text-to-Speech) und alles andere mit dem normalen Aktionseditor.
- **Anpassbarer Text.** `{{ status }}` ist, was der Sensor in deiner Sprache sagt; der Tagesbericht läuft selbst über `bridges` und ihre `pulses`.

![Der Blueprint Status Alerts: der Status-Sensor zur Auswahl, dann Abschnitte für Live-Meldungen, was gemeldet wird, den Tagesbericht, den Benachrichtigungstext, Push aufs Telefon, Benachrichtigungen, Sprachausgabe und eigene Aktionen](../../../assets/docs/tibberbridge-blueprint.png)
