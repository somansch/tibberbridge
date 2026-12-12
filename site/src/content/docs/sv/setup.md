---
title: "Konfiguration"
description: "Lägga till Bridgen i Home Assistant, dagen då batterierna byttes, och ändra adressen eller lösenordet i efterhand."
---

## Lägga till Bridgen

Gå till **Inställningar → Enheter och tjänster**. Home Assistant hittar Bridgen i ditt nätverk av sig själv och visar den bland de upptäckta enheterna: lägg till den där, och ange sedan användarnamnet `admin` och lösenordet som är tryckt på Bridgen. Eller välj **Lägg till integration** och sök efter ”Tibber Bridge” - adressen till en Bridge som hittats i nätverket är ifylld, och kan ändras.

## Dagen då batterierna byttes

Ange dagen då du senast bytte batterierna i Pulse i dess entitet **Batteri bytt**; kortets batterigraf börjar den dagen.

## Ändra adressen eller lösenordet

Valet för att konfigurera om (**Reconfigure** på engelska) i ⋮-menyn på integrationens post ändrar Bridgens adress, användarnamnet och lösenordet. Fälten är ifyllda med det som är sparat - lösenordet dolt, med ett öga som visar det - och Bridgen tillfrågas innan något sparas, så ett skrivfel avvisas direkt. En adress där en annan Bridge svarar avvisas också; konfigurera den som en ny post.

En Bridge som får en annan adress av routern behöver inget av detta. Den anmäler sig i nätverket, Home Assistant hittar den på den nya adressen, och posten tar över adressen och ansluter igen. Det gäller en post som konfigurerats med en IP-adress; ett namn som du har skrivit in - Bridgens eget `.local`-namn, eller ett från din router - lämnas som det är, eftersom det leder till Bridgen var den än finns.

För att hitta Bridgen, vid konfigurationen och efter en flytt, krävs Home Assistants nätverksupptäckt (zeroconf, en del av standardkonfigurationen) och att Bridgen finns i samma nätverk som Home Assistant. Utan den anger du adressen för hand.
