---
title: "Overzicht"
description: "Wat de Tibber Bridge-integratie voor Home Assistant doet, voor wie ze is, en de snelle start."
---

Een Home Assistant-integratie voor de **Tibber Bridge** zelf: of hij online is en met Tibber praat, hoe het met zijn wifi gaat, en, voor elke **Tibber Pulse** die eraan is gekoppeld, de **batterijspanning**, de temperatuur en de radioverbinding. De officiële Tibber-integratie heeft niets hiervan; die leest de meter uit via de cloud van Tibber en daar houdt het op.

Alles komt van de eigen webserver van de bridge in je LAN. Niets verlaat het huis.

Typische redenen om hem te gebruiken:

- **Vervang de batterijen voordat de uitlezingen stoppen.** De Pulse IR werkt op twee AA-cellen, en Tibber vertelt het je pas wanneer ze leeg zijn. Hier zijn de spanning en een geschatte lading sensoren, met een eigen waarschuwingsdrempel en kritieke drempel, en de kaart tekent het verloop van de batterij sinds je ze voor het laatst hebt vervangen.
- **Meteen weten wanneer er iets uitvalt.** De bridge reageert niet, geen verbinding met Tibber, een Pulse die de bridge niet meer hoort, een Pulse die niets van de meter leest - één [Status-sensor](entities/) zegt wat er mis is, en de meegeleverde [blueprint](blueprint/) maakt er een pushmelding, een gesproken aankondiging of wat je verder al gebruikt van. Geen YAML.
- **Zie hoe het met de verbindingen gaat.** De wifi van de bridge en de 868 MHz-radioverbinding van de Pulse in dBm, elk met drempels die de kaart kleuren en de Status-sensor voeden.
- **Zet het op een dashboard.** De [kaart](card/) hoort bij de integratie: de weg die de gegevens afleggen van het internet via de bridge naar de Pulse, beide apparaten getekend met hun lampjes knipperend zoals de echte dat doen.

## Snelle start

1. **Zet de webserver van de bridge aan** - één keer, hij blijft aan. Zie [De webserver inschakelen](web-server/).
2. **Installeer** via [Marketplace (HACS)](installation/#marketplace-hacs) of [handmatig](installation/#handmatig), en herstart daarna Home Assistant.
3. Ga naar **Instellingen → Apparaten en diensten**. Home Assistant vindt de bridge vanzelf in je netwerk en toont hem onder **Discovered** (de ontdekte apparaten): **Add** (toevoegen), daarna de gebruikersnaam `admin` en het wachtwoord dat op de bridge is gedrukt. Of **Integratie toevoegen** en zoek naar "Tibber Bridge" - het adres van een bridge die in het netwerk is gevonden, is al ingevuld en kan worden gewijzigd.
4. Zet het op een dashboard: **Kaart toevoegen → Tibber Bridge** geeft je de [kaart die bij de integratie hoort](card/).
5. Wil je liever een seintje krijgen dan zelf te gaan kijken? Maak een automatisering van de [blueprint Status Alerts](blueprint/), die samen met de integratie wordt geïnstalleerd.
6. Stel de dag waarop je de batterijen van de Pulse voor het laatst hebt vervangen in bij zijn entiteit **Batterij vervangen**; de batterijgrafiek van de kaart begint op die dag.

Dat is de hele installatie. De andere pagina's gaan dieper in op de afzonderlijke onderdelen.
