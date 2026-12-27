---
title: "Oversikt"
description: "Hva Tibber Bridge-integrasjonen for Home Assistant gjør, hvem den er for, og hurtigstarten."
---

En Home Assistant-integrasjon for selve **Tibber Bridge**: om den er online og har kontakt med Tibber, hvordan det står til med Wi-Fi-et, og, for hver **Tibber Pulse** som er paret med den, **batterispenningen**, temperaturen og radioforbindelsen. Den offisielle Tibber-integrasjonen har ingenting av dette; den leser måleren gjennom Tibbers sky og stopper der. Om du vil, leser integrasjonen også **målerens egne verdier** - effekt, målerstander, spenning og strøm - fra bridgen med noen sekunders mellomrom.

Alt kommer fra bridgen selv, i lokalnettet ditt. Ingenting forlater huset.

Typiske grunner til å bruke den:

- **Bytt batteriene før avlesningene stopper.** Pulse IR går på to AA-batterier, og Tibber sier først fra når de er tomme. Her er spenningen og et anslått batterinivå sensorer, med en varslingsterskel og en kritisk terskel du selv setter, og kortet tegner batteriets forløp siden du sist byttet.
- **Få beskjed med en gang noe svikter.** Bridgen svarer ikke, ingen tilkobling til Tibber, en Pulse bridgen ikke lenger hører, en Pulse som ikke leser noe fra måleren - én [Status-sensor](entities/) sier hva som er galt, og den medfølgende [blueprinten](blueprint/) gjør det om til et pushvarsel, en opplest melding eller det du ellers bruker fra før. Uten YAML.
- **Se hvordan forbindelsene har det.** Bridgens Wi-Fi og Pulsens 868 MHz-radioforbindelse i dBm, hver med terskler som farger kortet og mater Status-sensoren.
- **Les måleren uten skyen.** Slått på i [alternativene](options/#måler) blir målerens effekt, målerstander, spenninger og strømmer til entiteter, sendt av bridgen med noen sekunders mellomrom.
- **Sett det på et dashbord.** [Kortet](card/) følger med integrasjonen: veien dataene tar fra internett via bridgen til Pulsen, begge enhetene tegnet med lysene blinkende slik de ekte gjør.

## Hurtigstart

1. **Opprett et API-token** på bridgens nettside (bridge-fastvare 2064 fra desember 2026 og nyere) - se [Oppsett](setup/#logge-på-med-et-api-token). Vil du heller logge på med brukernavnet og passordet, [slå på bridgens webserver](web-server/) - én gang, den blir stående på.
2. **Installer** via [Marketplace (HACS)](installation/#marketplace-hacs) eller [manuelt](installation/#manuelt).
3. Gå til **Innstillinger → Enheter og tjenester**. Home Assistant finner bridgen i nettverket ditt av seg selv og viser den blant de oppdagede enhetene (**Discovered** på engelsk): velg å legge den til (**Add**), og logg så på med et API-token fra bridgens nettside, eller med brukernavnet `admin` og passordet som står trykt på bridgen. Eller velg **Legg til integrasjon** og søk etter «Tibber Bridge» - adressen til en bridge som ble funnet i nettverket, er fylt inn og kan endres.
4. Sett det på et dashbord: **Legg til kort → Tibber Bridge** gir deg [kortet som følger med integrasjonen](card/).
5. Vil du heller få beskjed enn å slå det opp? Opprett en automasjon fra [blueprinten Status Alerts](blueprint/), som installeres sammen med integrasjonen.
6. Angi dagen du sist byttet batteriene i Pulsen, i entiteten **Batteri byttet**; kortets batterigraf starter på den.

Det er hele oppsettet. De andre sidene går grundigere gjennom de enkelte delene.
