---
title: "Opties"
description: "Het opvraaginterval, de drempels voor de batterij, de wifi en de radioverbinding, het batterijtype en de meterwaarden."
---

**Configure** (configureren) bij het item van de integratie, in drie secties, allemaal dichtgeklapt tot je ze opent.

## Bridge

| Optie | Standaard | Wat ze doet |
|---|---|---|
| Opvraaginterval | 60 s | Hoe vaak de bridge wordt bevraagd: twee kleine verzoeken per opvraging, en één extra voor elke Pulse. Een nieuw interval geldt meteen. |
| Wifi zwak onder | -70 dBm | Hieronder meldt de Status-sensor `wifi_weak` en toont de kaart de wifi van de bridge in de waarschuwingskleur. |
| Wifi kritiek onder | -80 dBm | Hieronder meldt de Status-sensor `wifi_critical` en toont de kaart de wifi van de bridge in de probleemkleur. |

## Pulse

| Optie | Standaard | Wat ze doet |
|---|---|---|
| Geldt als niet verbonden na | 120 s | Een Pulse die zo lang geen pakket heeft geleverd, wordt als niet verbonden getoond. De [entiteiten van de meter](../entities/#de-meter) worden na dezelfde tijd zonder uitlezing niet beschikbaar. |
| Batterijtype | Niet ingesteld | Het soort cellen in de Pulse: lithium, alkaline of oplaadbare NiMH. Niet ingesteld is de lading een rechte lijn van 2,5 V tot 3,5 V; met een gekozen type volgt ze de curve van dat type - zie de [sensor Batterij](../entities/). Eén instelling voor elke Pulse van de bridge. |
| Batterij laag onder | 40 % | De Status-sensor meldt `battery_low` zolang een Pulse op batterijen hieronder zit. Zonder ingesteld batterijtype is 40 % 2,9 V op de rechte lijn waarmee de [sensor Batterij](../entities/) wordt berekend. |
| Batterij kritiek onder | 20 % | De Status-sensor meldt `battery_critical` zolang een Pulse op batterijen hieronder zit. Zonder ingesteld batterijtype is 20 % 2,7 V; elke 10 % is 0,1 V. |
| Radiosignaal zwak onder | -85 dBm | Hieronder meldt de Status-sensor `radio_weak` en toont de kaart de radioverbinding van een Pulse in de waarschuwingskleur. De 868 MHz-verbinding reikt bij dezelfde waarde veel verder dan wifi. |
| Radiosignaal kritiek onder | -90 dBm | Hieronder meldt de Status-sensor `radio_critical` en toont de kaart de radioverbinding van een Pulse in de probleemkleur. |

## Meter

| Optie | Standaard | Wat ze doet |
|---|---|---|
| Meterwaarden lezen | uit | Opent het livekanaal van de bridge en maakt de [entiteiten van de meter](../entities/#de-meter) aan op elke Pulse. Weer uitschakelen verwijdert die entiteiten, met hun geschiedenis en hun langetermijnstatistieken - het venster vraagt het eerst en heeft een vinkje nodig; sluit je het in plaats daarvan, dan blijft alles behouden. |
| Meterwaarden hooguit schrijven elke | 10 s | De meter stuurt om de paar seconden een uitlezing. Elke entiteit schrijft hooguit zo vaak een nieuwe waarde, wat de database klein houdt; 0 schrijft elke uitlezing. |

De drempels en de tijd waarna een Pulse als niet verbonden geldt, zijn ook getalentiteiten, op het apparaat waarover ze gaan - de wifi-drempels op de bridge, de rest op elke Pulse: een automatisering of een dashboard kan ze wijzigen, en hoe dan ook wordt dezelfde optie ingesteld, die meteen wordt overgenomen zonder het item opnieuw te laden. Of een Pulse verbonden is, bepaalt overal de sensor Verbonden, ook op de kaart.

## Twee regels voor de drempels

- **Zwak boven kritiek.** Een drempel voor zwak of laag moet boven de bijbehorende kritieke liggen - het venster en de getalentiteiten weigeren het omgekeerde, waarbij de toestand zwak nooit zou kunnen voorkomen.
- **Niet heen en weer op de drempel.** Een batterij, de wifi of een radioverbinding die onder een drempel is gezakt, geldt pas weer als erboven wanneer de waarde iets hoger ligt: 3 dB voor een signaal, 2 % voor een batterij. Een signaal precies op de drempel zou anders bij elke opvraging de status veranderen. De kaart kleurt volgens dezelfde regel.
