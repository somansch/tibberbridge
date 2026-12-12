---
title: "Der visuelle Editor"
description: "Jede Einstellung im visuellen Editor der Karte."
---

Der Editor ist derselbe wie bei den Karten von [Annuals](https://github.com/somansch/annuals) und [TomTom](https://github.com/somansch/tomtom), mit derselben Freiheit: Was die Karte zeigt und wie jedes ihrer Elemente gezeichnet wird - Farbe, Schrift, Größe, Symbol, Hintergrund -, stellst du im visuellen Editor ein, ohne YAML und ohne card-mod. Zwei Bereiche, mit zwei und drei Reitern. Jedes Feld hat ein **i**, das es beschreibt, und der Editor schreibt nur, was von der Vorgabe abweicht, sodass eine Karte, die ganz in der Oberfläche eingerichtet wurde, im YAML kurz bleibt.

## Einstellungen

- **Allgemein** - die Bridge, das Format, das Tibber-Symbol (und ob ein Klick darauf die Weboberfläche der Bridge öffnet), der Titel, der Untertitel, die Status-Pille und der Aktualisieren-Knopf, jeweils mit eigenem Schalter, und die **Klick-Aktion**: In der Vorgabe öffnet jeder Teil der Karte seine eigene Entität; jede andere Aktion - Detailansicht, Navigieren, URL, Aktion ausführen, Umschalten, Nichts - macht die ganze Karte zu einer Tippfläche, wobei der Aktualisieren-Knopf und der Link des Tibber-Symbols zur Bridge ihre eigene behalten.
- **Inhalt** - nur was das gewählte Format zeichnet, und die **Statustexte**: der Text der Pille für jeden Zustand des Status-Sensors - in Minimal der Tooltip der Zeile -, in der Vorgabe „Alles OK“, mit `{value}` für den Wert und `{time}` für die Dauer in einem eigenen Text.

## Layout

- **Allgemein** - der Kartenhintergrund und die Farben für Alles in Ordnung, Warnung, Problem und Unbekannt, in denen jeder Zustand gezeichnet wird.
- **Farben und Schriften** - die Farbe und die Schrift jedes Textes, den die Karte gerade zeichnet. Die Status-Pille, die Überschriften der Lichter, die Überschrift der Batterie und die Überschriften der Details beginnen in Großbuchstaben, der Untertitel und die Erklärungen der Lichter kursiv.
- **Symbole** - das Tibber-Symbol und seine Größe, Symbol, Farbe und Größe des Aktualisieren-Knopfs, und ein Symbol je Zustand, jedes mit eigener Farbe und Größe; eine dort gesetzte Farbe ersetzt in diesem Zustand die Statusfarbe:
  - das Internet: verbunden, nicht verbunden, unbekannt;
  - das WLAN und die Funkverbindung je Bereich, jede Zeile mit ihrem Bereich beschriftet, dann keine Verbindung und unbekannt;
  - die Verbindungslinie zwischen den Teilen der Strecke in Strecke und Minimal: ihre Stärke, ihre Deckkraft und eine Farbe je Zustand der Verbindung;
  - die Batterie je Bereich, dann USB-Strom und unbekannt, und die Linie des Batteriegraphen: ihre Stärke und eine Farbe je Bereich;
  - die Bridge und der Pulse je Zustand ihres Lichts, wie die Minimalzeile sie zeigt, und die Größe ihrer Bilder in Strecke und Gerät.

Schwach und kritisch folgen den Schwellen in den [Optionen](../options/) der Integration; darüber steigen die Verbindungen in drei festen Stufen zu 10 dB - in der Vorgabe zwei, drei und vier Balken, die Warnbalken für schwach und kritisch - und die Batterie in Stufen zu zehn Prozent, von `mdi:battery-10` bis `mdi:battery`, mit `mdi:battery-20` für schwach und `mdi:battery-alert-variant-outline` für kritisch.
