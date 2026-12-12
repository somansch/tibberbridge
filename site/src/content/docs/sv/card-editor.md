---
title: "Den visuella redigeraren"
description: "Alla inställningar i kortets visuella redigerare."
---

Redigeraren är den som korten [Annuals](https://github.com/somansch/annuals) och [TomTom](https://github.com/somansch/tomtom) har, med samma frihet: vad kortet visar och hur varje element i det ritas - färg, typsnitt, storlek, symbol, bakgrund - ställs in i den visuella redigeraren, utan YAML och utan card-mod. Två paneler, med två respektive tre flikar. Varje fält har ett **i** som beskriver det, och redigeraren skriver bara det som avviker från standarden, så ett kort som konfigurerats helt i gränssnittet förblir kort i YAML.

## Inställningar

- **Allmänt** - Bridgen, formatet, Tibber-symbolen (och om ett klick på den öppnar Bridgens webbsida), rubriken, underrubriken, statusbrickan och uppdateringsknappen, var och en med eget reglage, samt **tryckåtgärden**: som standard öppnar varje del av kortet sin egen entitet; varje annan åtgärd - mer information, navigera, URL, utför åtgärd, växla, ingenting - gör hela kortet till en enda tryckyta, där uppdateringsknappen och Tibber-symbolens länk till Bridgen behåller sina egna.
- **Innehåll** - bara det som det valda formatet ritar, samt **statustexterna**: brickans text för varje tillstånd hos Status-sensorn - i Minimal radens verktygstips - ”Allt OK” som standard, med `{value}` för värdet och `{time}` för hur länge i en egen text.

## Layout

- **Allmänt** - kortbakgrunden, och färgerna för allt bra, varning, problem och okänd som varje tillstånd ritas i.
- **Färger och typsnitt** - färgen och typsnittet för varje text som kortet ritar just nu. Statusbrickan, lampornas rubriker, batteriets rubrik och detaljernas rubriker börjar i versaler, underrubriken och lampornas förklaringar i kursiv stil.
- **Symboler** - Tibber-symbolen och dess storlek, uppdateringsknappens symbol, färg och storlek, och en symbol per tillstånd, var och en med egen färg och storlek; en färg som anges där ersätter statusfärgen i det tillståndet:
  - internet: ansluten, inte ansluten, okänd;
  - Wi-Fi och radiolänken per intervall, där varje rad är märkt med sitt intervall, sedan ingen anslutning och okänd;
  - anslutningslinjen mellan sträckans delar i Sträcka och Minimal: dess tjocklek, dess opacitet och en färg per tillstånd hos länken;
  - batteriet per intervall, sedan USB-ström och okänd, samt batterigrafens linje: dess tjocklek och en färg per intervall;
  - Bridgen och Pulse per tillstånd hos deras lampa, så som minimalraden visar dem, och storleken på deras ritningar i Sträcka och Enhet.

Svag eller låg och kritisk följer gränserna i integrationens [alternativ](../options/); över dem går länkarna upp i tre fasta steg om 10 dB - två, tre och fyra staplar som standard, varningsstaplarna för svag och kritisk - och batteriet i steg om tio procent, från `mdi:battery-10` upp till `mdi:battery`, med `mdi:battery-20` för lågt och `mdi:battery-alert-variant-outline` för kritiskt.
