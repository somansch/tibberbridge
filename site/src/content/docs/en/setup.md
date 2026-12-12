---
title: "Setup"
description: "Adding the bridge to Home Assistant, the day the batteries were changed, and changing the address or the password later."
---

## Adding the bridge

Go to **Settings → Devices & Services**. Home Assistant finds the bridge on your network by itself and lists it under **Discovered**: **Add**, then the username `admin` and the password printed on the bridge. Or **Add Integration** and search for "Tibber Bridge" - the address of a bridge found on the network is filled in, and can be changed.

## The day the batteries were changed

Set the day you last changed the Pulse's batteries in its **Battery changed** entity; the card's battery graph starts on it.

## Changing the address or the password

**Reconfigure** in the ⋮ menu of the integration's entry changes the bridge's address, the username and the password. The fields come filled in with what is stored - the password hidden, with an eye to show it - and the bridge is asked before anything is saved, so a typo is refused on the spot. An address that answers as a different bridge is refused too; set that one up as a new entry.

A bridge that gets another address from the router does not need any of this. It announces itself on the network, Home Assistant finds it at the new address, and the entry takes the address over and reconnects. That goes for an entry set up with an IP address; a name you typed in - the bridge's own `.local` name, or one from your router - is left as it is, since it leads to the bridge wherever that is.

Finding the bridge, at setup and after a move, needs Home Assistant's network discovery (zeroconf, part of the default configuration) and the bridge in the same network as Home Assistant. Without it, enter the address by hand.
