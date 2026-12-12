---
title: "De dashboardkaart"
description: "De kaart die bij de integratie hoort: de drie weergaven en wat hij tekent."
---

![De Tibber Bridge-kaart in zijn drie weergaven en met zijn optionele blokken: de route van het internet via de bridge naar de Pulse, de twee apparaten naast elkaar, de minimale weergave van één regel, en de statustegels, het verloop van de batterij en de details](/tibberbridge/docs/tibberbridge-overview.gif)

De integratie levert haar eigen dashboardkaart: niets om te downloaden, geen resource om te registreren. **Kaart toevoegen → Tibber Bridge** en kies de bridge.

Elke waarde op de kaart wordt uit de [entiteiten](../entities/) gelezen, dus de kaart toont altijd wat de entiteiten tonen, ook een toestand die met de hand is gezet onder **Developer tools → States** (de toestanden in de ontwikkelhulpmiddelen). Een entiteit die is uitgeschakeld, valt terug op de waarde die de integratie heeft opgevraagd.

## Weergaven

Drie weergaven, te kiezen onder **Instellingen → Algemeen → Weergave**:

| Weergave | Wat ze toont |
|---|---|
| Route (standaard) | De weg die de gegevens afleggen, van links naar rechts: het internetpictogram van Home Assistant (groen zolang de bridge de Tibber-server bereikt), de wifi met de signaalbalkjes van Home Assistant en de waarde in dBm, de bridge, de 868 MHz-radioverbinding met eigen balkjes, en elke Pulse IR - en daaronder wat het lampje van elk apparaat betekent. |
| Apparaat | De bridge en elke Pulse IR naast elkaar, groter getekend, elk met eronder wat zijn lampje betekent. |
| Minimaal | Eén regel: het Tibber-pictogram, de naam, en de toestanden van de route als gekleurde pictogrammen - internet, wifi-balkjes, bridge, radiobalkjes, Pulse - met de batterij aan het eind. Elk pictogram zegt zijn toestand als je de muis erboven houdt; de tooltip van de regel zegt wat er mis is. |

In Route en Minimaal heeft elk van de vijf onderdelen van de route - internet, wifi, bridge, radioverbinding, Pulse - een eigen schakelaar onder **Inhoud**; een verbinding waarvan het pictogram uit staat, blijft als kale lijn staan. **Extra cijfers tonen** haalt de woorden en cijfers naast de pictogrammen weg - Internet, de signalen in dBm, het percentage van de batterij. Minimaal begint zonder de titel. Route en Apparaat krijgen meer blokken: wat de lampjes betekenen (aan), de statustegels, de batterij met haar verloop en de details (uit).

## Wat hij toont

**De balkjes** volgen de wifi- en radiodrempels in de [opties](../options/) van de integratie: drie vaste stappen van 10 dB boven de drempel voor zwak, dan de waarschuwingsbalkjes in de waarschuwingskleur onder de drempel voor zwak en in de probleemkleur onder de kritieke; een verbinding zonder signaal wordt gestreept getekend.

**De bridge** wordt getekend zoals hij eruitziet, met zijn ledring in de kleur en het ritme die de bridge nu toont, zoals de Tibber-handleiding ze uitlegt: blauw in normaal bedrijf, oranje knipperend tijdens een firmware-update, wit terwijl hij opstart, rood en geel knipperend wanneer de Tibber-server niet bereikbaar is. De toestand wordt afgelezen uit de eigen status van de bridge. De groene signalen uit de handleiding horen bij het koppelen, wanneer de bridge niet in het netwerk zit, en zonder wifi reageert hij helemaal niet; beide gelden als niet bereikbaar, met de ring als onbekend getekend.

**De Pulse IR** wordt op dezelfde manier getekend, met zijn batterijpictogram en het percentage op de behuizing, en zijn ene witte led in het knipperpatroon dat de handleiding geeft: korte knippers terwijl hij gegevens verstuurt, zo vaak als hij dat in zijn laatste rapport deed; continu brandend wanneer hij nog niet is gekoppeld; drie knippers per tien seconden wanneer de bridge niets van hem hoort; vier per tien seconden wanneer hij geen gegevens van de meter krijgt; twee per seconde terwijl hij de meter zoekt; geen licht bij een lege batterij. Een Pulse van een ander type wordt niet getekend.

**De batterij** wordt getoond met een pictogram per bereik op de Pulse en in de minimale regel - in stappen van tien procent boven de waarschuwingsdrempel, dan laag en kritiek, elk naar eigen keuze onder **Indeling → Pictogrammen** - en de stekker bij USB-voeding. Het pictogram en het percentage worden geel onder de waarschuwingsdrempel (40 %, 2,9 V) en rood onder de kritieke (20 %, 2,7 V), beide [opties](../options/) van de integratie, zodat de Status-sensor en elke kaart zich naar dezelfde waarden richten.

**Het batterijblok** toont het percentage, de spanning en het verloop van de batterij als grafiek op een vaste schaal van 0 tot 100 %, vanaf de dag in **Batterij vervangen** van de Pulse tot nu - zonder die datum de laatste 30 dagen. De lijn loopt in de kleur voor in orde boven de waarschuwingsdrempel en gaat via de waarschuwingskleur over in de probleemkleur onder de kritieke; een stip in de kleur van het huidige niveau sluit hem af. De waarden zijn de uurgemiddelden die Home Assistant in zijn langetermijnstatistieken bewaart, en daggemiddelden over meer dan 45 dagen, zodat de grafiek verder teruggaat dan de geschiedenis van de recorder.
