---
title: "Slå på webbservern"
description: "Slå på Tibber Bridgens webbserver för inloggning med användarnamn och lösenord, och vilken firmware integrationen kräver."
---

Behövs bara för att logga in med användarnamnet och lösenordet. Med en [API-token](../setup/#logga-in-med-en-api-token) behöver ingenting slås på.

Tibber levererar Bridgen med webbservern avstängd. Gör så här en gång, sedan förblir den påslagen:

1. Sätt Bridgen i åtkomstpunktsläge (dra ur den, sätt i den, dra ur den igen efter en eller två sekunder, sätt i den; LED:en blir grön) och anslut till Wi-Fi-nätverket **Tibber Bridge**. Lösenordet är de nio tecknen som är tryckta på Bridgen.
2. Öppna http://10.133.70.1/ och logga in med användarnamnet `admin` och samma lösenord.
3. Under **Params** sätter du `webserver_force_enable` till true och trycker på **Store params to flash** (sparar parametrarna i flashminnet).
4. Sätt i Bridgen igen. Den är tillbaka på ditt Wi-Fi, och dess webbserver svarar på Bridgens IP-adress.

## Firmware

Sökvägarna som integrationen läser (`/status.json`, `/nodes.json`, `/node_metrics.json` - och `/params.json` en gång, för Bridgens namn och MAC-adress) är de som finns i Bridgens firmware från 2025 och 2026. Äldre firmware levererade `/nodes/<id>/metrics` i stället; om din Bridge fortfarande gör det, uppdatera den först via Tibber-appen.

[Mätarvärdena](../entities/#mätaren) kommer över Bridgens livekanal (`/ws`), och [API-tokens](../setup/#logga-in-med-en-api-token) skapas på Bridgens webbsida. Båda har byggts och testats med Bridgens firmware 2064 från december 2026.
