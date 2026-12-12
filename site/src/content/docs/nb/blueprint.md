---
title: "Blueprint: Status Alerts"
description: "Automasjons-blueprinten som følger med integrasjonen: varsler når statusen endres, og en daglig rapport."
---

En ferdig [blueprint](https://github.com/somansch/tibberbridge/blob/main/custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) for en automasjon, bygget på Status-sensoren, uten at du skriver noe YAML. Feltene er på engelsk: Home Assistant oversetter ikke blueprinter.

**Den følger med integrasjonen.** Etter en omstart ligger den klar i Home Assistants innstillinger, i blueprint-oversikten under automasjoner og scener (på engelsk **Settings → Automations & Scenes → Blueprints**), og å opprette en automasjon fra den (**Create automation**) er alt som gjenstår. En utgivelse som endrer blueprinten, har med seg den nye versjonen, så lenge kopien din er uendret. En kopi du har redigert, får stå i fred; slett den og start på nytt for å få den nye.

[![Åpne Home Assistant-instansen din og vis dialogen for import av blueprint med en bestemt blueprint fylt inn.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

Knappen importerer i stedet blueprinten rett fra GitHub. Med integrasjonen installert trenger du den ikke: kopien fra knappen havner i `config/blueprints/automation/somansch/`, dukker opp en gang til i listen, og holdes ikke oppdatert av integrasjonen.

- **Direktevarsler, én gang per endring.** Én melding når statusen forlater «Alt i orden» og blir slik i en ventetid - fem minutter hvis ikke annet er satt, så en kort Wi-Fi-hikke eller en omstart av bridgen sier ingenting - og én når alt er i orden igjen, bare hvis problemet ble meldt - uansett hvilke tilstander den gikk gjennom underveis. Aldri rett etter en omstart. Et tidsvindu holder den stille om natten; et problem som fortsatt står når vinduet åpner, meldes da, og det samme gjelder et «i orden igjen» som falt utenfor det.
- **«I orden igjen» erstatter varselet** på telefonen og i varselbjellen, i stedet for å stå ved siden av det.
- **Hva som meldes:** bare problemer, eller advarsler også - et lavt batteri, et svakt Wi-Fi- eller radiosignal, en fastvareoppdatering - og hver tilstand kan utelates for seg. Et svakt signal og en oppdatering er utelatt til du legger dem til: et signal nær terskelen kommer og går. Tersklene er integrasjonens egne, de samme som Status-sensoren og kortet retter seg etter.
- **Daglig rapport**, av til du slår den på: på et klokkeslett, statusen til hver bridge og, for hver Pulse, batteriet, spenningen, temperaturen og radioforbindelsen - bare så lenge noe er galt som «Hva som meldes» slipper gjennom, med mindre du vil ha den hver dag.
- **Varsle hvor som helst**: push via Companion App, varselbjellen og en dashbordhjelper, tekst-til-tale, og alt annet med den vanlige handlingseditoren.
- **Tekst du kan tilpasse.** `{{ status }}` er det sensoren sier på språket ditt; den daglige rapporten går selv gjennom `bridges` og deres `pulses`.

![Blueprinten Status Alerts: Status-sensoren som skal velges, deretter seksjoner for direktevarsler, hva som meldes, den daglige rapporten, varselteksten, mobilpush, varsler, tekst-til-tale og egne handlinger](../../../assets/docs/tibberbridge-blueprint.png)
