---
title: "Installation"
description: "Installera integrationen via Marketplace (HACS) eller för hand."
---

Kräver Home Assistant **2024.12** eller senare, och en inloggning till Bridgen: en [API-token](../setup/#logga-in-med-en-api-token) från dess webbsida, eller - för användarnamnet och lösenordet - att Bridgens webbserver är [påslagen](../web-server/).

## Vad du får

Tre saker, i en enda nedladdning:

- Själva **integrationen**.
- **[Tibber Bridge-kortet](../card/)**. Det levereras av integrationen och lämnas över till varje dashboard, så det finns ingen fil att kopiera till `www` och ingen resurs att registrera.
  Efter den första installationen laddar du dashboardsidan en gång - en sida som redan är öppen har ännu inget av kortet. Därefter når en uppdatering varje öppen sida av sig själv: när Home Assistant har startat om kontrollerar kortet vilken version som levereras och tar över den nya på plats, utan omladdning och utan någon cache att rensa.
- **[Blueprinten Status Alerts](../blueprint/)**, som läggs i `config/blueprints/automation/tibberbridge/` vid start.

## Marketplace (HACS)

Det rekommenderade sättet. Tibber Bridge finns i standardlistan i Marketplace - butiken som Home Assistant 2026.11 levereras med, HACS i tidigare versioner - så det finns inget repository att lägga till:

[![Öppna Marketplace-repositoryt i My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=tibberbridge&category=Integration)

1. Klicka på knappen ovan, eller öppna Marketplace (HACS) i Home Assistant och sök efter ”Tibber Bridge”
2. Klicka på knappen för att ladda ner (**Download** på engelska)

## Manuellt

Ladda ner `tibberbridge.zip` från den [senaste versionen](https://github.com/somansch/tibberbridge/releases/latest) och packa upp den i `config/custom_components/tibberbridge`:

```bash
mkdir -p custom_components/tibberbridge
cd custom_components/tibberbridge
wget https://github.com/somansch/tibberbridge/releases/latest/download/tibberbridge.zip
unzip tibberbridge.zip
rm tibberbridge.zip
```
