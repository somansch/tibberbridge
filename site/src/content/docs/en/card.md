---
title: "The dashboard card"
description: "The card that comes with the integration: its three formats and what it draws."
---

![The Tibber Bridge card in its three formats and with its optional blocks: the route from the internet over the bridge to the Pulse, the two devices side by side, the one-line minimal format, and the status tiles, the battery's course and the details](/tibberbridge/docs/tibberbridge-overview.gif)

The integration serves its own dashboard card: nothing to download, no resource to register. **Add card → Tibber Bridge** and pick the bridge.

Every figure on the card is read from the [entities](../entities/), so the card always shows what the entities show, a state set by hand under **Developer tools → States** included. An entity that is disabled falls back on the figure the integration polled.

## Formats

Three formats, chosen under **Settings → General → Format**:

| Format | What it shows |
|---|---|
| Route (default) | The way the data takes, left to right: Home Assistant's internet symbol (green while the bridge reaches the Tibber server), the Wi-Fi with Home Assistant's signal bars and its figure in dBm, the bridge, the 868 MHz radio link with its own bars, and each Pulse IR - and under them what each device's light means. |
| Device | The bridge and each Pulse IR side by side, drawn larger, each with what its light means under it. |
| Minimal | One line: the Tibber symbol, the name, and the route's states as coloured symbols - internet, Wi-Fi bars, bridge, radio bars, Pulse - with the battery at the end. Each symbol says its state on hover; the line's tooltip says what is wrong. |

In Route and Minimal each of the route's five parts - internet, Wi-Fi, bridge, radio link, Pulse - has its own switch under **Content**; a connection whose symbol is off stays as a bare line. **Show the extra figures** takes away the words and figures beside the symbols - Internet, the signals in dBm, the battery's percentage. Minimal starts without the title. Route and Device take more blocks: what the lights mean (on), the status tiles, the battery with its course and the details (off).

## What it shows

**The bars** go by the Wi-Fi and radio thresholds in the integration's [options](../options/): three fixed steps of 10 dB above the weak one, then the alert bars in the warning colour below the weak one and in the problem colour below the critical one; a link without a signal is drawn dashed.

**The bridge** is drawn as it looks, its LED ring in the colour and rhythm the bridge shows now, as the Tibber manual explains them: blue in normal operation, orange blinking during a firmware update, white while it starts, red and yellow blinking when the Tibber server cannot be reached. The state is read off the bridge's own status. The manual's green signals belong to pairing, while the bridge is not on the network, and without Wi-Fi it does not answer at all; both read as not reachable, with the ring drawn unknown.

**The Pulse IR** is drawn the same way, with its battery symbol and the percentage on its housing, and its one white LED in the blink pattern the manual gives: short blinks while it sends data, as often as it did in its last report; a steady light when it is not paired yet; three blinks every ten seconds when the bridge hears nothing from it; four every ten seconds when it gets no data from the meter; two a second while it looks for the meter; no light with the battery at empty. A Pulse of another kind is not drawn.

**The battery** is shown with a symbol per range on the Pulse and in the minimal line - in steps of ten per cent above the warning threshold, then low and critical, each of your choosing under **Layout → Symbols** - and the plug on USB power. The symbol and the percentage turn yellow below the warning threshold (40 %, 2.9 V) and red below the critical one (20 %, 2.7 V), both [options](../options/) of the integration, so the Status sensor and every card go by the same figures.

**The battery block** shows the percentage, the voltage and the battery's course as a graph on a fixed scale from 0 to 100 %, from the day in the Pulse's **Battery changed** to now - without that date, the last 30 days. Its line runs in the fine colour above the warning threshold and shades over the warning colour into the problem colour below the critical one; a dot in the present level's colour ends it. The figures are the hourly means Home Assistant keeps in its long-term statistics, and daily ones over more than 45 days, so the graph reaches back further than the recorder's history.
