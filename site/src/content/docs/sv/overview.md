---
title: "Översikt"
description: "Vad Tibber Bridge-integrationen för Home Assistant gör, vem den är till för, och snabbstarten."
---

En Home Assistant-integration för själva **Tibber Bridge**: om den är online och har kontakt med Tibber, hur dess Wi-Fi mår och, för varje **Tibber Pulse** som är ihopparad med den, **batterispänningen**, temperaturen och radiolänken. Den officiella Tibber-integrationen har inget av detta; den läser mätaren via Tibbers moln och stannar där.

Allt kommer från Bridgens egen webbserver i ditt lokala nätverk. Ingenting lämnar huset.

Typiska skäl att använda den:

- **Byt batterierna innan avläsningarna upphör.** Pulse IR drivs av två AA-batterier, och Tibber säger till först när de är slut. Här är spänningen och en uppskattad laddning sensorer, med en varningsgräns och en kritisk gräns som du själv bestämmer, och kortet ritar batteriets förlopp sedan du senast bytte dem.
- **Få veta direkt när något går sönder.** Bridgen svarar inte, ingen anslutning till Tibber, en Pulse som Bridgen inte längre hör, en Pulse som inte läser något från mätaren - en enda [Status-sensor](entities/) säger vad som är fel, och den medföljande [blueprinten](blueprint/) gör det till en pushnotis, ett uppläst meddelande eller vad du nu redan använder. Ingen YAML.
- **Se hur länkarna mår.** Bridgens Wi-Fi och 868 MHz-radiolänken till Pulse i dBm, var och en med gränser som färgar kortet och styr Status-sensorn.
- **Lägg det på en dashboard.** [Kortet](card/) följer med integrationen: vägen som datan tar från internet via Bridgen till Pulse, med båda enheterna ritade och lamporna blinkande precis som på de riktiga.

## Snabbstart

1. **Slå på Bridgens webbserver** - en gång, den förblir påslagen. Se [Slå på webbservern](web-server/).
2. **Installera** via [Marketplace (HACS)](installation/#marketplace-hacs) eller [manuellt](installation/#manuellt), och starta sedan om Home Assistant.
3. Gå till **Inställningar → Enheter och tjänster**. Home Assistant hittar Bridgen i ditt nätverk av sig själv och visar den bland de upptäckta enheterna: lägg till den där, och ange sedan användarnamnet `admin` och lösenordet som är tryckt på Bridgen. Eller välj **Lägg till integration** och sök efter ”Tibber Bridge” - adressen till en Bridge som hittats i nätverket är ifylld, och kan ändras.
4. Lägg det på en dashboard: **Lägg till kort → Tibber Bridge** ger dig [kortet som följer med integrationen](card/).
5. Vill du hellre bli meddelad än behöva titta efter? Skapa en automation från [blueprinten Status Alerts](blueprint/), som installeras tillsammans med integrationen.
6. Ange dagen då du senast bytte batterierna i Pulse i dess entitet **Batteri bytt**; kortets batterigraf börjar den dagen.

Det är hela installationen. De övriga sidorna går djupare in på de enskilda delarna.
