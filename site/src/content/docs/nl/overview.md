---
title: "Overzicht"
description: "Wat de Tibber Bridge-integratie voor Home Assistant doet, voor wie ze is, en de snelle start."
---

Een Home Assistant-integratie voor de **Tibber Bridge** zelf: of hij online is en met Tibber praat, hoe het met zijn wifi gaat, en, voor elke **Tibber Pulse** die eraan is gekoppeld, de **batterijspanning**, de temperatuur en de radioverbinding. De officiële Tibber-integratie heeft niets hiervan; die leest de meter uit via de cloud van Tibber en daar houdt het op. Op verzoek leest de integratie ook de **waarden van de meter zelf** - vermogen, meterstanden, spanning en stroom - om de paar seconden uit de bridge.

Alles komt van de bridge zelf, in je LAN. Niets verlaat het huis.

Typische redenen om ze te gebruiken:

- **Vervang de batterijen voordat de uitlezingen stoppen.** De Pulse IR werkt op twee AA-cellen, en Tibber vertelt het je pas wanneer ze leeg zijn. Hier zijn de spanning en een geschatte lading sensoren, met een eigen waarschuwingsdrempel en kritieke drempel, en de kaart tekent het verloop van de batterij sinds je ze voor het laatst hebt vervangen.
- **Meteen weten wanneer er iets uitvalt.** De bridge reageert niet, geen verbinding met Tibber, een Pulse die de bridge niet meer hoort, een Pulse die niets van de meter leest - één [Status-sensor](entities/) zegt wat er mis is, en de meegeleverde [blueprint](blueprint/) maakt er een pushmelding, een gesproken aankondiging of wat je verder al gebruikt van. Geen YAML.
- **Zie hoe het met de verbindingen gaat.** De wifi van de bridge en de 868 MHz-radioverbinding van de Pulse in dBm, elk met drempels die de kaart kleuren en de Status-sensor voeden.
- **Lees de meter uit zonder de cloud.** Eenmaal ingeschakeld in de [opties](options/#meter) worden het vermogen, de meterstanden, de spanningen en de stromen van de meter entiteiten, door de bridge om de paar seconden verzonden.
- **Zet het op een dashboard.** De [kaart](card/) hoort bij de integratie: de weg die de gegevens afleggen van het internet via de bridge naar de Pulse, beide apparaten getekend met hun lampjes knipperend zoals de echte dat doen.

## Snelle start

1. **Maak een API-token aan** op de webpagina van de bridge (bridge-firmware 2064 van december 2026 en later) - zie [Instellen](setup/#inloggen-met-een-api-token). Wil je liever inloggen met de gebruikersnaam en het wachtwoord, [zet dan de webserver van de bridge aan](web-server/) - één keer, hij blijft aan.
2. **Installeer** via [Marketplace (HACS)](installation/#marketplace-hacs) of [handmatig](installation/#handmatig).
3. Ga naar **Instellingen → Apparaten en diensten**. Home Assistant vindt de bridge vanzelf in je netwerk en toont hem onder **Discovered** (de ontdekte apparaten): **Add** (toevoegen), daarna inloggen met een API-token van de webpagina van de bridge, of met de gebruikersnaam `admin` en het wachtwoord dat op de bridge is gedrukt. Of **Integratie toevoegen** en zoek naar "Tibber Bridge" - het adres van een bridge die in het netwerk is gevonden, is al ingevuld en kan worden gewijzigd.
4. Zet het op een dashboard: **Kaart toevoegen → Tibber Bridge** geeft je de [kaart die bij de integratie hoort](card/).
5. Wil je liever een seintje krijgen dan zelf te gaan kijken? Maak een automatisering van de [blueprint Status Alerts](blueprint/), die samen met de integratie wordt geïnstalleerd.
6. Stel de dag waarop je de batterijen van de Pulse voor het laatst hebt vervangen in bij zijn entiteit **Batterij vervangen**; de batterijgrafiek van de kaart begint op die dag.

Dat is alles wat er in te stellen valt. De andere pagina's gaan dieper in op de afzonderlijke onderdelen.
