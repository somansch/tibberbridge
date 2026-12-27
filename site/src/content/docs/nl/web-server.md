---
title: "De webserver inschakelen"
description: "De webserver van de Tibber Bridge inschakelen voor het inloggen met gebruikersnaam en wachtwoord, en de firmware die de integratie nodig heeft."
---

Alleen nodig om in te loggen met de gebruikersnaam en het wachtwoord. Met een [API-token](../setup/#inloggen-met-een-api-token) hoeft er niets te worden ingeschakeld.

Tibber levert de bridge met de webserver uitgeschakeld. Eén keer, en hij blijft aan:

1. Zet de bridge in de access-pointmodus (stekker eruit, erin, na één of twee seconden weer eruit, erin; de led wordt groen) en maak verbinding met het wifi-netwerk **Tibber Bridge**. Het wachtwoord bestaat uit de negen tekens die op de bridge zijn gedrukt.
2. Open http://10.133.70.1/ en log in met de gebruikersnaam `admin` en datzelfde wachtwoord.
3. Zet onder **Params** `webserver_force_enable` op true en druk op **Store params to flash**.
4. Sluit de bridge opnieuw aan. Hij zit weer op je wifi, en zijn webserver reageert op het IP-adres van de bridge.

## Firmware

De paden die deze integratie uitleest (`/status.json`, `/nodes.json`, `/node_metrics.json` - en één keer `/params.json`, voor de naam en het MAC-adres van de bridge) zijn die van de bridge-firmware van 2025 en 2026. Oudere firmware serveerde in plaats daarvan `/nodes/<id>/metrics`; doet jouw bridge dat nog, werk hem dan eerst bij via de Tibber-app.

De [meterwaarden](../entities/#de-meter) komen over het livekanaal van de bridge (`/ws`), en [API-tokens](../setup/#inloggen-met-een-api-token) worden aangemaakt op de webpagina van de bridge. Beide zijn gebouwd en getest met bridge-firmware 2064 van december 2026.
