---
title: "Dashboardkortet"
description: "Kortet som följer med integrationen: dess tre format och vad det ritar."
---

![Tibber Bridge-kortet i sina tre format och med sina valfria block: sträckan från internet via Bridgen till Pulse, de två enheterna sida vid sida, det enradiga minimalformatet, samt statusrutorna, batteriets förlopp och detaljerna](/tibberbridge/docs/tibberbridge-overview.gif)

Integrationen levererar sitt eget dashboardkort: inget att ladda ner, ingen resurs att registrera. **Lägg till kort → Tibber Bridge** och välj Bridgen.

Varje värde på kortet läses från [entiteterna](../entities/), så kortet visar alltid det som entiteterna visar, även ett tillstånd som har satts för hand i utvecklarverktygen (**Developer tools → States** på engelska). En entitet som är inaktiverad faller tillbaka på värdet som integrationen har hämtat.

## Format

Tre format, som väljs under **Inställningar → Allmänt → Format**:

| Format | Vad det visar |
|---|---|
| Sträcka (standard) | Vägen som datan tar, från vänster till höger: Home Assistants internetsymbol (grön så länge Bridgen når Tibber-servern), Wi-Fi med Home Assistants signalstaplar och värdet i dBm, Bridgen, 868 MHz-radiolänken med sina egna staplar, och varje Pulse IR - och under dem vad varje enhets lampa betyder. |
| Enhet | Bridgen och varje Pulse IR sida vid sida, ritade större, var och en med betydelsen av sin lampa under sig. |
| Minimal | En rad: Tibber-symbolen, namnet och sträckans tillstånd som färgade symboler - internet, Wi-Fi-staplar, Bridge, radiostaplar, Pulse - med batteriet sist. Varje symbol säger sitt tillstånd när du håller pekaren över den; radens verktygstips säger vad som är fel. |

I Sträcka och Minimal har var och en av sträckans fem delar - internet, Wi-Fi, Bridge, radiolänk, Pulse - sitt eget reglage under **Innehåll**; en anslutning vars symbol är av blir kvar som en ren linje. **Visa extra värden** tar bort orden och siffrorna bredvid symbolerna - Internet, signalerna i dBm, batteriets procent. Minimal börjar utan rubriken. Sträcka och Enhet kan ta fler block: vad lamporna betyder (på), statusrutorna, batteriet med sitt förlopp och detaljerna (av).

## Vad det visar

**Staplarna** rättar sig efter Wi-Fi- och radiogränserna i integrationens [alternativ](../options/): tre fasta steg om 10 dB över gränsen för svag, sedan varningsstaplarna i varningsfärgen under gränsen för svag och i problemfärgen under den kritiska; en länk utan signal ritas streckad.

**Bridgen** ritas som den ser ut, med LED-ringen i den färg och rytm som Bridgen visar nu, så som Tibbers manual förklarar dem: blå i normal drift, orange och blinkande under en firmwareuppdatering, vit medan den startar, röd och gul och blinkande när Tibber-servern inte kan nås. Tillståndet läses av från Bridgens egen status. Manualens gröna signaler hör till ihopparningen, då Bridgen inte är i nätverket, och utan Wi-Fi svarar den inte alls; båda visas som att den inte kan nås, med ringen ritad som okänd.

**Pulse IR** ritas på samma sätt, med batterisymbolen och procenten på höljet, och dess enda vita LED i det blinkmönster som manualen anger: korta blinkningar medan den skickar data, lika ofta som i dess senaste rapport; ett fast sken när den inte är ihopparad än; tre blinkningar var tionde sekund när Bridgen inte hör något från den; fyra var tionde sekund när den inte får någon data från mätaren; två per sekund medan den söker efter mätaren; inget sken när batteriet är tomt. En Pulse av annat slag ritas inte.

**Batteriet** visas med en symbol per intervall på Pulse och i minimalraden - i steg om tio procent över varningsgränsen, sedan lågt och kritiskt, var och en efter eget val under **Layout → Symboler** - och med kontakten vid USB-ström. Symbolen och procenten blir gula under varningsgränsen (40 %, 2,9 V) och röda under den kritiska (20 %, 2,7 V), båda [alternativ](../options/) i integrationen, så Status-sensorn och alla kort rättar sig efter samma värden.

**Batteriblocket** visar procenten, spänningen och batteriets förlopp som en graf på en fast skala från 0 till 100 %, från dagen i **Batteri bytt** för Pulse till nu - utan det datumet, de senaste 30 dagarna. Linjen går i färgen för allt bra över varningsgränsen och tonar via varningsfärgen över i problemfärgen under den kritiska; en punkt i den aktuella nivåns färg avslutar den. Värdena är de timmedelvärden som Home Assistant sparar i sin långtidsstatistik, och dygnsvärden över mer än 45 dagar, så grafen når längre bakåt än historiken i recordern.
