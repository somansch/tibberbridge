---
title: "Den visuelle editoren"
description: "Alle innstillingene i kortets visuelle editor."
---

Editoren er den samme som kortene [Annuals](https://github.com/somansch/annuals) og [TomTom](https://github.com/somansch/tomtom) har, med samme frihet: hva kortet viser, og hvordan hvert element i det tegnes - farge, skrift, størrelse, symbol, bakgrunn - stilles inn i den visuelle editoren, uten YAML og uten card-mod. To paneler, med to og tre faner. Hvert felt har en **i** som beskriver det, og editoren skriver bare det som avviker fra standarden, så et kort som er satt opp helt og holdent i grensesnittet, holder seg kort i YAML.

## Innstillinger

- **Generelt** - bridgen, formatet, Tibber-symbolet (og om et klikk på det åpner bridgens nettside), tittelen, undertittelen, statuspillen og oppdateringsknappen, hver med sin egen bryter, og **trykkhandlingen**: som standard åpner hver del av kortet sin egen entitet; enhver annen handling - Mer info, Navigere, URL, Utfør handling, Veksle, Ingenting - gjør hele kortet til én trykkflate, der oppdateringsknappen og Tibber-symbolets lenke til bridgen beholder sine egne.
- **Innhold** - bare det det valgte formatet tegner, og **statustekstene**: pillens tekst for hver tilstand av Status-sensoren - i Minimal linjens verktøytips - «Alt OK» som standard, med `{value}` for tallet og `{time}` for hvor lenge i en tekst du skriver selv.

## Oppsett

- **Generelt** - kortbakgrunnen, og fargene for alt i orden, advarsel, problem og ukjent, som hver tilstand tegnes i.
- **Farger og skrifttyper** - fargen og skriften til hver tekst kortet tegner akkurat nå. Statuspillen, lysenes overskrifter, batteriets overskrift og detaljenes overskrifter starter i store bokstaver, undertittelen og lysenes forklaringer i kursiv.
- **Symboler** - Tibber-symbolet og størrelsen på det, oppdateringsknappens symbol, farge og størrelse, og et symbol per tilstand, hvert med egen farge og størrelse; en farge som settes der, erstatter statusfargen i den tilstanden:
  - internett: tilkoblet, ikke tilkoblet, ukjent;
  - Wi-Fi-et og radioforbindelsen per område, der hver rad er merket med området sitt, deretter ingen tilkobling og ukjent;
  - forbindelseslinjen mellom rutens deler i Rute og Minimal: tykkelsen, opasiteten og en farge per tilstand av forbindelsen;
  - batteriet per område, deretter USB-strøm og ukjent, og linjen i batterigrafen: tykkelsen og en farge per område;
  - bridgen og Pulsen per tilstand av lyset, slik minimallinjen viser dem, og størrelsen på tegningene i Rute og Enhet.

Svakt eller lavt og kritisk følger tersklene i integrasjonens [alternativer](../options/); over dem går forbindelsene opp i tre faste trinn på 10 dB - to, tre og fire stolper som standard, varselstolpene for svakt og kritisk - og batteriet i trinn på ti prosent, fra `mdi:battery-10` opp til `mdi:battery`, med `mdi:battery-20` for lavt og `mdi:battery-alert-variant-outline` for kritisk.
