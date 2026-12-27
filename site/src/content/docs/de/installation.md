---
title: "Installation"
description: "Die Integration über den Marketplace (HACS) oder von Hand installieren."
---

Braucht Home Assistant **2024.12** oder neuer und eine Anmeldung an der Bridge: einen [API-Token](../setup/#mit-einem-api-token-anmelden) von ihrer Webseite oder - für Benutzername und Passwort - den [eingeschalteten](../web-server/) Webserver der Bridge.

## Was du bekommst

Drei Dinge in einem Download:

- Die **Integration** selbst.
- Die **[Tibber-Bridge-Karte](../card/)**. Die Integration liefert sie aus und gibt sie an jedes Dashboard weiter, es gibt also keine Datei nach `www` zu kopieren und keine Ressource einzutragen.
  Lade die Dashboard-Seite nach der ersten Installation einmal neu - eine Seite, die schon offen ist, hat von der Karte noch nichts. Von da an erreicht ein Update jede offene Seite von selbst: Nach einem Neustart von Home Assistant prüft die Karte, welche Version ausgeliefert wird, und übernimmt die neue an Ort und Stelle, ohne Neuladen und ohne den Cache zu leeren.
- Den **[Blueprint Status Alerts](../blueprint/)**, der beim Start nach `config/blueprints/automation/tibberbridge/` gelegt wird.

## Marketplace (HACS)

Der empfohlene Weg. Tibber Bridge steht in der Standardliste des Marketplace - des Stores, den Home Assistant 2026.11 mitbringt, HACS in früheren Versionen -, es ist also kein Repository hinzuzufügen:

[![Marketplace-Repository in My Home Assistant öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Klicke auf den Knopf oben, oder öffne den Marketplace (HACS) in Home Assistant und suche nach „Tibber Bridge“
2. Lade die Integration dort herunter

## Manuell

Lade `tibberbridge.zip` aus dem [neuesten Release](https://github.com/somansch/tibberbridge/releases/latest) herunter und entpacke es nach `config/custom_components/tibberbridge`:

```bash
mkdir -p custom_components/tibberbridge
cd custom_components/tibberbridge
wget https://github.com/somansch/tibberbridge/releases/latest/download/tibberbridge.zip
unzip tibberbridge.zip
rm tibberbridge.zip
```
