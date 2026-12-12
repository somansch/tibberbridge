---
title: "Alternativer"
description: "Spørreintervallet og tersklene for batteriet, Wi-Fi-et og radioforbindelsen."
---

Du åpner dem med knappen for å konfigurere (**Configure** på engelsk) på integrasjonens oppføring. De ligger i to seksjoner, begge sammenfoldet til du åpner dem.

## Bridge

| Alternativ | Standard | Hva det gjør |
|---|---|---|
| Spørreintervall | 60 s | Hvor ofte bridgen spørres: to små forespørsler per spørring, og én til for hver Pulse. Et nytt intervall gjelder med en gang. |
| Wi-Fi svakt under | -70 dBm | Under denne viser Status-sensoren `wifi_weak`, og kortet viser bridgens Wi-Fi i advarselsfargen. |
| Wi-Fi kritisk under | -80 dBm | Under denne viser Status-sensoren `wifi_critical`, og kortet viser bridgens Wi-Fi i problemfargen. |

## Pulse

| Alternativ | Standard | Hva det gjør |
|---|---|---|
| Regnes som frakoblet etter | 120 s | En Pulse som ikke har levert en pakke på så lang tid, vises som frakoblet. |
| Batteri lavt under | 40 % | Status-sensoren viser `battery_low` så lenge en Pulse på batterier er under denne. 40 % er 2,9 V på den rette linjen [Batteri-sensoren](../entities/) regnes ut etter. |
| Batteri kritisk under | 20 % | Status-sensoren viser `battery_critical` så lenge en Pulse på batterier er under denne. 20 % er 2,7 V; hver 10 % er 0,1 V. |
| Radiosignal svakt under | -85 dBm | Under denne viser Status-sensoren `radio_weak`, og kortet viser en Pulses radioforbindelse i advarselsfargen. 868 MHz-forbindelsen rekker mye lenger enn Wi-Fi ved samme tall. |
| Radiosignal kritisk under | -90 dBm | Under denne viser Status-sensoren `radio_critical`, og kortet viser en Pulses radioforbindelse i problemfargen. |

Alle unntatt spørreintervallet er også tallentiteter, på enheten de gjelder - Wi-Fi-tersklene på bridgen, resten på hver Pulse: en automasjon eller et dashbord kan endre dem, og uansett er det det samme alternativet som settes, og det tas i bruk med en gang uten at oppføringen lastes på nytt. Om en Pulse er tilkoblet, er det sensoren Tilkoblet som avgjør overalt, også på kortet.

## To regler for tersklene

- **Svakt over kritisk.** En terskel for svakt eller lavt må ligge over den kritiske - dialogen og tallentitetene avviser den omvendte rekkefølgen, der den svake tilstanden aldri kunne oppstå.
- **Ikke frem og tilbake ved terskelen.** Et batteri, Wi-Fi-et eller en radioforbindelse som har falt under en terskel, regnes først som over den igjen når verdien er litt høyere: 3 dB for et signal, 2 % for et batteri. Et signal akkurat på terskelen ville ellers endret statusen ved hver spørring. Kortet farger etter samme regel.
