---
title: "Instellen"
description: "De bridge aan Home Assistant toevoegen, inloggen met een API-token, de dag waarop de batterijen zijn vervangen, en het adres of het inloggen later wijzigen."
---

## De bridge toevoegen

Ga naar **Instellingen → Apparaten en diensten**. Home Assistant vindt de bridge vanzelf in je netwerk en toont hem onder **Discovered** (de ontdekte apparaten): **Add** (toevoegen), daarna inloggen met een API-token van de webpagina van de bridge, of met de gebruikersnaam `admin` en het wachtwoord dat op de bridge is gedrukt. Of **Integratie toevoegen** en zoek naar "Tibber Bridge" - het adres van een bridge die in het netwerk is gevonden, is al ingevuld en kan worden gewijzigd.

Vink **Meterwaarden lezen** aan om ook de [waarden van de meter zelf](../entities/#de-meter) als entiteiten te krijgen. Het staat standaard uit en kan later in de [opties](../options/#meter) worden ingeschakeld.

## Inloggen met een API-token

De bridge-firmware van december 2026 (2064) kan API-tokens uitgeven. Maak op de webpagina van de bridge, onder **API tokens**, een token aan met de rechten `auth` en `stream` en kopieer het - het wordt maar één keer getoond. Ingevuld in het tokenveld vervangt het de gebruikersnaam en het wachtwoord, en de integratie slaat dan geen wachtwoord op. `auth` opent wat de integratie opvraagt, `stream` het livekanaal waarover de meterwaarden komen. Bij een bridge waarvan de webpagina geen API-tokens heeft, log je in met de gebruikersnaam en het wachtwoord.

## De dag waarop de batterijen zijn vervangen

Stel de dag waarop je de batterijen van de Pulse voor het laatst hebt vervangen in bij zijn entiteit **Batterij vervangen**; de batterijgrafiek van de kaart begint op die dag.

## Het adres of het inloggen wijzigen

**Reconfigure** (opnieuw configureren) in het menu ⋮ van het item van de integratie wijzigt het adres van de bridge en het inloggen: een API-token, of de gebruikersnaam en het wachtwoord. De velden zijn al ingevuld met wat is opgeslagen - token en wachtwoord verborgen, met een oog om ze te tonen - en de bridge wordt bevraagd voordat er iets wordt opgeslagen, zodat een typefout meteen wordt geweigerd. Een adres waarop een andere bridge reageert, wordt ook geweigerd; stel die in als nieuw item.

Een bridge die van de router een ander adres krijgt, heeft niets hiervan nodig. Hij meldt zichzelf in het netwerk, Home Assistant vindt hem op het nieuwe adres, en het item neemt het adres over en maakt opnieuw verbinding. Dat geldt voor een item dat met een IP-adres is ingesteld; een naam die je zelf hebt ingetypt - de eigen `.local`-naam van de bridge, of een naam van je router - blijft zoals hij is, omdat die naar de bridge leidt waar die ook is.

Het vinden van de bridge, bij het instellen en na een verhuizing, vereist de netwerkdetectie van Home Assistant (zeroconf, onderdeel van de standaardconfiguratie) en dat de bridge in hetzelfde netwerk zit als Home Assistant. Zonder die detectie vul je het adres met de hand in.
