---
title: "Installatie"
description: "De integratie installeren via de Marketplace (HACS) of met de hand."
---

Vereist Home Assistant **2024.12** of nieuwer, en een manier om in te loggen op de bridge: een [API-token](../setup/#inloggen-met-een-api-token) van zijn webpagina, of - voor de gebruikersnaam en het wachtwoord - de [ingeschakelde](../web-server/) webserver van de bridge.

## Wat je krijgt

Drie dingen, in één download:

- De **integratie** zelf.
- De **[Tibber Bridge-kaart](../card/)**. Die wordt door de integratie geserveerd en aan elk dashboard doorgegeven, dus er is geen bestand om naar `www` te kopiëren en geen resource om te registreren.
  Laad na de eerste installatie de dashboardpagina één keer - een pagina die al open is, heeft nog niets van de kaart. Vanaf dan bereikt een update elke open pagina vanzelf: nadat Home Assistant is herstart, controleert de kaart welke versie wordt geserveerd en neemt hij de nieuwe ter plekke over, zonder opnieuw laden en zonder een cache te wissen.
- De **[blueprint Status Alerts](../blueprint/)**, die bij het starten in `config/blueprints/automation/tibberbridge/` wordt gezet.

## Marketplace (HACS)

De aanbevolen manier. Tibber Bridge staat in de standaardlijst van de Marketplace - de store die Home Assistant 2026.11 meelevert, HACS in eerdere versies - dus er is geen repository om toe te voegen:

[![Open de Marketplace-repository via My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Klik op de knop hierboven, of open Marketplace (HACS) in Home Assistant en zoek naar "Tibber Bridge"
2. Klik op **Download** (de knop om te downloaden)

## Handmatig

Download `tibberbridge.zip` van de [nieuwste release](https://github.com/somansch/tibberbridge/releases/latest) en pak het uit in `config/custom_components/tibberbridge`:

```bash
mkdir -p custom_components/tibberbridge
cd custom_components/tibberbridge
wget https://github.com/somansch/tibberbridge/releases/latest/download/tibberbridge.zip
unzip tibberbridge.zip
rm tibberbridge.zip
```
