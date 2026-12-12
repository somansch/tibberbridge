---
title: "Blueprint: Status Alerts"
description: "Automationsblueprinten som följer med integrationen: aviseringar när statusen ändras, och en daglig rapport."
---

En färdig [blueprint](https://github.com/somansch/tibberbridge/blob/main/custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) för en automation som bygger på Status-sensorn, utan att du behöver skriva någon YAML. Dess fält är på engelska: Home Assistant översätter inte blueprints.

**Den följer med integrationen.** Efter en omstart väntar den under **Inställningar**, bland blueprinterna i avsnittet för automationer och scener (**Automations & Scenes → Blueprints** på engelska), och att skapa en automation från den (**Create automation**) är allt som återstår att göra. En version som ändrar blueprinten har med sig den nya, så länge din kopia är oförändrad. En kopia som du har redigerat lämnas i fred; ta bort den och starta om för att få den nya.

[![Öppna din Home Assistant-instans och visa dialogrutan för blueprintimport med en viss blueprint ifylld.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

Knappen importerar i stället blueprinten direkt från GitHub. När integrationen är installerad behöver du den inte: dess kopia hamnar i `config/blueprints/automation/somansch/`, dyker upp en andra gång i listan och hålls inte uppdaterad av integrationen.

- **Aviseringar direkt, en per ändring.** Ett meddelande när statusen lämnar ”Allt bra” och förblir så under en väntetid - fem minuter om inget annat ställs in, så ett kort Wi-Fi-avbrott eller en omstart av Bridgen säger ingenting - och ett när allt är bra igen, bara om problemet rapporterades - oavsett vilka tillstånd den gick igenom på vägen. Aldrig direkt efter en omstart. Ett tidsfönster håller den tyst på natten; ett problem som fortfarande kvarstår när fönstret öppnas rapporteras då, och likaså ett ”bra igen” som hamnade utanför det.
- **”Bra igen” ersätter aviseringen** på telefonen och i aviseringsklockan, i stället för att stå bredvid den.
- **Vad som rapporteras:** bara problem, eller även varningar - ett lågt batteri, en svag Wi-Fi- eller radiosignal, en firmwareuppdatering - och varje tillstånd kan utelämnas för sig. En svag signal och en uppdatering utelämnas tills du lägger till dem: en signal nära sin gräns kommer och går. Gränserna är integrationens egna, samma som Status-sensorn och kortet rättar sig efter.
- **Daglig rapport**, avstängd tills du slår på den: vid ett klockslag, statusen för varje Bridge och, för varje Pulse, dess batteri, spänning, temperatur och radiolänk - bara medan något är fel som ”What is reported” (vad som rapporteras) släpper igenom, om du inte vill ha den varje dag.
- **Avisera var som helst**: push via Companion App, aviseringsklockan och en dashboardhjälpare, text-till-tal, och allt annat med den vanliga åtgärdsredigeraren.
- **Anpassningsbar text.** `{{ status }}` är det som sensorn säger på ditt språk; den dagliga rapporten går själv igenom `bridges` och deras `pulses`.

![Blueprinten Status Alerts: Status-sensorn att välja, sedan avsnitt för aviseringar direkt, vad som rapporteras, den dagliga rapporten, aviseringstexten, mobil push, aviseringar, text-till-tal och egna åtgärder](../../../assets/docs/tibberbridge-blueprint.png)
