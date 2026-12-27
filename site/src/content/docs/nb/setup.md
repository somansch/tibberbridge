---
title: "Oppsett"
description: "Legge til bridgen i Home Assistant, logge på med et API-token, dagen batteriene ble byttet, og endre adressen eller påloggingen senere."
---

## Legge til bridgen

Gå til **Innstillinger → Enheter og tjenester**. Home Assistant finner bridgen i nettverket ditt av seg selv og viser den blant de oppdagede enhetene (**Discovered** på engelsk): velg å legge den til (**Add**), og logg så på med et API-token fra bridgens nettside, eller med brukernavnet `admin` og passordet som står trykt på bridgen. Eller velg **Legg til integrasjon** og søk etter «Tibber Bridge» - adressen til en bridge som ble funnet i nettverket, er fylt inn og kan endres.

Kryss av for **Les målerverdier** for å få [målerens egne verdier](../entities/#måleren) som entiteter også. Det er av som standard og kan slås på senere i [alternativene](../options/#måler).

## Logge på med et API-token

Bridgens fastvare fra desember 2026 (2064) kan utstede API-tokener. På bridgens nettside, under **API tokens**, oppretter du et med rettighetene `auth` og `stream` og kopierer det - det vises bare én gang. Skrevet inn i tokenfeltet tar det plassen til brukernavnet og passordet, og integrasjonen lagrer da ikke noe passord. `auth` åpner det integrasjonen spør etter, `stream` sanntidskanalen målerverdiene kommer over. På en bridge der nettsiden ikke har API-tokener, logger du på med brukernavnet og passordet.

## Dagen batteriene ble byttet

Angi dagen du sist byttet batteriene i Pulsen, i entiteten **Batteri byttet**; kortets batterigraf starter på den.

## Endre adressen eller påloggingen

Menypunktet for å konfigurere på nytt (**Reconfigure** på engelsk) i ⋮-menyen til integrasjonens oppføring endrer bridgens adresse og påloggingen: et API-token, eller brukernavnet og passordet. Feltene er fylt ut med det som er lagret - token og passord skjult, med et øye som viser dem - og bridgen blir spurt før noe lagres, så en skrivefeil avvises med en gang. En adresse der en annen bridge svarer, avvises også; sett den opp som en ny oppføring.

En bridge som får en annen adresse av ruteren, trenger ikke noe av dette. Den melder seg i nettverket, Home Assistant finner den på den nye adressen, og oppføringen tar over adressen og kobler til igjen. Det gjelder en oppføring som er satt opp med en IP-adresse; et navn du har skrevet inn - bridgens eget `.local`-navn, eller et fra ruteren din - blir stående som det er, siden det fører til bridgen uansett hvor den er.

Å finne bridgen, ved oppsett og etter en flytting, krever Home Assistants nettverksoppdagelse (zeroconf, en del av standardkonfigurasjonen) og at bridgen er i samme nettverk som Home Assistant. Uten det skriver du inn adressen for hånd.
