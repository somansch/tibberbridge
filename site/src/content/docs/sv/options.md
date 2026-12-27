---
title: "Alternativ"
description: "Avfrågningsintervallet, gränserna för batteriet, Wi-Fi och radiolänken, batteritypen och mätarvärdena."
---

Valet för att konfigurera (**Configure** på engelska) på integrationens post, i tre avsnitt som alla är hopfällda tills du öppnar dem.

## Bridge

| Alternativ | Standard | Vad det gör |
|---|---|---|
| Avfrågningsintervall | 60 s | Hur ofta Bridgen frågas av: två små förfrågningar per avfrågning, och en till för varje Pulse. Ett nytt intervall gäller direkt. |
| Wi-Fi svagt under | -70 dBm | Under detta visar Status-sensorn `wifi_weak` och kortet visar Bridgens Wi-Fi i varningsfärgen. |
| Wi-Fi kritiskt under | -80 dBm | Under detta visar Status-sensorn `wifi_critical` och kortet visar Bridgens Wi-Fi i problemfärgen. |

## Pulse

| Alternativ | Standard | Vad det gör |
|---|---|---|
| Räknas som frånkopplad efter | 120 s | En Pulse som inte har levererat något paket på så här länge visas som frånkopplad. [Mätarens entiteter](../entities/#mätaren) blir otillgängliga efter lika lång tid utan avläsning. |
| Batterityp | Inte angiven | Typen av celler i Pulse: litium, alkaliska eller laddningsbara NiMH. Inte angiven är laddningen en rät linje från 2,5 V till 3,5 V; med en vald typ följer den typens kurva - se [Batteri-sensorn](../entities/). En inställning för alla Pulse på Bridgen. |
| Batteri lågt under | 40 % | Status-sensorn visar `battery_low` medan en batteridriven Pulse ligger under detta. Utan vald batterityp är 40 % 2,9 V på den räta linje som [Batteri-sensorn](../entities/) räknas fram på. |
| Batteri kritiskt under | 20 % | Status-sensorn visar `battery_critical` medan en batteridriven Pulse ligger under detta. Utan vald batterityp är 20 % 2,7 V; varje 10 % motsvarar 0,1 V. |
| Radiosignal svag under | -85 dBm | Under detta visar Status-sensorn `radio_weak` och kortet visar radiolänken till en Pulse i varningsfärgen. 868 MHz-länken når mycket längre än Wi-Fi vid samma värde. |
| Radiosignal kritisk under | -90 dBm | Under detta visar Status-sensorn `radio_critical` och kortet visar radiolänken till en Pulse i problemfärgen. |

## Mätare

| Alternativ | Standard | Vad det gör |
|---|---|---|
| Läs mätarvärden | av | Öppnar Bridgens livekanal och skapar [mätarens entiteter](../entities/#mätaren) på varje Pulse. Att slå av det igen raderar dessa entiteter, med deras historik och långtidsstatistik - dialogen frågar först och kräver en bock; stänger du den i stället behålls allt. |
| Skriv mätarvärden högst var | 10 s | Mätaren skickar en avläsning med några sekunders mellanrum. Varje entitet skriver ett nytt värde högst så här ofta, vilket håller databasen liten; 0 skriver varje avläsning. |

Gränserna och tiden efter vilken en Pulse räknas som frånkopplad är också nummerentiteter, på den enhet de handlar om - Wi-Fi-gränserna på Bridgen, resten på varje Pulse: en automation eller en dashboard kan ändra dem, och oavsett väg är det samma alternativ som ställs in och som börjar gälla direkt, utan att posten laddas om. Om en Pulse är ansluten avgörs överallt av sensorn Ansluten, även på kortet.

## Två regler för gränserna

- **Svag över kritisk.** En gräns för svagt eller lågt måste ligga över den kritiska - dialogrutan och nummerentiteterna avvisar det omvända, där det svaga tillståndet aldrig skulle kunna inträffa.
- **Inte fram och tillbaka vid gränsen.** Ett batteri, Wi-Fi eller en radiolänk som har sjunkit under en gräns räknas som över den igen först när värdet ligger en bit högre: 3 dB för en signal, 2 % för ett batteri. En signal precis på gränsen skulle annars ändra statusen vid varje avfrågning. Kortet färgar enligt samma regel.
