---
title: "Blueprint: Status Alerts"
description: "De automatiseringsblueprint die bij de integratie hoort: meldingen wanneer de status verandert, en een dagelijks rapport."
---

Een kant-en-klare [blueprint](https://github.com/somansch/tibberbridge/blob/main/custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) voor een automatisering op de Status-sensor, zonder zelf YAML te schrijven. De velden zijn in het Engels: Home Assistant vertaalt blueprints niet.

**Hij wordt met de integratie meegeleverd.** Na een herstart staat hij klaar onder **Instellingen → Automations & Scenes → Blueprints** (de blueprints bij de automatiseringen en scènes), en **Create automation** (een automatisering aanmaken) is alles wat je nog hoeft te doen. Een release die de blueprint wijzigt, brengt de nieuwe versie mee, zolang jouw kopie ongewijzigd is. Een kopie die je hebt bewerkt, wordt met rust gelaten; verwijder hem en herstart om de nieuwe te krijgen.

[![Open je Home Assistant-instantie en toon het importvenster voor blueprints met een bepaalde blueprint al ingevuld.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

De knop importeert de blueprint in plaats daarvan rechtstreeks van GitHub. Met de integratie geïnstalleerd heb je hem niet nodig: die kopie komt in `config/blueprints/automation/somansch/` terecht, verschijnt een tweede keer in de lijst en wordt niet door de integratie bijgehouden.

- **Live meldingen, één per verandering.** Eén bericht wanneer de status "Alles in orde" verlaat en dat een wachttijd lang zo blijft - vijf minuten, tenzij anders ingesteld, zodat een korte wifi-hapering of een herstart van de bridge niets meldt - en één wanneer het weer in orde is, alleen als het probleem is gemeld - welke toestanden hij onderweg ook heeft doorlopen. Nooit direct na een herstart. Een tijdvenster houdt het 's nachts stil; een probleem dat er nog is wanneer het venster opengaat, wordt dan gemeld, en dat geldt ook voor een "weer in orde" dat erbuiten viel.
- **"Weer in orde" vervangt de melding** op de telefoon en in de meldingenbel, in plaats van ernaast te staan.
- **Wat er wordt gemeld:** alleen problemen, of ook waarschuwingen - een lage batterij, een zwak wifi- of radiosignaal, een firmware-update - en elke toestand kan afzonderlijk worden weggelaten. Een zwak signaal en een update blijven weg tot je ze toevoegt: een signaal dicht bij zijn drempel komt en gaat. De drempels zijn die van de integratie zelf, dezelfde waar de Status-sensor en de kaart zich naar richten.
- **Dagelijks rapport**, uit tenzij je het aanzet: op een tijdstip van de dag de status van elke bridge en, voor elke Pulse, de batterij, de spanning, de temperatuur en de radioverbinding - alleen zolang er iets mis is dat "What is reported" (wat er wordt gemeld) doorlaat, tenzij je het elke dag wilt.
- **Melden waar je maar wilt**: push via de Companion App, de meldingenbel en een dashboardhelper, tekst-naar-spraak, en al het andere met de gewone actie-editor.
- **Aanpasbare tekst.** `{{ status }}` is wat de sensor in jouw taal zegt; het dagelijkse rapport loopt zelf door `bridges` en hun `pulses`.

![De blueprint Status Alerts: de Status-sensor om te kiezen, daarna onderdelen voor live meldingen, wat er wordt gemeld, het dagelijkse rapport, de meldingstekst, mobiele push, meldingen, tekst-naar-spraak en eigen acties](../../../assets/docs/tibberbridge-blueprint.png)
