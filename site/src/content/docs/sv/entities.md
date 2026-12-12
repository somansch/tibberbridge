---
title: "Entiteter"
description: "Alla entiteter som integrationen skapar för Bridgen och för varje Pulse, med deras attribut."
---

Integrationen lägger till två slags enheter: Bridgen, och en för varje Pulse som är ihopparad med den. En Pulse som paras ihop senare får sin enhet och sina entiteter vid nästa avfrågning. Entiteterna får namn på det språk som din Home Assistant använder.

Pulse-enheterna sparas tillsammans med posten, så alla entiteter finns på plats när Home Assistant startar medan Bridgen inte svarar: Status och Online säger att det är så, de övriga är otillgängliga tills den är tillbaka.

## Bridgen

| Entitet | Vad den är |
|---|---|
| Status | Det som kortets statusbricka säger, som entitet: `ok` så länge allt är bra, annars det första som är fel - `bridge_offline`, `auth_failed` (Bridgen svarar och avvisar användarnamnet eller lösenordet; Home Assistant frågar efter dem igen), `cloud_offline`, `pulse_disconnected`, `no_meter_data` (en ansluten Pulse vars senaste rapport inte innehöll någon giltig avläsning från mätaren - läshuvudet sitter inte över mätarens optiska port, eller så letar Pulse fortfarande efter den), sedan det som är kritiskt (`battery_critical`, `wifi_critical`, `radio_critical`) före det som bara är svagt (`battery_low`, `wifi_weak`, `radio_weak`), och sist `updating`. `level` visar `ok`, `warn` eller `bad`; `pulse`, `battery` och `signal` anger vilken Pulse det gäller, dess laddning och signalen i dBm när statusen handlar om en sådan. `problem_since` är tidpunkten då statusen lämnade `ok`, och `episode` listar de tillstånd den har gått igenom sedan dess - eller, tillbaka på `ok`, det senaste problemets tillstånd - vart och ett med sin `start` och sitt `end`; `levels` anger vad som är svagt (`warn`) eller kritiskt (`bad`) just nu, per länk och per batteri. Förblir tillgänglig medan Bridgen inte svarar. Se [Egna automationer](../automations/). |
| Online | På medan Bridgen svarar - även när den svarar genom att avvisa inloggningsuppgifterna, vilket Status då säger. Förblir tillgänglig när den inte svarar. Adressen som den tillfrågas på är attributet `host`. |
| Molnanslutning | Bridgens MQTT-länk till Tibber, genom vilken avläsningarna når appen och den officiella integrationen. Bridgens `pairing_status` är ett attribut. |
| Firmware | Aktuell, eller så installeras en uppdatering. De installerade ESP- och EFR-versionerna är attribut. |
| Wi-Fi-signal | I dBm, med attribut för om Bridgen är ansluten till Wi-Fi, SSID, IP-adressen och åtkomstpunkten. |
| Senaste start | När Bridgen senast startade. Räknas fram ur dess drifttid och hålls stilla: den ändras när Bridgen startar om, inte vid varje avfrågning eller omstart av Home Assistant. |
| Wi-Fi svagt under, Wi-Fi kritiskt under | Bridgens två [alternativ](../options/) som konfigurationsentiteter: samma inställningar som i alternativdialogen, och de börjar gälla direkt. Status-sensorn och alla kort rättar sig efter dem. |

## Varje Pulse

| Entitet | Vad den är |
|---|---|
| Batteri | En uppskattning: en rät linje från 2,5 V (tomt) till 3,5 V (fullt), procent = (spänning - 2,5 V) / (3,5 V - 2,5 V) x 100, avrundat och hållet mellan 0 och 100 - 3,47 V ger 97 %, 2,9 V ger 40 %. Attributen `voltage`, `empty_at` och `full_at` innehåller det som värdet räknas fram ur. Ingen av batterityperna laddas ur längs en rät linje: litiumbatterierna som Tibber rekommenderar börjar på ungefär 3,6 V och ligger kvar på 100 % ett tag, håller spänningen under större delen av sin livslängd och faller mot slutet; alkaliska batterier sjunker stadigt. Se värdet som en grov mätare, och spänningen som själva mätvärdet. |
| Batterispänning | Mätvärdet. Pulse IR drivs av två AA-batterier. Tibber rekommenderar litiumbatterier: ungefär 3,6 V som nya, de håller spänningen under större delen av sin livslängd och faller mot slutet; specifikationen för Pulse CT anger 2,5 V som dess lägsta. Rapporteras av Pulse högst var femte minut, ofta mer sällan; `reported_at` säger när, och `usb_power` om den då drevs via USB. |
| USB-ström | På medan Pulse drivs via USB i stället för av batterierna. |
| Temperatur | Inuti Pulse. |
| Radiosignal | Hur Bridgen hör Pulse över 868 MHz-länken, med attribut för länkkvaliteten, andelen levererade paket, Bridgens egna medelvärden för signal och kvalitet, och hur Pulse hör Bridgen. |
| Ansluten | På medan Pulse har levererat ett paket inom den inställda tiden. Sekunderna sedan dess senaste paket, räknarna för mätaravläsningar, om den är ihopparad, hur den läser mätaren och hur många meddelanden den har skickat är attribut. |
| Firmware | Aktuell, eller så skickar Bridgen vidare en uppdatering till Pulse. Den installerade versionen och Bridgens egen beteckning för läget är attribut. |
| Senaste start | När Pulse senast startade - hålls stilla på samma sätt som Bridgens. |
| Batteri bytt | Dagen då batterierna i Pulse senast byttes - ingenting på Bridgen känner till den, så du anger den själv, och den sparas över omstarter. Kortets batterigraf börjar den dagen. |
| Frånkopplad efter, Batteri lågt under, Batteri kritiskt under, Radiosignal svag under, Radiosignal kritisk under | [Alternativen](../options/) för Pulse som konfigurationsentiteter: samma inställningar som i alternativdialogen, och de börjar gälla direkt. Det är ett värde för hela Bridgen, så med flera Pulse-enheter visar och ställer vars och ens entitet in samma värde. Sensorerna Ansluten och Status och alla kort rättar sig efter dem. |

Enheten har Pulse-enhetens firmwareversion och EUI.
