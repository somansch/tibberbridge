---
title: "Installasjon"
description: "Installere integrasjonen via Marketplace (HACS) eller for hånd."
---

Krever Home Assistant **2024.12** eller nyere, og en pålogging til bridgen: et [API-token](../setup/#logge-på-med-et-api-token) fra nettsiden dens, eller - for brukernavnet og passordet - at bridgens webserver er [slått på](../web-server/).

## Hva du får

Tre ting, i én nedlasting:

- Selve **integrasjonen**.
- **[Tibber Bridge-kortet](../card/)**. Det leveres av integrasjonen og gis til hvert dashbord, så det er ingen fil å kopiere til `www` og ingen ressurs å registrere.
  Etter den første installasjonen laster du dashbordsiden én gang - en side som allerede er åpen, har ingenting av kortet ennå. Fra da av når en oppdatering hver åpne side av seg selv: etter at Home Assistant har startet på nytt, sjekker kortet hvilken versjon som leveres, og tar i bruk den nye på stedet, uten ny innlasting og uten en hurtigbuffer å tømme.
- **[Blueprinten Status Alerts](../blueprint/)**, som legges i `config/blueprints/automation/tibberbridge/` ved oppstart.

## Marketplace (HACS)

Den anbefalte måten. Tibber Bridge står i standardlisten til Marketplace - butikken Home Assistant 2026.11 leveres med, HACS i tidligere versjoner - så det er ikke noe repository å legge til:

[![Åpne Marketplace-repositoryet på My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Klikk på knappen over, eller åpne Marketplace (HACS) i Home Assistant og søk etter «Tibber Bridge»
2. Klikk på knappen for nedlasting (**Download** på engelsk)

## Manuelt

Last ned `tibberbridge.zip` fra [den nyeste utgivelsen](https://github.com/somansch/tibberbridge/releases/latest) og pakk den ut i `config/custom_components/tibberbridge`:

```bash
mkdir -p custom_components/tibberbridge
cd custom_components/tibberbridge
wget https://github.com/somansch/tibberbridge/releases/latest/download/tibberbridge.zip
unzip tibberbridge.zip
rm tibberbridge.zip
```
