---
title: "Dashbordkortet"
description: "Kortet som følger med integrasjonen: de tre formatene og hva det tegner."
---

![Tibber Bridge-kortet i de tre formatene og med de valgfrie blokkene: ruten fra internett via bridgen til Pulsen, de to enhetene side om side, minimalformatet på én linje, og statusflisene, batteriets forløp og detaljene](/tibberbridge/docs/tibberbridge-overview.gif)

Integrasjonen leverer sitt eget dashbordkort: ingenting å laste ned, ingen ressurs å registrere. **Legg til kort → Tibber Bridge**, og velg bridgen.

Hvert tall på kortet leses fra [entitetene](../entities/), så kortet viser alltid det entitetene viser, også en tilstand som er satt for hånd i utviklerverktøyenes tilstandsoversikt (**Developer tools → States** på engelsk). En entitet som er deaktivert, faller tilbake på tallet integrasjonen har hentet.

## Formater

Tre formater, som velges under **Innstillinger → Generelt → Format**:

| Format | Hva det viser |
|---|---|
| Rute (standard) | Veien dataene tar, fra venstre mot høyre: Home Assistants internettsymbol (grønt så lenge bridgen når Tibber-serveren), Wi-Fi-et med Home Assistants signalstolper og tallet i dBm, bridgen, 868 MHz-radioforbindelsen med sine egne stolper, og hver Pulse IR - og under dem hva lyset på hver enhet betyr. |
| Enhet | Bridgen og hver Pulse IR side om side, tegnet større, hver med det lyset betyr, under seg. |
| Minimal | Én linje: Tibber-symbolet, navnet og rutens tilstander som fargede symboler - internett, Wi-Fi-stolper, bridge, radiostolper, Pulse - med batteriet til slutt. Hvert symbol sier tilstanden sin når du holder pekeren over det; linjens verktøytips sier hva som er galt. |

I Rute og Minimal har hver av rutens fem deler - internett, Wi-Fi, bridge, radioforbindelse, Pulse - sin egen bryter under **Innhold**; en forbindelse der symbolet er av, blir stående som en bar linje. **Vis ekstra tall** tar bort ordene og tallene ved siden av symbolene - Internett, signalene i dBm, batteriets prosent. Minimal starter uten tittelen. Rute og Enhet har plass til flere blokker: hva lysene betyr (på), statusflisene, batteriet med forløpet og detaljene (av).

## Hva det viser

**Stolpene** retter seg etter Wi-Fi- og radiotersklene i integrasjonens [alternativer](../options/): tre faste trinn på 10 dB over terskelen for svakt, deretter varselstolpene i advarselsfargen under terskelen for svakt og i problemfargen under den kritiske; en forbindelse uten signal tegnes stiplet.

**Bridgen** tegnes slik den ser ut, med LED-ringen i fargen og rytmen bridgen viser nå, slik Tibber-manualen forklarer dem: blå i normal drift, oransje og blinkende under en fastvareoppdatering, hvit mens den starter, rød og gul og blinkende når Tibber-serveren ikke kan nås. Tilstanden leses ut av bridgens egen status. Manualens grønne signaler hører til paringen, mens bridgen ikke er i nettverket, og uten Wi-Fi svarer den ikke i det hele tatt; begge deler vises som at den ikke kan nås, med ringen tegnet som ukjent.

**Pulse IR** tegnes på samme måte, med batterisymbolet og prosenten på kabinettet, og den ene hvite LED-en i blinkmønsteret manualen oppgir: korte blink mens den sender data, så ofte som den gjorde i den siste rapporten; fast lys når den ikke er paret ennå; tre blink hvert tiende sekund når bridgen ikke hører noe fra den; fire hvert tiende sekund når den ikke får data fra måleren; to i sekundet mens den leter etter måleren; intet lys når batteriet er tomt. En Pulse av en annen type tegnes ikke.

**Batteriet** vises med et symbol per område på Pulsen og i minimallinjen - i trinn på ti prosent over varslingsterskelen, deretter lavt og kritisk, hvert av dem etter eget valg under **Oppsett → Symboler** - og med støpselet ved USB-strøm. Symbolet og prosenten blir gule under varslingsterskelen (40 %, 2,9 V) og røde under den kritiske (20 %, 2,7 V), begge [alternativer](../options/) i integrasjonen, så Status-sensoren og alle kort retter seg etter de samme tallene.

**Batteriblokken** viser prosenten, spenningen og batteriets forløp som en graf på en fast skala fra 0 til 100 %, fra dagen i Pulsens **Batteri byttet** til nå - uten den datoen, de siste 30 dagene. Linjen går i fargen for i orden over varslingsterskelen og glir via advarselsfargen over i problemfargen under den kritiske; en prikk i fargen til det nåværende nivået avslutter den. Tallene er timesgjennomsnittene Home Assistant oppbevarer i langtidsstatistikken, og dagsgjennomsnitt over mer enn 45 dager, så grafen rekker lenger tilbake enn opptakerens historikk.
