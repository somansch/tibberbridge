---
title: "Entiteter"
description: "Alle entitetene integrasjonen oppretter for bridgen og for hver Pulse, med attributtene."
---

Integrasjonen legger til to slags enheter: bridgen, og én for hver Pulse som er paret med den. En Pulse som pares senere, får enheten og entitetene sine ved neste spørring. Entitetene får navn på språket Home Assistant er satt til.

Pulsene huskes sammen med oppføringen, så alle entitetene er på plass når Home Assistant starter mens bridgen ikke svarer: Status og Online sier fra om det, de andre er utilgjengelige til den er tilbake.

## Bridgen

| Entitet | Hva den er |
|---|---|
| Status | Det kortets statuspille sier, som en entitet: `ok` så lenge alt er i orden, ellers det første som er galt - `bridge_offline`, `auth_failed` (bridgen svarer og avviser tokenet, eller brukernavnet eller passordet; Home Assistant ber om påloggingen på nytt), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (en tilkoblet Pulse der den siste rapporten ikke talte noen gyldig avlesning fra måleren - lesehodet sitter ikke på målerens optiske port, eller Pulsen leter fortsatt etter den), deretter det som er kritisk (`battery_critical`, `wifi_critical`, `radio_critical`), deretter `live_channel_down` ([målerverdiene](#måleren) er slått på, og sanntidskanalen gir ingenting: bridgen avviser den, eller den har gitt avlesninger og blitt stille) foran det som bare er svakt (`battery_low`, `wifi_weak`, `radio_weak`), og til slutt `updating`. `level` viser `ok`, `warn` eller `bad`; `pulse`, `battery` og `signal` oppgir Pulsen, batterinivået og signalet i dBm når statusen gjelder en Pulse. `problem_since` er øyeblikket statusen forlot `ok`, og `episode` lister opp tilstandene den har gått gjennom siden da - eller, tilbake på `ok`, tilstandene til det siste problemet - hver med `start` og `end`; `levels` oppgir hva som er svakt (`warn`) eller kritisk (`bad`) akkurat nå, per forbindelse og per batteri. Forblir tilgjengelig mens bridgen ikke svarer. Se [Egne automasjoner](../automations/). |
| Online | På så lenge bridgen svarer - også når den svarer med å avvise påloggingsinformasjonen, noe Status da sier. Forblir tilgjengelig når den ikke svarer. Adressen den spørres på, er attributtet `host`. |
| Skytilkobling | Bridgens MQTT-forbindelse til Tibber, som avlesningene når appen og den offisielle integrasjonen gjennom. Bridgens `pairing_status` er et attributt. |
| Fastvare | Oppdatert, eller en oppdatering blir installert. De installerte ESP- og EFR-versjonene er attributter. |
| Wi-Fi-signal | I dBm, med om bridgen er på Wi-Fi, SSID-en, IP-adressen og tilgangspunktet som attributter. |
| Siste oppstart | Når bridgen sist startet. Regnet ut fra oppetiden, og holdt i ro: den endres når bridgen starter, ikke ved hver spørring eller omstart av Home Assistant. |
| Wi-Fi svakt under, Wi-Fi kritisk under | Bridgens to [alternativer](../options/) som konfigurasjonsentiteter: de samme innstillingene som i alternativdialogen, tatt i bruk med en gang. Status-sensoren og alle kort retter seg etter dem. |

## Hver Pulse

| Entitet | Hva den er |
|---|---|
| Batteri | Et anslag, lest av spenningen langs kurven til [batteritypen](../options/) som er satt i alternativene. Er den ikke angitt, er det en rett linje fra 2,5 V (tomt) til 3,5 V (fullt): 3,47 V gir 97 %, 2,9 V gir 40 %. Litium: 3,496 V og over er 100 %, 3,40 V er 20 %, 3,28 V er 8 %, 3,16 V er 0 % - disse cellene holder spenningen mesteparten av levetiden og faller i løpet av uker mot slutten. Alkalisk: en rett linje fra 3,2 V ned til 2,4 V. NiMH: 2,70 V er 100 %, 2,50 V er 80 %, 2,35 V er 20 %, 2,10 V er 0 %. Mellom to punkter er linjen rett. Kurvene er anslag: litiumkurven er tilpasset avlesningene fra én enkelt Pulse over to sett celler, NiMH-kurven har ingen måling bak seg. Attributtene `voltage`, `battery_type`, `empty_at` og `full_at` inneholder det den regnes ut fra. Se på det som en grov pekepinn, og på spenningen som målingen. |
| Batterispenning | Målingen. Pulse IR går på to AA-batterier. Tibber anbefaler litiumbatterier: omtrent 3,6 V som nye, de holder spenningen mesteparten av levetiden og faller av mot slutten; spesifikasjonen til Pulse CT oppgir 2,5 V som det laveste. Rapporteres av Pulsen høyst hvert femte minutt, ofte sjeldnere; `reported_at` sier når, og `usb_power` om den gikk på USB da. |
| USB-strøm | På så lenge Pulsen får strøm over USB i stedet for fra batteriene. |
| Temperatur | Inne i Pulsen. |
| Radiosignal | Hvordan bridgen hører Pulsen over 868 MHz-forbindelsen, med forbindelseskvaliteten, andelen leverte pakker, bridgens egne gjennomsnitt av signal og kvalitet, og hvordan Pulsen hører bridgen som attributter. |
| Tilkoblet | På så lenge Pulsen har levert en pakke innenfor den innstilte tiden. Sekundene siden den siste pakken, tellerne for måleravlesninger, om den er paret, hvordan den leser måleren og hvor mange meldinger den har sendt, er attributter. |
| Fastvare | Oppdatert, eller bridgen sender en oppdatering videre til Pulsen. Den installerte versjonen og bridgens egen betegnelse på tilstanden er attributter. |
| Siste oppstart | Når Pulsen sist startet - holdt i ro som bridgens. |
| Batteri byttet | Dagen batteriene i Pulsen sist ble byttet - ingenting på bridgen vet det, så du angir den selv, og den beholdes gjennom omstarter. Kortets batterigraf starter på den. |
| Frakoblet etter, Batteri lavt under, Batteri kritisk under, Radiosignal svakt under, Radiosignal kritisk under | Pulsens [alternativer](../options/) som konfigurasjonsentiteter: de samme innstillingene som i alternativdialogen, tatt i bruk med en gang. Én verdi for bridgen, så med flere Pulser viser og setter entiteten til hver av dem den samme verdien. Sensorene Tilkoblet og Status og alle kort retter seg etter dem. |

Enheten har Pulsens fastvareversjon og EUI.

## Måleren

Med **Les målerverdier** slått på i [alternativene](../options/#måler) får hver Pulse også det måleren dens sender - lest fra bridgens sanntidskanal med noen sekunders mellomrom, ikke gjennom Tibbers sky. Hvilke av disse som finnes, avhenger av måleren: en entitet opprettes når den første avlesningen av sitt slag kommer. Der Home Assistants egen Tibber-integrasjon har den samme avlesningen, har entiteten det samme navnet.

| Entitet | Hva den er |
|---|---|
| Effekt | Målerens effekt i øyeblikket, i W. |
| Effekt L1, L2, L3 | Effekten per fase, i W. |
| Forbruk siste måler, Produksjon siste måler | Målerstandene i kWh. Tariff 1 til 4 er egne entiteter. |
| Spenning fase1, fase2, fase3 | Spenningen per fase, i V. |
| Nåværende L1, L2, L3 | Strømmen per fase, i A. |
| Frekvens | Nettfrekvensen, i Hz. |
| Fasevinkel spenning L2 til L1, L3 til L1 | Vinkelen mellom spenningene, i grader. |
| Fasevinkel strøm til spenning L1, L2, L3 | Vinkelen mellom strøm og spenning i en fase, i grader. |

En verdi skrives høyst så ofte som alternativene sier. Entitetene blir utilgjengelige når det ikke har kommet noen avlesning i løpet av tiden før en Pulse regnes som frakoblet. Avlesningene dekodes fra SML; en måler som bruker en annen protokoll, får ingen målerentiteter.
