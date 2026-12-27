---
title: "Setup"
description: "Adding the bridge to Home Assistant, signing in with an API token, the day the batteries were changed, and changing the address or the sign-in later."
---

## Adding the bridge

Go to **Settings → Devices & Services**. Home Assistant finds the bridge on your network by itself and lists it under **Discovered**: **Add**, then sign in with an API token from the bridge's web page, or with the username `admin` and the password printed on the bridge. Or **Add Integration** and search for "Tibber Bridge" - the address of a bridge found on the network is filled in, and can be changed.

Tick **Read meter values** to get the [meter's own values](../entities/#the-meter) as entities too. It is off by default and can be switched on later in the [options](../options/#meter).

## Signing in with an API token

The bridge firmware of December 2026 (2064) can issue API tokens. On the bridge's web page, under **API tokens**, create one with the permissions `auth` and `stream` and copy it - it is shown only once. Entered in the token field, it takes the place of the username and the password, and the integration then stores no password. `auth` opens what the integration polls, `stream` the live channel the meter values come over. A bridge whose web page has no API tokens is signed in to with the username and the password.

## The day the batteries were changed

Set the day you last changed the Pulse's batteries in its **Battery changed** entity; the card's battery graph starts on it.

## Changing the address or the sign-in

**Reconfigure** in the ⋮ menu of the integration's entry changes the bridge's address and the sign-in: an API token, or the username and the password. The fields come filled in with what is stored - token and password hidden, with an eye to show them - and the bridge is asked before anything is saved, so a typo is refused on the spot. An address that answers as a different bridge is refused too; set that one up as a new entry.

A bridge that gets another address from the router does not need any of this. It announces itself on the network, Home Assistant finds it at the new address, and the entry takes the address over and reconnects. That goes for an entry set up with an IP address; a name you typed in - the bridge's own `.local` name, or one from your router - is left as it is, since it leads to the bridge wherever that is.

Finding the bridge, at setup and after a move, needs Home Assistant's network discovery (zeroconf, part of the default configuration) and the bridge in the same network as Home Assistant. Without it, enter the address by hand.
