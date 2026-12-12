---
title: "Entiteiten"
description: "Elke entiteit die de integratie aanmaakt voor de bridge en voor elke Pulse, met haar attributen."
---

De integratie voegt twee soorten apparaten toe: de bridge, en één per Pulse die eraan is gekoppeld. Een Pulse die later wordt gekoppeld, krijgt zijn apparaat en entiteiten bij de volgende opvraging. De entiteiten krijgen hun naam in de taal van je Home Assistant.

De Pulses worden bij het item onthouden, zodat elke entiteit er is wanneer Home Assistant start terwijl de bridge niet reageert: Status en Online zeggen dat, de andere zijn niet beschikbaar tot hij terug is.

## De bridge

| Entiteit | Wat het is |
|---|---|
| Status | Wat het statuslabel van de kaart zegt, als entiteit: `ok` zolang alles goed is, anders het eerste dat mis is - `bridge_offline`, `auth_failed` (de bridge reageert en weigert de gebruikersnaam of het wachtwoord; Home Assistant vraagt er opnieuw om), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (een verbonden Pulse waarvan het laatste rapport geen enkele geldige uitlezing van de meter telde - de leeskop zit niet op de optische poort van de meter, of de Pulse zoekt hem nog), dan alles wat kritiek is (`battery_critical`, `wifi_critical`, `radio_critical`) vóór alles wat alleen zwak is (`battery_low`, `wifi_weak`, `radio_weak`), en als laatste `updating`. `level` is `ok`, `warn` of `bad`; `pulse`, `battery` en `signal` noemen de Pulse, zijn lading en het signaal in dBm wanneer het om een daarvan gaat. `problem_since` is het moment waarop de status `ok` verliet, en `episode` somt de toestanden op die hij sindsdien heeft doorlopen - of, terug op `ok`, die van het laatste probleem - elk met zijn `start` en `end`; `levels` noemt wat op dit moment zwak (`warn`) of kritiek (`bad`) is, per verbinding en per batterij. Blijft beschikbaar terwijl de bridge niet reageert. Zie [Je eigen automatiseringen](../automations/). |
| Online | Aan zolang de bridge reageert - ook wanneer hij reageert door de inloggegevens te weigeren, wat Status dan zegt. Blijft beschikbaar wanneer hij niet reageert. Het adres waarop hij wordt opgevraagd, is het attribuut `host`. |
| Cloudverbinding | De MQTT-verbinding van de bridge met Tibber, waarlangs de uitlezingen de app en de officiële integratie bereiken. De `pairing_status` van de bridge is een attribuut. |
| Firmware | Up-to-date, of er wordt een update geïnstalleerd. De geïnstalleerde ESP- en EFR-versies zijn attributen. |
| Wifi-signaal | In dBm, met als attributen of de bridge op de wifi zit, de SSID, het IP-adres en het access point. |
| Laatste opstart | Wanneer de bridge voor het laatst is opgestart. Berekend uit zijn uptime, en vastgehouden: het verandert wanneer de bridge opstart, niet bij elke opvraging of herstart van Home Assistant. |
| Wifi zwak onder, Wifi kritiek onder | De twee [opties](../options/) van de bridge als configuratie-entiteiten: dezelfde instellingen als het optievenster, meteen overgenomen. De Status-sensor en elke kaart richten zich ernaar. |

## Elke Pulse

| Entiteit | Wat het is |
|---|---|
| Batterij | Een schatting: een rechte lijn van 2,5 V (leeg) tot 3,5 V (vol), procent = (spanning - 2,5 V) / (3,5 V - 2,5 V) x 100, afgerond en tussen 0 en 100 gehouden - 3,47 V geeft 97 %, 2,9 V geeft 40 %. De attributen `voltage`, `empty_at` en `full_at` bevatten waaruit het wordt berekend. Geen van beide celtypen ontlaadt in een rechte lijn: de lithiumcellen die Tibber aanbeveelt, beginnen op ongeveer 3,6 V en blijven een tijd op 100 %, houden hun spanning het grootste deel van hun levensduur vast en zakken tegen het einde weg; alkalinecellen dalen gestaag. Zie het als een ruwe indicatie, en de spanning als de meting. |
| Batterijspanning | De meting. De Pulse IR werkt op twee AA-cellen. Tibber beveelt lithiumcellen aan: vers ongeveer 3,6 V, die hun spanning het grootste deel van hun levensduur vasthouden en tegen het einde wegzakken; de specificatie van de Pulse CT noemt 2,5 V als laagste waarde. Door de Pulse hooguit elke vijf minuten gemeld, vaak minder vaak; `reported_at` zegt wanneer, en `usb_power` of hij toen op USB werkte. |
| USB-voeding | Aan zolang de Pulse via USB wordt gevoed in plaats van door zijn batterijen. |
| Temperatuur | Binnen in de Pulse. |
| Radiosignaal | Hoe de bridge de Pulse hoort over de 868 MHz-verbinding, met als attributen de verbindingskwaliteit, het aandeel afgeleverde pakketten, de eigen gemiddelden van de bridge voor signaal en kwaliteit, en hoe de Pulse de bridge hoort. |
| Verbonden | Aan zolang de Pulse binnen de ingestelde tijd een pakket heeft geleverd. De seconden sinds zijn laatste pakket, de tellers van de meteruitlezingen, of hij is gekoppeld, hoe hij de meter uitleest en hoeveel berichten hij heeft verzonden, zijn attributen. |
| Firmware | Up-to-date, of de bridge geeft een update door aan de Pulse. De geïnstalleerde versie en de eigen aanduiding van de bridge ervoor zijn attributen. |
| Laatste opstart | Wanneer de Pulse voor het laatst is opgestart - vastgehouden zoals die van de bridge. |
| Batterij vervangen | De dag waarop de batterijen van de Pulse voor het laatst zijn vervangen - niets op de bridge weet dat, dus je stelt het zelf in, en het blijft bewaard over herstarts heen. De batterijgrafiek van de kaart begint op die dag. |
| Niet verbonden na, Batterij laag onder, Batterij kritiek onder, Radiosignaal zwak onder, Radiosignaal kritiek onder | De [opties](../options/) van de Pulse als configuratie-entiteiten: dezelfde instellingen als het optievenster, meteen overgenomen. Eén waarde voor de bridge, dus bij meerdere Pulses toont en zet de entiteit van elk diezelfde waarde. De sensoren Verbonden en Status en elke kaart richten zich ernaar. |

Het apparaat draagt de firmwareversie en de EUI van de Pulse.
