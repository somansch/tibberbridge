---
title: "Oppsett"
description: "Legge til bridgen i Home Assistant, dagen batteriene ble byttet, og endre adressen eller passordet senere."
---

## Legge til bridgen

Gå til **Innstillinger → Enheter og tjenester**. Home Assistant finner bridgen i nettverket ditt av seg selv og viser den blant de oppdagede enhetene (**Discovered** på engelsk): velg å legge den til (**Add**), og skriv så inn brukernavnet `admin` og passordet som står trykt på bridgen. Eller velg **Legg til integrasjon** og søk etter «Tibber Bridge» - adressen til en bridge som ble funnet i nettverket, er fylt inn og kan endres.

## Dagen batteriene ble byttet

Angi dagen du sist byttet batteriene i Pulsen, i entiteten **Batteri byttet**; kortets batterigraf starter på den.

## Endre adressen eller passordet

Menypunktet for å konfigurere på nytt (**Reconfigure** på engelsk) i ⋮-menyen til integrasjonens oppføring endrer bridgens adresse, brukernavnet og passordet. Feltene er fylt ut med det som er lagret - passordet skjult, med et øye som viser det - og bridgen blir spurt før noe lagres, så en skrivefeil avvises med en gang. En adresse der en annen bridge svarer, avvises også; sett den opp som en ny oppføring.

En bridge som får en annen adresse av ruteren, trenger ikke noe av dette. Den melder seg i nettverket, Home Assistant finner den på den nye adressen, og oppføringen tar over adressen og kobler til igjen. Det gjelder en oppføring som er satt opp med en IP-adresse; et navn du har skrevet inn - bridgens eget `.local`-navn, eller et fra ruteren din - blir stående som det er, siden det fører til bridgen uansett hvor den er.

Å finne bridgen, ved oppsett og etter en flytting, krever Home Assistants nettverksoppdagelse (zeroconf, en del av standardkonfigurasjonen) og at bridgen er i samme nettverk som Home Assistant. Uten det skriver du inn adressen for hånd.
