---
title: "De visuele editor"
description: "Elke instelling van de visuele editor van de kaart."
---

De editor is dezelfde als die van de kaarten van [Annuals](https://github.com/somansch/annuals) en [TomTom](https://github.com/somansch/tomtom), met dezelfde vrijheid: wat de kaart toont en hoe elk element ervan wordt getekend - kleur, lettertype, grootte, pictogram, achtergrond - stel je in de visuele editor in, zonder YAML en zonder card-mod. Twee panelen, met twee en drie tabbladen. Elk veld heeft een **i** die het beschrijft, en de editor schrijft alleen wat van de standaard afwijkt, zodat een kaart die helemaal in de interface is ingesteld kort blijft in YAML.

## Instellingen

- **Algemeen** - de bridge, de weergave, het Tibber-pictogram (en of een klik erop de webpagina van de bridge opent), de titel, de ondertitel, het statuslabel en de vernieuwknop, elk met een eigen schakelaar, en de **tikactie**: standaard opent elk onderdeel van de kaart zijn eigen entiteit; elke andere actie - Meer informatie, Navigeer, URL, Voer actie uit, Omschakelen, Niets - maakt van de hele kaart één tikvlak, waarbij de vernieuwknop en de link van het Tibber-pictogram naar de bridge hun eigen actie houden.
- **Inhoud** - alleen wat de gekozen weergave tekent, en de **statusteksten**: de tekst van het label voor elke toestand van de Status-sensor - in Minimaal de tooltip van de regel - standaard "Alles OK", met `{value}` voor de waarde en `{time}` voor hoe lang in een eigen tekst.

## Indeling

- **Algemeen** - de kaartachtergrond, en de kleuren voor in orde, waarschuwing, probleem en onbekend waarin elke toestand wordt getekend.
- **Kleuren en lettertypen** - de kleur en het lettertype van elke tekst die de kaart op dit moment tekent. Het statuslabel, de koppen van de lampjes, de kop van de batterij en de koppen van de details beginnen in hoofdletters, de ondertitel en de uitleg van de lampjes cursief.
- **Pictogrammen** - het Tibber-pictogram en zijn grootte, het pictogram, de kleur en de grootte van de vernieuwknop, en een pictogram per toestand, elk met een eigen kleur en grootte; een kleur die je daar instelt, vervangt de statuskleur in die toestand:
  - het internet: verbonden, niet verbonden, onbekend;
  - de wifi en de radioverbinding per bereik, elke rij benoemd met haar bereik, dan geen verbinding en onbekend;
  - de verbindingslijn tussen de onderdelen van de route in Route en Minimaal: de dikte, de dekking en een kleur per toestand van de verbinding;
  - de batterij per bereik, dan USB-voeding en onbekend, en de lijn van de batterijgrafiek: de dikte en een kleur per bereik;
  - de bridge en de Pulse per toestand van hun lampje, zoals de minimale regel ze toont, en de grootte van hun tekeningen in Route en Apparaat.

Zwak of laag en kritiek volgen de drempels in de [opties](../options/) van de integratie; daarboven gaan de verbindingen omhoog in drie vaste stappen van 10 dB - standaard twee, drie en vier balkjes, en de waarschuwingsbalkjes voor zwak en kritiek - en de batterij in stappen van tien procent, van `mdi:battery-10` tot `mdi:battery`, met `mdi:battery-20` voor laag en `mdi:battery-alert-variant-outline` voor kritiek.
