---
title: "The visual editor"
description: "Every setting of the card's visual editor."
---

The editor is the one the [Annuals](https://github.com/somansch/annuals) and [TomTom](https://github.com/somansch/tomtom) cards have, with the same freedom: what the card shows and how every element of it is drawn - colour, font, size, symbol, background - is set in the visual editor, no YAML and no card-mod required. Two panels, of two and three tabs. Every field carries an **i** describing it, and the editor writes only what differs from the default, so a card configured entirely in the interface stays short in YAML.

## Settings

- **General** - the bridge, the format, the Tibber symbol (and whether a click on it opens the bridge's web page), the title, the subtitle, the status pill and the refresh button, each on its own switch, and the **tap action**: by default every part of the card opens its own entity; any other action - more info, navigate, URL, perform action, toggle, nothing - makes the whole card one tap area, with the refresh button and the Tibber symbol's link to the bridge keeping their own.
- **Content** - only what the chosen format draws, and the **status texts**: the pill's text for each state of the Status sensor - in Minimal the line's tooltip - "All OK" by default, with `{value}` for the figure and `{time}` for how long in a text of your own.

## Layout

- **General** - the card background, and the colours for fine, warning, problem and unknown that every state is drawn in.
- **Colours and fonts** - the colour and font of every text the card draws right now. The status pill, the lights' headings, the battery's heading and the details' headings start in capitals, the subtitle and the lights' explanations in italics.
- **Symbols** - the Tibber symbol and its size, the refresh button's symbol, colour and size, and a symbol per state, each with its own colour and size; a colour set there replaces the status colour in that state:
  - the internet: connected, not connected, unknown;
  - the Wi-Fi and the radio link per range, each row labelled with its range, then no connection and unknown;
  - the connection line between the route's parts in Route and Minimal: its thickness, its opacity and a colour per state of the link;
  - the battery per range, then USB power and unknown, and the battery graph's line: its thickness and a colour per range;
  - the bridge and the Pulse per state of their light, as the minimal line shows them, and the size of their drawings in Route and Device.

Weak or low and critical follow the thresholds in the integration's [options](../options/); above them the links go up in three fixed steps of 10 dB - two, three and four bars by default, the alert bars for weak and critical - and the battery in steps of ten per cent, from `mdi:battery-10` up to `mdi:battery`, with `mdi:battery-20` for low and `mdi:battery-alert-variant-outline` for critical.
