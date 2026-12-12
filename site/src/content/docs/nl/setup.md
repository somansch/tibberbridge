---
title: "Instellen"
description: "De bridge aan Home Assistant toevoegen, de dag waarop de batterijen zijn vervangen, en het adres of het wachtwoord later wijzigen."
---

## De bridge toevoegen

Ga naar **Instellingen → Apparaten en diensten**. Home Assistant vindt de bridge vanzelf in je netwerk en toont hem onder **Discovered** (de ontdekte apparaten): **Add** (toevoegen), daarna de gebruikersnaam `admin` en het wachtwoord dat op de bridge is gedrukt. Of **Integratie toevoegen** en zoek naar "Tibber Bridge" - het adres van een bridge die in het netwerk is gevonden, is al ingevuld en kan worden gewijzigd.

## De dag waarop de batterijen zijn vervangen

Stel de dag waarop je de batterijen van de Pulse voor het laatst hebt vervangen in bij zijn entiteit **Batterij vervangen**; de batterijgrafiek van de kaart begint op die dag.

## Het adres of het wachtwoord wijzigen

**Reconfigure** (opnieuw configureren) in het menu ⋮ van het item van de integratie wijzigt het adres van de bridge, de gebruikersnaam en het wachtwoord. De velden zijn al ingevuld met wat is opgeslagen - het wachtwoord verborgen, met een oog om het te tonen - en de bridge wordt opgevraagd voordat er iets wordt opgeslagen, zodat een typefout meteen wordt geweigerd. Een adres waarop een andere bridge reageert, wordt ook geweigerd; stel die in als nieuw item.

Een bridge die van de router een ander adres krijgt, heeft niets hiervan nodig. Hij meldt zichzelf in het netwerk, Home Assistant vindt hem op het nieuwe adres, en het item neemt het adres over en maakt opnieuw verbinding. Dat geldt voor een item dat met een IP-adres is ingesteld; een naam die je zelf hebt ingetypt - de eigen `.local`-naam van de bridge, of een naam van je router - blijft zoals hij is, omdat die naar de bridge leidt waar die ook is.

Het vinden van de bridge, bij het instellen en na een verhuizing, vereist de netwerkdetectie van Home Assistant (zeroconf, onderdeel van de standaardconfiguratie) en dat de bridge in hetzelfde netwerk zit als Home Assistant. Zonder die detectie vul je het adres met de hand in.
