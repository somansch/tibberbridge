---
title: "Entiteiten"
description: "Elke entiteit die de integratie aanmaakt voor de bridge en voor elke Pulse, met haar attributen."
---

De integratie voegt twee soorten apparaten toe: de bridge, en één per Pulse die eraan is gekoppeld. Een Pulse die later wordt gekoppeld, krijgt zijn apparaat en entiteiten bij de volgende opvraging. De entiteiten krijgen hun naam in de taal van je Home Assistant.

De Pulses worden bij het item onthouden, zodat elke entiteit er is wanneer Home Assistant start terwijl de bridge niet reageert: Status en Online zeggen dat, de andere zijn niet beschikbaar tot hij terug is.

## De bridge

| Entiteit | Wat het is |
|---|---|
| Status | Wat het statuslabel van de kaart zegt, als entiteit: `ok` zolang alles goed is, anders het eerste dat mis is - `bridge_offline`, `auth_failed` (de bridge reageert en weigert het token, of de gebruikersnaam of het wachtwoord; Home Assistant vraagt opnieuw om in te loggen), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (een verbonden Pulse waarvan het laatste rapport geen enkele geldige uitlezing van de meter telde - de leeskop zit niet op de optische poort van de meter, of de Pulse zoekt hem nog), dan alles wat kritiek is (`battery_critical`, `wifi_critical`, `radio_critical`), dan `live_channel_down` (de [meterwaarden](#de-meter) zijn ingeschakeld en het livekanaal levert niets: de bridge weigert het, of het heeft uitlezingen geleverd en is stilgevallen) vóór alles wat alleen zwak is (`battery_low`, `wifi_weak`, `radio_weak`), en als laatste `updating`. `level` is `ok`, `warn` of `bad`; `pulse`, `battery` en `signal` noemen de Pulse, zijn lading en het signaal in dBm wanneer het om een Pulse gaat. `problem_since` is het moment waarop de status `ok` verliet, en `episode` somt de toestanden op die hij sindsdien heeft doorlopen - of, terug op `ok`, die van het laatste probleem - elk met zijn `start` en `end`; `levels` noemt wat op dit moment zwak (`warn`) of kritiek (`bad`) is, per verbinding en per batterij. Blijft beschikbaar terwijl de bridge niet reageert. Zie [Je eigen automatiseringen](../automations/). |
| Online | Aan zolang de bridge reageert - ook wanneer hij reageert door de inloggegevens te weigeren, wat Status dan zegt. Blijft beschikbaar wanneer hij niet reageert. Het adres waarop hij wordt bevraagd, is het attribuut `host`. |
| Cloudverbinding | De MQTT-verbinding van de bridge met Tibber, waarlangs de uitlezingen de app en de officiële integratie bereiken. De `pairing_status` van de bridge is een attribuut. |
| Firmware | Up-to-date, of er wordt een update geïnstalleerd. De geïnstalleerde ESP- en EFR-versies zijn attributen. |
| Wifi-signaal | In dBm, met als attributen of de bridge op de wifi zit, de SSID, het IP-adres en het access point. |
| Laatste opstart | Wanneer de bridge voor het laatst is opgestart. Berekend uit zijn uptime, en vastgehouden: het verandert wanneer de bridge opstart, niet bij elke opvraging of herstart van Home Assistant. |
| Wifi zwak onder, Wifi kritiek onder | De twee [opties](../options/) van de bridge als configuratie-entiteiten: dezelfde instellingen als het optievenster, meteen overgenomen. De Status-sensor en elke kaart richten zich ernaar. |

## Elke Pulse

| Entiteit | Wat het is |
|---|---|
| Batterij | Een schatting, afgelezen uit de spanning langs de curve van het [batterijtype](../options/) dat in de opties is ingesteld. Niet ingesteld is het een rechte lijn van 2,5 V (leeg) tot 3,5 V (vol): 3,47 V geeft 97 %, 2,9 V geeft 40 %. Lithium: 3,496 V en hoger is 100 %, 3,40 V is 20 %, 3,28 V is 8 %, 3,16 V is 0 % - deze cellen houden hun spanning het grootste deel van hun levensduur vast en zakken aan het einde binnen enkele weken weg. Alkaline: een rechte lijn van 3,2 V omlaag naar 2,4 V. NiMH: 2,70 V is 100 %, 2,50 V is 80 %, 2,35 V is 20 %, 2,10 V is 0 %. Tussen twee punten is de lijn recht. De curven zijn schattingen: die voor lithium is afgestemd op de metingen van één Pulse over twee sets cellen, achter die voor NiMH zit geen meting. De attributen `voltage`, `battery_type`, `empty_at` en `full_at` bevatten waaruit het wordt berekend. Zie het als een ruwe indicatie, en de spanning als de meting. |
| Batterijspanning | De meting. De Pulse IR werkt op twee AA-cellen. Tibber beveelt lithiumcellen aan: vers ongeveer 3,6 V; ze houden hun spanning het grootste deel van hun levensduur vast en zakken tegen het einde weg; de specificatie van de Pulse CT noemt 2,5 V als laagste waarde. Door de Pulse hooguit elke vijf minuten gemeld, vaak minder vaak; `reported_at` zegt wanneer, en `usb_power` of hij toen op USB werkte. |
| USB-voeding | Aan zolang de Pulse via USB wordt gevoed in plaats van door zijn batterijen. |
| Temperatuur | Binnen in de Pulse. |
| Radiosignaal | Hoe de bridge de Pulse hoort over de 868 MHz-verbinding, met als attributen de verbindingskwaliteit, het aandeel afgeleverde pakketten, de eigen gemiddelden van de bridge voor signaal en kwaliteit, en hoe de Pulse de bridge hoort. |
| Verbonden | Aan zolang de Pulse binnen de ingestelde tijd een pakket heeft geleverd. De seconden sinds zijn laatste pakket, de tellers van de meteruitlezingen, of hij is gekoppeld, hoe hij de meter uitleest en hoeveel berichten hij heeft verzonden, zijn attributen. |
| Firmware | Up-to-date, of de bridge geeft een update door aan de Pulse. De geïnstalleerde versie en de eigen aanduiding van de bridge ervoor zijn attributen. |
| Laatste opstart | Wanneer de Pulse voor het laatst is opgestart - vastgehouden zoals die van de bridge. |
| Batterij vervangen | De dag waarop de batterijen van de Pulse voor het laatst zijn vervangen - niets op de bridge weet dat, dus je stelt het zelf in, en het blijft bewaard over herstarts heen. De batterijgrafiek van de kaart begint op die dag. |
| Niet verbonden na, Batterij laag onder, Batterij kritiek onder, Radiosignaal zwak onder, Radiosignaal kritiek onder | De [opties](../options/) van de Pulse als configuratie-entiteiten: dezelfde instellingen als het optievenster, meteen overgenomen. Eén waarde voor de bridge, dus bij meerdere Pulses toont en zet de entiteit van elk diezelfde waarde. De sensoren Verbonden en Status en elke kaart richten zich ernaar. |

Het apparaat draagt de firmwareversie en de EUI van de Pulse.

## De meter

Met **Meterwaarden lezen** ingeschakeld in de [opties](../options/#meter) krijgt elke Pulse ook wat zijn meter verzendt - om de paar seconden gelezen uit het livekanaal van de bridge, niet via de cloud van Tibber. Welke hiervan bestaan, hangt af van de meter: een entiteit wordt aangemaakt wanneer de eerste uitlezing van haar soort binnenkomt. Waar de eigen Tibber-integratie van Home Assistant dezelfde uitlezing heeft, draagt de entiteit dezelfde naam.

| Entiteit | Wat het is |
|---|---|
| Vermogen | Het vermogen van de meter op dit moment, in W. |
| Vermogen L1, L2, L3 | Het vermogen per fase, in W. |
| Laatste meterstand verbruik, Laatste meterstand opwekking | De meterstanden in kWh. De tarieven 1 tot en met 4 zijn eigen entiteiten. |
| Spanning fase 1, fase 2, fase 3 | De spanning per fase, in V. |
| Stroom L1, L2, L3 | De stroom per fase, in A. |
| Frequentie | De netfrequentie, in Hz. |
| Fasehoek spanning L2 t.o.v. L1, L3 t.o.v. L1 | De hoek tussen de spanningen, in graden. |
| Fasehoek stroom t.o.v. spanning L1, L2, L3 | De hoek tussen stroom en spanning van een fase, in graden. |

Een waarde wordt hooguit zo vaak geschreven als de opties aangeven. De entiteiten worden niet beschikbaar zodra er geen uitlezing is binnengekomen gedurende de tijd waarna een Pulse als niet verbonden geldt. De uitlezingen worden gedecodeerd uit SML; een meter die een ander protocol spreekt, krijgt geen meterentiteiten.
