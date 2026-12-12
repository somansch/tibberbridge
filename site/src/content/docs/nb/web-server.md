---
title: "Slå på webserveren"
description: "Slå på Tibber Bridges egen webserver, som integrasjonen leser fra, og fastvaren den trenger."
---

Tibber leverer bridgen med webserveren slått av. Én gang, og den blir stående på:

1. Sett bridgen i tilgangspunktmodus (trekk den ut, sett den inn, trekk den ut igjen etter ett eller to sekunder, sett den inn; LED-en blir grønn) og koble deg til Wi-Fi-nettverket **Tibber Bridge**. Passordet er de ni tegnene som står trykt på bridgen.
2. Åpne http://10.133.70.1/ og logg inn med brukernavnet `admin` og det samme passordet.
3. Under **Params** setter du `webserver_force_enable` til true og trykker på **Store params to flash**.
4. Sett bridgen inn igjen. Den er tilbake på Wi-Fi-et ditt, og webserveren svarer på bridgens IP-adresse.

## Fastvare

Stiene denne integrasjonen leser (`/status.json`, `/nodes.json`, `/node_metrics.json` - og `/params.json` én gang, for bridgens navn og MAC-adresse), er de som bridgens fastvare fra 2025 og 2026 har. Eldre fastvare leverte `/nodes/<id>/metrics` i stedet; hvis bridgen din fortsatt gjør det, oppdaterer du den først gjennom Tibber-appen.
