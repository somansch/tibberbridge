/**
 * Tibber Bridge dashboard card.
 *
 * The Tibber Bridge and the Pulse on it, as one card: whether the bridge
 * answers and talks to Tibber, whether the Pulse is on the air, and how
 * its batteries are doing - with their course since they were last
 * changed, out of the statistics Home Assistant keeps for the sensor.
 *
 * The entities carry single figures; the card reads the whole picture
 * from the integration's websocket commands instead - see websocket.py -
 * and the battery read the way Home Assistant shows it, from
 * the battery voltage sensor.
 */
(() => {
  const CARD_TAG = "tibberbridge-card";
  const EDITOR_TAG = `${CARD_TAG}-editor`;
  const DOMAIN = "tibberbridge";

  // Tibber's own colour: the Tibber symbol.
  const BRAND = "#1cb6ca";
  // Two AA cells in the Pulse IR, spent at this voltage - the
  // integration's own threshold: the Pulse goes dark below it.
  const BATTERY_EMPTY = 2.5;
  // The battery's course starts on the day the Pulse's "Battery changed"
  // says; without one, this many days back. Read again after half an hour.
  const BATTERY_HISTORY_DAYS = 30;
  const HISTORY_REFRESH_MS = 30 * 60 * 1000;
  // Over a longer span, one figure a day instead of one an hour.
  const HOURLY_UP_TO_DAYS = 45;

  // ---------------------------------------------------------------- strings
  //
  // Kept here rather than pulled from the integration's own translations: a
  // card renders in the reader's language. English and German for now; the
  // other languages Tibber speaks come with the release.
  const STRINGS = {
    en: {
      title: "Tibber",
      loading: "Loading…",
      noEntry: "No Tibber Bridge entry is set up.",
      entryGone: "The bridge this card shows is no longer set up. Pick one in the card's settings.",
      failed: (e) => `The bridge could not be read: ${e}`,
      refresh: "Poll the bridge now",
      refreshFailed: (e) => `The poll failed: ${e}`,
      // Short in every language: the pill and the subline share the title
      // line with the title, and a long word breaks it onto two lines.
      allFine: "All OK",
      bridgeOffline: (span) => `Bridge not answering for ${span}`,
      bridgeOfflineShort: "Bridge not answering",
      authFailed: "Credentials refused",
      cloudOff: "No connection to Tibber",
      pulseSilent: (span) => `Pulse silent for ${span}`,
      batteryLow: (pct) => `Battery low: ${pct}`,
      batteryCritical: (pct) => `Battery critical: ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi critical: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi weak: ${dbm}`,
      radioCritical: (dbm) => `Radio signal critical: ${dbm}`,
      radioWeak: (dbm) => `Radio signal weak: ${dbm}`,
      liveDown: "Live channel interrupted",
      updating: "Firmware update running",
      tileBridge: "Bridge",
      ledNormal: "Connected to Tibber",
      ledNormalSignal: "Ring blue",
      ledNormalMeaning: "Normal operation: the bridge is on the Wi-Fi and reaches the Tibber server.",
      ledUpdating: "Updating firmware",
      ledUpdatingSignal: "Ring orange, blinking",
      ledUpdatingMeaning: "Leave the bridge plugged in until the ring is blue again.",
      ledStarting: "Starting",
      ledStartingSignal: "Ring white",
      ledStartingMeaning: "The bridge has just started and is connecting.",
      ledNoServer: "Tibber server not reachable",
      ledNoServerSignal: "Ring red and yellow, blinking",
      ledNoServerMeaning: "The bridge is on the Wi-Fi but cannot reach the Tibber server. Restart the bridge and the router; if it stays, pair the bridge again in the Tibber app.",
      ledNoWifi: "No Wi-Fi",
      ledNoWifiSignal: "Ring red and purple, blinking",
      ledNoWifiMeaning: "The bridge cannot connect to the Wi-Fi. Move it closer to the router, or pair it again in the Tibber app if the Wi-Fi settings changed.",
      ledUnknown: "Not reachable",
      ledUnknownSignal: "Ring unknown",
      ledUnknownMeaning: "Home Assistant cannot reach the bridge, so its ring cannot be read: dark without power, red and purple without Wi-Fi.",
      pulseNormal: "Reading the meter",
      pulseNormalSignal: "Short blinks",
      pulseNormalMeaning: "Normal operation: the LED blinks each time the Pulse sends data.",
      pulsePairing: "Ready to pair",
      pulsePairingSignal: "Steady light",
      pulsePairingMeaning: "The Pulse is not paired with the bridge yet. Pair it in the Tibber app.",
      pulseScanning: "Looking for the meter",
      pulseScanningSignal: "2 blinks every second",
      pulseScanningMeaning: "The Pulse is working out how to read the meter.",
      pulseNoMeter: "No data from the meter",
      pulseNoMeterSignal: "4 blinks every 10 seconds",
      pulseNoMeterMeaning: "Adjust the reading head over the meter's optical port. If it stays, reset the Pulse.",
      pulseNoBridge: "No connection to the bridge",
      pulseNoBridgeSignal: "3 blinks every 10 seconds",
      pulseNoBridgeMeaning: "The bridge hears nothing from the Pulse. Move the two closer or restart both; if it stays, reset the Pulse.",
      pulseDark: "Battery empty",
      pulseDarkSignal: "No light",
      pulseDarkMeaning: "Replace the batteries.",
      pulseUnknown: "Unknown",
      pulseUnknownSignal: "LED unknown",
      pulseUnknownMeaning: "Home Assistant cannot reach the bridge, so nothing is known about the Pulse.",
      sceneInternet: "Internet",
      tileCloud: "Cloud",
      tilePulse: "Pulse",
      notConnected: "Not connected",
      noPacket: (span) => `No packet for ${span}`,
      wifi: "Wi-Fi",
      mqtt: "MQTT",
      lqi: "LQI",
      battery: "Battery",
      usbPower: "USB power",
      lastPacket: (span) => `Sent ${span} ago`,
      pulses: (n) => `${n} Pulses`,
      detWifi: "Wi-Fi signal",
      detRadio: "Radio signal",
      detTemperature: "Temperature",
      detFirmware: "Firmware",
      detFwStatus: "Firmware status",
      detLastBoot: "Last boot",
      detReported: "Battery & temperature measured",
      detReadings: "Meter readings",
      readings: (ok, bad) => `${ok} valid · ${bad} invalid`,
      upToDate: "up to date",
      fwUpdating: "update running",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 day" : `${n} days`),
      ago: (span) => `${span} ago`,
      now: "now",
      // ---- editor
      edPanelSettings: "Settings",
      edPanelSettingsDesc: "General and content",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "General, colours and fonts, symbols",
      edGroupGeneral: "General",
      edGroupContent: "Content",
      edGroupFonts: "Colours and fonts",
      edGroupSymbols: "Symbols",
      edEntry: "Bridge",
      edEntryHelp: "Which bridge the card shows. Empty takes the first one.",
      edLayout: "Format",
      edLayoutHelp: "Route: the way the data takes, from the internet over the bridge to the Pulse. Device: the bridge and the Pulse side by side. Minimal: one line with the route's states as coloured symbols. Route and Device take more blocks under Content.",
      layoutDevice: "Device",
      layoutRoute: "Route",
      layoutMinimal: "Minimal",
      edTitle: "Card title",
      edTitleHelp: "Empty shows the entry's name.",
      edHideTitle: "Hide",
      edHideTitleHelp: "Hide the title, even when one is set above. Everything else on the title line stays.",
      edShowIcon: "Show the Tibber symbol",
      edShowIconHelp: "The Tibber symbol at the start of the title line.",
      edShowSubline: "Show the subtitle",
      edShowSublineHelp: "When the Pulse last sent, under the title.",
      edShowPill: "Show the status",
      edShowPillHelp: "The pill with the overall state: All OK, or what is wrong.",
      edShowRefresh: "Show the refresh button",
      edShowRefreshHelp: "Polls the bridge right away instead of waiting for the next poll.",
      edTapAction: "Tap action",
      edTapActionHelp: "What a tap on the card does. Default: every part opens its own entity. Any other action makes the whole card one tap area; the refresh button and the Tibber symbol's link to the bridge keep their own. More info without an entity of its own takes the Status sensor.",
      edOpenUi: "Tibber symbol opens the bridge",
      edOpenUiHelp: "A click on the Tibber symbol opens the bridge's own web page in a new tab.",
      edBlockShow: "Blocks",
      edBlockShowHelp: "What the card is made of, top to bottom.",
      edShowBridge: "The bridge",
      edShowBridgeHelp: "The bridge drawn as it looks, its LED ring in the colour and rhythm it shows now - as the Tibber manual explains them.",
      edShowPulse: "The Pulse",
      edShowPulseHelp: "Each Pulse IR drawn as it looks, Home Assistant's battery symbol on its housing and its LED in the blink pattern it shows now - as the Tibber manual explains them.",
      edBlockRoute: "Route",
      edBlockRouteHelp: "The five parts of the route, left to right, each on its own switch. A connection whose symbol is off is still drawn as a line.",
      edShowInternet: "Internet",
      edShowInternetHelp: "Home Assistant's internet symbol at the start: green while the bridge reaches the Tibber server.",
      edShowWifi: "Wi-Fi",
      edShowWifiHelp: "The bridge's Wi-Fi: Home Assistant's signal bars between internet and bridge.",
      edRouteBridge: "Bridge",
      edRouteBridgeHelp: "The bridge with its LED ring in the colour and rhythm it shows now. In Minimal its symbol, coloured by that state.",
      edShowRadio: "Radio link",
      edShowRadioHelp: "The 868 MHz link between bridge and Pulse: Home Assistant's signal bars.",
      edRoutePulse: "Pulse",
      edRoutePulseHelp: "Each Pulse IR with its LED in the blink pattern it shows now and Home Assistant's battery symbol. In Minimal its symbol and the battery symbol.",
      edBlockDevices: "Devices",
      edBlockDevicesHelp: "The two devices, each on its own switch.",
      edShowCaptions: "Show the extra figures",
      edShowCaptionsHelp: "The words and figures beside the symbols: Internet, the signal in dBm, the battery's percentage. In Minimal the battery's percentage.",
      edShowTexts: "What the lights mean",
      edShowTextsHelp: "Under the drawings, what each device's light says now, as the Tibber manual explains it: its colour or blink pattern, and what to do about it.",
      edShowStatus: "Status tiles",
      edShowStatusHelp: "Cloud, Bridge and Pulse side by side, in the route's order, each with its state and a line of detail. The status pill in the title line stays either way.",
      edShowBattery: "Battery",
      edShowBatteryHelp: "The battery's percentage, its voltage and its course since the batteries were changed.",
      edShowDetails: "Details",
      edShowDetailsHelp: "A footer in two groups, the bridge and each Pulse, named like their entities: the signal, the firmware and the last boot, and for the Pulse its temperature, when battery and temperature were measured, and the meter readings.",
      edElCardBg: "Card background",
      edElCardBgHelp: "A colour and an image of your own behind the whole card.",
      edCardBgEnable: "Show background",
      edCardBgEnableHelp: "Draws the colour and the image below. Off leaves the card the background the theme gives it.",
      edCardBgColor: "Color",
      edCardBgColorHelp: "Background color for the card.",
      edCardBgImage: "Image",
      edCardBgImageHelp: "Upload one, or paste a URL or a local path. JPEG, PNG, GIF and WebP. Keep it small: the card waits for it on every load.",
      edCardBgImagePlaceholder: "e.g. /local/my-image.jpg",
      edCardBgUpload: "Upload image",
      edCardBgClear: "Remove image",
      edCardBgSize: "Image behaviour",
      edCardBgSizeHelp: "How the image meets the edges of the card.",
      bgSizeCover: "Fill (cover)",
      bgSizeContain: "Fit (contain)",
      bgSizeAuto: "Actual size",
      bgSizeRepeat: "Repeat (tile)",
      edCardBgOpacity: "Opacity",
      edCardBgOpacityHelp: "How much of the colour and the image comes through, in percent.",
      edElStatus: "Status colours",
      edElStatusHelp: "The four colours every state is drawn in: the symbols and lines of the route, the pill, the tiles and the battery.",
      edColorOk: "All fine",
      edColorOkHelp: "Online, connected, battery fine. Empty takes the theme's green.",
      edColorWarn: "Warning",
      edColorWarnHelp: "A low battery, a weak Wi-Fi or radio signal and a running firmware update. Empty takes the theme's amber.",
      edColorBad: "Problem",
      edColorBadHelp: "The bridge not answering or refusing its credentials, the cloud gone, the Pulse silent or without data from the meter, and a critical battery, Wi-Fi or radio signal. Empty takes the theme's red.",
      edColorUnknown: "Unknown",
      edColorUnknownHelp: "What cannot be known while the bridge is not reachable: the internet, the signals, the lights. Empty takes the theme's grey.",
      edColorBrand: "Tibber colour",
      edColorBrandHelp: "The Tibber symbol. Empty keeps Tibber's own turquoise.",
      edElTitle: "Card title",
      edElTitleHelp: "The card's title.",
      edIcon: "Symbol",
      edIconHelp: "Any MDI symbol in its place. Empty draws the Tibber symbol.",
      edElSubline: "Subtitle",
      edElSublineHelp: "When the Pulse last sent.",
      edElPill: "Status pill",
      edElPillHelp: "The pill at the right of the title line: All OK, or the problem.",
      edPillTexts: "Status texts",
      edPillTextsHelp: "The status pill's text for each state - in Minimal the line's tooltip. Your own text replaces the one shown in the field; {value} stands for the figure (per cent, dBm), {time} for how long.",
      edPillTextHelp: "Empty keeps the text shown in the field. {value} puts in the figure, {time} how long; without them the text stands alone.",
      edElTile: "Tile labels",
      edElTileHelp: "The small heading of each status tile - Bridge, Cloud, Pulse - and the line of detail under its state.",
      edElTileValue: "Tile states",
      edElTileValueHelp: "The state in each tile, as Home Assistant writes it: Connected or Disconnected.",
      edElBatteryLabel: "Battery label",
      edElBatteryLabelHelp: "The word Battery above the graph.",
      edElBatteryVolt: "Battery voltage",
      edElBatteryVoltHelp: "The voltage beside the percentage, and USB power while the Pulse runs on it.",
      edElBatteryValue: "Battery figure",
      edElBatteryValueHelp: "The percentage, large.",
      edElDetails: "Detail values",
      edElDetailsHelp: "The figures on the right of the details.",
      edElDetailsHead: "Detail headings",
      edElDetailsHeadHelp: "The device names above the details: Bridge, Pulse IR.",
      edElBatteryAxisY: "Graph y-axis",
      edElBatteryAxisYHelp: "The percentages to the left of the battery graph.",
      edElBatteryAxisX: "Graph x-axis",
      edElBatteryAxisXHelp: "The start date and now beneath the battery graph.",
      edElGraph: "Battery graph",
      edElGraphHelp: "The line of the battery graph: its thickness and its colour in each range. Above the warning threshold it runs in the first colour, below it shades over the second into the third below the critical threshold.",
      edElDetailsLabel: "Detail labels",
      edElDetailsLabelHelp: "The names on the left of the details: Wi-Fi signal, Firmware, Last boot and the rest.",
      edElLightTitle: "Light states",
      edElLightTitleHelp: "The heading under each drawing: what its light says now.",
      edElLightText: "Light explanations",
      edElLightTextHelp: "Under that heading, the colour or blink pattern and what to do.",
      edElSymbol: "Tibber symbol",
      edElSymbolHelp: "The symbol at the start of the title line, its colour and its size.",
      edElRefresh: "Refresh button",
      edElRefreshHelp: "The button at the end of the title line that polls the bridge at once: its symbol, colour and size.",
      edRefreshIconHelp: "Any MDI symbol in its place.",
      edRefreshColorHelp: "Empty keeps the theme's grey. After a failed poll the button wears the problem colour, whatever is set here.",
      edElCaption: "Extra figures",
      edElCaptionHelp: "The words and figures beside the route's symbols: Internet, the signals in dBm, the battery's percentage on the Pulse.",
      edElInternet: "Internet",
      edElInternetHelp: "The symbol at the start of the route: the internet, as the bridge reaches the Tibber server - connected, not connected, or unknown while the bridge cannot be reached. Each state with its own colour and size.",
      edElWifiSym: "Wi-Fi",
      edElWifiSymHelp: "The symbol of the bridge's Wi-Fi in each state: three fixed steps of 10 dB above the weak threshold, then weak and critical, which follow the Wi-Fi thresholds in the integration's options, then no connection and unknown. Each state with its own colour and size.",
      edElRadioSym: "Radio link",
      edElRadioSymHelp: "The symbol of a Pulse's radio link in each state: three fixed steps of 10 dB above the weak threshold, then weak and critical, which follow the radio thresholds in the integration's options, then no connection and unknown. Each state with its own colour and size.",
      edElBatterySym: "Battery",
      edElBatterySymHelp: "The battery symbol on the Pulse and in the minimal line in each state: fixed steps of ten per cent above the low threshold, then low and critical, which follow the battery thresholds in the integration's options, then USB power and unknown. Each state with its own colour and size.",
      edElBridgeSym: "Bridge",
      edElBridgeSymHelp: "The bridge's drawing in Route and Device, and its symbol in the minimal line for each state of its ring, each with its own colour and size.",
      edElPulseSym: "Pulse",
      edElPulseSymHelp: "The Pulse's drawing in Route and Device, and its symbol in the minimal line for each state of its light, each with its own colour and size.",
      edElLine: "Connection line",
      edElLineHelp: "The line between the route's parts in Route and Minimal: its thickness, its opacity and its colour in each state of the link. A link in a critical state, without a connection or unknown stays dashed.",
      edLineWidth: "Thickness",
      edLineWidthHelp: "The line's thickness in pixels.",
      edLineOpacity: "Opacity",
      edLineOpacityHelp: "How strongly the line shows, in percent: lower lets it step back behind the symbols.",
      edDrawingSize: "Drawing size",
      edDrawingSizeHelp: "The drawing's height, e.g. 140px; its width follows. Empty keeps the size each format draws it in.",
      edStateConnected: "Connected",
      edStateNotConnected: "Not connected",
      edStateNoConnection: "No connection",
      edStateUsb: "USB power",
      edStateUnknown: "Unknown",
      edStateHelp: {
        internet_ok: "The symbol while the bridge reaches the Tibber server.",
        internet_bad: "The symbol while the bridge does not reach the Tibber server.",
        internet_unknown: "The symbol while the bridge itself cannot be reached.",
        wifi_off: "The symbol while the bridge has no Wi-Fi connection.",
        wifi_unknown: "The symbol while the bridge cannot be reached, so its signal is not known.",
        radio_off: "The symbol while the Pulse has no connection to the bridge.",
        radio_unknown: "The symbol while the bridge cannot be reached, so the Pulse's signal is not known.",
        battery_usb: "The symbol while the Pulse runs on USB power.",
        battery_unknown: "The symbol while no battery level is known.",
        bridge: "The bridge's symbol in the minimal line while its ring shows this state.",
        pulse: "The Pulse's symbol in the minimal line while its light shows this state.",
      },
      edLevelGood: "Good",
      edLevelWeak: "Weak",
      edLevelFine: "Fine",
      edLevelLow: "Low",
      edLevelCritical: "Critical",
      edIconStepHelp: "The symbol for this range. The steps above the warning threshold are fixed, not a setting.",
      edIconThresholdHelp: (name) => `The symbol for this range. It follows "${name}" in the integration's options, where it can be changed.`,
      edThresholdNames: {
        wifi: { warn: "Wi-Fi weak below", bad: "Wi-Fi critical below" },
        radio: { warn: "Radio signal weak below", bad: "Radio signal critical below" },
        battery: { warn: "Battery low below", bad: "Battery critical below" },
      },
      edSymbolColor: "Symbol color",
      edSymbolColorHelp: "Overrides this state's default from the status colours under Layout → General.",
      edSymbolSize: "Symbol size",
      edSymbolSizeHelp: "E.g. 24px. Empty keeps the size each format draws it in.",
      edStateTextColorHelp: "Text color in every state. Empty: the theme's while all is fine, the status colours under Layout → General for a warning or a problem. A color of its own replaces them, so the text no longer shows the state.",
      edColor: "Color",
      edColorHelp: "Text color. Empty keeps the theme's.",
      edPillColorHelp: "One fixed text color for the pill in every state - all fine, warning and problem alike. It overrides the status colours under Layout → General for the pill, so its text no longer shows the state; the background still does. Empty keeps the status colours.",
      edColorPlaceholder: "e.g. #ff5722 or var(--my-red)",
      edFont: "Font",
      edFontHelp: "Font size, and whether it is bold, italic, in capitals or underlined.",
      edFontPlaceholder: "e.g. 1.2em or 20px",
      edBold: "Bold",
      edItalic: "Italic",
      edUppercase: "Caps",
      edUnderline: "Underline",
      edLetterSpacing: "Letter spacing",
      edLetterSpacingHelp: "Space between the letters. Empty leaves the font's own spacing.",
      edLetterSpacingPlaceholder: "e.g. 0.05em or 1px",
      presetDefault: "Default",
      presetCustom: "Custom",
      presetPrimary: "Primary",
      presetAccent: "Accent",
      presetRed: "Red",
      presetPink: "Pink",
      presetPurple: "Purple",
      presetDeepPurple: "Deep purple",
      presetIndigo: "Indigo",
      presetBlue: "Blue",
      presetLightBlue: "Light blue",
      presetCyan: "Cyan",
      presetTeal: "Teal",
      presetGreen: "Green",
      presetLightGreen: "Light green",
      presetLime: "Lime",
      presetYellow: "Yellow",
      presetAmber: "Amber",
      presetOrange: "Orange",
      presetDeepOrange: "Deep orange",
      presetBrown: "Brown",
      presetGrey: "Grey",
      presetBlueGrey: "Blue grey",
    },
    de: {
      title: "Tibber",
      loading: "Lädt…",
      noEntry: "Es ist kein Tibber-Bridge-Eintrag eingerichtet.",
      entryGone: "Die Bridge dieser Karte ist nicht mehr eingerichtet. Wähle in den Karteneinstellungen eine aus.",
      failed: (e) => `Die Bridge konnte nicht gelesen werden: ${e}`,
      refresh: "Bridge jetzt abfragen",
      refreshFailed: (e) => `Die Abfrage ist fehlgeschlagen: ${e}`,
      allFine: "Alles OK",
      bridgeOffline: (span) => `Bridge antwortet seit ${span} nicht`,
      bridgeOfflineShort: "Bridge antwortet nicht",
      authFailed: "Zugangsdaten abgelehnt",
      cloudOff: "Keine Verbindung zu Tibber",
      pulseSilent: (span) => `Pulse seit ${span} stumm`,
      batteryLow: (pct) => `Batterie schwach: ${pct}`,
      batteryCritical: (pct) => `Batterie kritisch: ${pct}`,
      wifiCritical: (dbm) => `WLAN kritisch: ${dbm}`,
      wifiWeak: (dbm) => `WLAN schwach: ${dbm}`,
      radioCritical: (dbm) => `Funksignal kritisch: ${dbm}`,
      radioWeak: (dbm) => `Funksignal schwach: ${dbm}`,
      liveDown: "Live-Kanal unterbrochen",
      updating: "Firmware-Update läuft",
      tileBridge: "Bridge",
      ledNormal: "Mit Tibber verbunden",
      ledNormalSignal: "Ring blau",
      ledNormalMeaning: "Normalbetrieb: Die Bridge ist im WLAN und erreicht den Tibber-Server.",
      ledUpdating: "Firmware wird aktualisiert",
      ledUpdatingSignal: "Ring orange, blinkend",
      ledUpdatingMeaning: "Die Bridge eingesteckt lassen, bis der Ring wieder blau ist.",
      ledStarting: "Startet",
      ledStartingSignal: "Ring weiß",
      ledStartingMeaning: "Die Bridge ist gerade gestartet und verbindet sich.",
      ledNoServer: "Tibber-Server nicht erreichbar",
      ledNoServerSignal: "Ring rot und gelb, blinkend",
      ledNoServerMeaning: "Die Bridge ist im WLAN, erreicht aber den Tibber-Server nicht. Bridge und Router neu starten; bleibt es so, die Bridge in der Tibber-App neu koppeln.",
      ledNoWifi: "Kein WLAN",
      ledNoWifiSignal: "Ring rot und violett, blinkend",
      ledNoWifiMeaning: "Die Bridge kann sich nicht mit dem WLAN verbinden. Näher an den Router stellen oder, falls sich die WLAN-Einstellungen geändert haben, in der Tibber-App neu koppeln.",
      ledUnknown: "Nicht erreichbar",
      ledUnknownSignal: "Ring unbekannt",
      ledUnknownMeaning: "Home Assistant erreicht die Bridge nicht, deshalb ist ihr Ring nicht ablesbar: ohne Strom dunkel, ohne WLAN rot und violett blinkend.",
      pulseNormal: "Liest den Zähler",
      pulseNormalSignal: "Kurzes Blinken",
      pulseNormalMeaning: "Normalbetrieb: Die LED blinkt jedes Mal, wenn der Pulse Daten sendet.",
      pulsePairing: "Bereit zum Koppeln",
      pulsePairingSignal: "Dauerlicht",
      pulsePairingMeaning: "Der Pulse ist noch nicht mit der Bridge gekoppelt. In der Tibber-App koppeln.",
      pulseScanning: "Sucht den Zähler",
      pulseScanningSignal: "2-mal Blinken pro Sekunde",
      pulseScanningMeaning: "Der Pulse ermittelt, wie er den Zähler lesen kann.",
      pulseNoMeter: "Keine Daten vom Zähler",
      pulseNoMeterSignal: "4-mal Blinken alle 10 Sekunden",
      pulseNoMeterMeaning: "Den Lesekopf über der optischen Schnittstelle des Zählers neu ausrichten. Bleibt es so, den Pulse zurücksetzen.",
      pulseNoBridge: "Keine Verbindung zur Bridge",
      pulseNoBridgeSignal: "3-mal Blinken alle 10 Sekunden",
      pulseNoBridgeMeaning: "Die Bridge hört nichts vom Pulse. Die beiden näher zusammenstellen oder beide neu starten; bleibt es so, den Pulse zurücksetzen.",
      pulseDark: "Batterie leer",
      pulseDarkSignal: "Kein Licht",
      pulseDarkMeaning: "Die Batterien tauschen.",
      pulseUnknown: "Unbekannt",
      pulseUnknownSignal: "LED unbekannt",
      pulseUnknownMeaning: "Home Assistant erreicht die Bridge nicht, deshalb ist über den Pulse nichts bekannt.",
      sceneInternet: "Internet",
      tileCloud: "Cloud",
      tilePulse: "Pulse",
      notConnected: "Nicht verbunden",
      noPacket: (span) => `Kein Paket seit ${span}`,
      wifi: "WLAN",
      mqtt: "MQTT",
      lqi: "LQI",
      battery: "Batterie",
      usbPower: "USB-Strom",
      lastPacket: (span) => `Gesendet vor ${span}`,
      pulses: (n) => `${n} Pulses`,
      detWifi: "WLAN-Signal",
      detRadio: "Funksignal",
      detTemperature: "Temperatur",
      detFirmware: "Firmware",
      detFwStatus: "Firmwarestatus",
      detLastBoot: "Letzter Start",
      detReported: "Batterie & Temperatur gemessen",
      detReadings: "Zählerlesungen",
      readings: (ok, bad) => `${ok} gültig · ${bad} ungültig`,
      upToDate: "aktuell",
      fwUpdating: "Update läuft",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 Tag" : `${n} Tagen`),
      ago: (span) => `vor ${span}`,
      now: "jetzt",
      // ---- editor
      edPanelSettings: "Einstellungen",
      edPanelSettingsDesc: "Allgemein und Inhalt",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "Allgemein, Farben und Schriften, Symbole",
      edGroupGeneral: "Allgemein",
      edGroupContent: "Inhalt",
      edGroupFonts: "Farben und Schriften",
      edGroupSymbols: "Symbole",
      edEntry: "Bridge",
      edEntryHelp: "Welche Bridge die Karte zeigt. Leer nimmt die erste.",
      edLayout: "Format",
      edLayoutHelp: "Strecke: der Weg der Daten, vom Internet über die Bridge zum Pulse. Gerät: Bridge und Pulse nebeneinander. Minimal: eine Zeile mit den Zuständen der Strecke als farbige Symbole. Strecke und Gerät nehmen unter Inhalt weitere Blöcke auf.",
      layoutDevice: "Gerät",
      layoutRoute: "Strecke",
      layoutMinimal: "Minimal",
      edTitle: "Kartentitel",
      edTitleHelp: "Leer zeigt den Namen des Eintrags.",
      edHideTitle: "Ausblenden",
      edHideTitleHelp: "Den Titel ausblenden, auch wenn oben einer gesetzt ist. Alles andere in der Titelzeile bleibt.",
      edShowIcon: "Tibber-Symbol anzeigen",
      edShowIconHelp: "Das Tibber-Symbol am Anfang der Titelzeile.",
      edShowSubline: "Untertitel anzeigen",
      edShowSublineHelp: "Wann der Pulse zuletzt gesendet hat, unter dem Titel.",
      edShowPill: "Status anzeigen",
      edShowPillHelp: "Die Pille mit dem Gesamtzustand: Alles OK, oder was nicht stimmt.",
      edShowRefresh: "Aktualisieren-Knopf anzeigen",
      edShowRefreshHelp: "Fragt die Bridge sofort ab, statt auf die nächste Abfrage zu warten.",
      edTapAction: "Klick-Aktion",
      edTapActionHelp: "Was ein Tippen auf die Karte tut. Standard: Jeder Teil öffnet seine eigene Entität. Jede andere Aktion macht die ganze Karte zu einer Tippfläche; der Aktualisieren-Knopf und der Link des Tibber-Symbols zur Bridge behalten ihre eigene. Detailansicht ohne eigene Entität nimmt den Status-Sensor.",
      edOpenUi: "Tibber-Symbol öffnet die Bridge",
      edOpenUiHelp: "Ein Klick auf das Tibber-Symbol öffnet die Weboberfläche der Bridge in einem neuen Tab.",
      edBlockShow: "Blöcke",
      edBlockShowHelp: "Woraus die Karte besteht, von oben nach unten.",
      edShowBridge: "Die Bridge",
      edShowBridgeHelp: "Die Bridge, wie sie aussieht, mit ihrem LED-Ring in der Farbe und dem Takt, den er gerade zeigt - wie die Tibber-Anleitung sie erklärt.",
      edShowPulse: "Der Pulse",
      edShowPulseHelp: "Jeder Pulse IR, wie er aussieht, mit dem Batterie-Symbol von Home Assistant auf dem Gehäuse und seiner LED im Blinkmuster, das sie gerade zeigt - wie die Tibber-Anleitung sie erklärt.",
      edBlockRoute: "Strecke",
      edBlockRouteHelp: "Die fünf Teile der Strecke, von links nach rechts, jeder mit eigenem Schalter. Eine Verbindung, deren Symbol aus ist, bleibt als Linie.",
      edShowInternet: "Internet",
      edShowInternetHelp: "Das Internet-Symbol von Home Assistant am Anfang: grün, solange die Bridge den Tibber-Server erreicht.",
      edShowWifi: "WLAN",
      edShowWifiHelp: "Das WLAN der Bridge: die Signalbalken von Home Assistant zwischen Internet und Bridge.",
      edRouteBridge: "Bridge",
      edRouteBridgeHelp: "Die Bridge mit ihrem LED-Ring in der Farbe und dem Takt, den er gerade zeigt. In Minimal ihr Symbol, nach diesem Zustand gefärbt.",
      edShowRadio: "Funk",
      edShowRadioHelp: "Die 868-MHz-Verbindung zwischen Bridge und Pulse: die Signalbalken von Home Assistant.",
      edRoutePulse: "Pulse",
      edRoutePulseHelp: "Jeder Pulse IR mit seiner LED im Blinkmuster, das sie gerade zeigt, und dem Batterie-Symbol von Home Assistant. In Minimal sein Symbol und das Batterie-Symbol.",
      edBlockDevices: "Geräte",
      edBlockDevicesHelp: "Die beiden Geräte, jedes mit eigenem Schalter.",
      edShowCaptions: "Zusatzinfos anzeigen",
      edShowCaptionsHelp: "Wörter und Zahlen neben den Symbolen: Internet, das Signal in dBm, die Prozentzahl der Batterie. In Minimal die Prozentzahl der Batterie.",
      edShowTexts: "Was die Lichter bedeuten",
      edShowTextsHelp: "Unter den Bildern, was das Licht jedes Geräts gerade sagt, wie die Tibber-Anleitung es erklärt: Farbe oder Blinkmuster, und was zu tun ist.",
      edShowStatus: "Statuskacheln",
      edShowStatusHelp: "Cloud, Bridge und Pulse nebeneinander, in der Reihenfolge der Strecke, jede mit ihrem Zustand und einer Detailzeile. Die Status-Pille in der Titelzeile bleibt so oder so.",
      edShowBattery: "Batterie",
      edShowBatteryHelp: "Prozent, Spannung und der Verlauf seit dem Batteriewechsel.",
      edShowDetails: "Details",
      edShowDetailsHelp: "Eine Fußzeile in zwei Gruppen, die Bridge und jeder Pulse, benannt wie ihre Entitäten: Signal, Firmware und letzter Start, beim Pulse dazu Temperatur, wann Batterie und Temperatur gemessen wurden, und die Zählerlesungen.",
      edElCardBg: "Kartenhintergrund",
      edElCardBgHelp: "Eine eigene Farbe und ein eigenes Bild hinter der ganzen Karte.",
      edCardBgEnable: "Hintergrund anzeigen",
      edCardBgEnableHelp: "Zeichnet die Farbe und das Bild von unten. Aus behält die Karte den Hintergrund, den ihr das Theme gibt.",
      edCardBgColor: "Farbe",
      edCardBgColorHelp: "Hintergrundfarbe der Karte.",
      edCardBgImage: "Bild",
      edCardBgImageHelp: "Eines hochladen oder eine URL bzw. einen lokalen Pfad einfügen. JPEG, PNG, GIF und WebP. Klein halten: die Karte wartet bei jedem Laden darauf.",
      edCardBgImagePlaceholder: "z. B. /local/mein-bild.jpg",
      edCardBgUpload: "Bild hochladen",
      edCardBgClear: "Bild entfernen",
      edCardBgSize: "Bildverhalten",
      edCardBgSizeHelp: "Wie das Bild an die Ränder der Karte stößt.",
      bgSizeCover: "Ausfüllen",
      bgSizeContain: "Einpassen",
      bgSizeAuto: "Originalgröße",
      bgSizeRepeat: "Kacheln",
      edCardBgOpacity: "Deckkraft",
      edCardBgOpacityHelp: "Wie viel von Farbe und Bild durchkommt, in Prozent.",
      edElStatus: "Statusfarben",
      edElStatusHelp: "Die vier Farben, in denen jeder Zustand gezeichnet wird: Symbole und Linien der Strecke, die Pille, die Kacheln und die Batterie.",
      edColorOk: "Alles in Ordnung",
      edColorOkHelp: "Online, verbunden, Batterie gut. Leer nimmt das Grün des Themes.",
      edColorWarn: "Warnung",
      edColorWarnHelp: "Schwache Batterie, schwaches WLAN- oder Funksignal und laufendes Firmware-Update. Leer nimmt das Bernstein des Themes.",
      edColorBad: "Problem",
      edColorBadHelp: "Bridge antwortet nicht oder lehnt die Zugangsdaten ab, Cloud weg, Pulse stumm oder ohne Zählerdaten, dazu Batterie, WLAN oder Funksignal kritisch. Leer nimmt das Rot des Themes.",
      edColorUnknown: "Unbekannt",
      edColorUnknownHelp: "Was sich nicht wissen lässt, solange die Bridge nicht erreichbar ist: das Internet, die Signale, die Lichter. Leer nimmt das Grau des Themes.",
      edColorBrand: "Tibber-Farbe",
      edColorBrandHelp: "Das Tibber-Symbol. Leer behält Tibbers Türkis.",
      edElTitle: "Kartentitel",
      edElTitleHelp: "Der Titel der Karte.",
      edIcon: "Symbol",
      edIconHelp: "Ein beliebiges MDI-Symbol an seiner Stelle. Leer zeichnet das Tibber-Symbol.",
      edElSubline: "Untertitel",
      edElSublineHelp: "Wann der Pulse zuletzt gesendet hat.",
      edElPill: "Status-Pille",
      edElPillHelp: "Die Pille rechts in der Titelzeile: Alles OK, oder das Problem.",
      edPillTexts: "Statustexte",
      edPillTextsHelp: "Der Text der Status-Pille für jeden Zustand - in Minimal der Tooltip der Zeile. Ein eigener Text ersetzt den im Feld angezeigten; {value} steht für den Wert (Prozent, dBm), {time} für die Dauer.",
      edPillTextHelp: "Leer behält den im Feld angezeigten Text. {value} setzt den Wert ein, {time} die Dauer; ohne sie steht der Text allein.",
      edElTile: "Kachel-Beschriftung",
      edElTileHelp: "Die kleine Überschrift jeder Statuskachel - Bridge, Cloud, Pulse - und die Detailzeile unter ihrem Zustand.",
      edElTileValue: "Kachel-Zustände",
      edElTileValueHelp: "Der Zustand in jeder Kachel, so wie Home Assistant ihn schreibt: Verbunden oder Getrennt.",
      edElBatteryLabel: "Batterie-Beschriftung",
      edElBatteryLabelHelp: "Das Wort Batterie über dem Graphen.",
      edElBatteryVolt: "Batteriespannung",
      edElBatteryVoltHelp: "Die Spannung neben der Prozentzahl, und USB-Strom, solange der Pulse daran hängt.",
      edElBatteryValue: "Batterie-Zahl",
      edElBatteryValueHelp: "Die Prozentzahl, groß.",
      edElDetails: "Detail-Werte",
      edElDetailsHelp: "Die Werte rechts in den Details.",
      edElDetailsHead: "Detail-Überschriften",
      edElDetailsHeadHelp: "Die Gerätenamen über den Details: Bridge, Pulse IR.",
      edElBatteryAxisY: "Graph Y-Achse",
      edElBatteryAxisYHelp: "Die Prozentwerte links neben dem Batteriegraphen.",
      edElBatteryAxisX: "Graph X-Achse",
      edElBatteryAxisXHelp: "Startdatum und jetzt unter dem Batteriegraphen.",
      edElGraph: "Batteriegraph",
      edElGraphHelp: "Die Linie des Batteriegraphen: ihre Stärke und ihre Farbe in jedem Bereich. Über der Warnschwelle läuft sie in der ersten Farbe, darunter geht sie über die zweite in die dritte unter der kritischen Schwelle über.",
      edElDetailsLabel: "Detail-Beschriftungen",
      edElDetailsLabelHelp: "Die Namen links in den Details: WLAN-Signal, Firmware, Letzter Start und die übrigen.",
      edElLightTitle: "Zustand der Lichter",
      edElLightTitleHelp: "Die Überschrift unter jedem Bild: was sein Licht gerade sagt.",
      edElLightText: "Erklärung der Lichter",
      edElLightTextHelp: "Unter dieser Überschrift Farbe oder Blinkmuster und was zu tun ist.",
      edElSymbol: "Tibber-Symbol",
      edElSymbolHelp: "Das Symbol am Anfang der Titelzeile, seine Farbe und seine Größe.",
      edElRefresh: "Aktualisieren-Knopf",
      edElRefreshHelp: "Der Knopf am Ende der Titelzeile, der die Bridge sofort abfragt: sein Symbol, seine Farbe und seine Größe.",
      edRefreshIconHelp: "Ein beliebiges MDI-Symbol an seiner Stelle.",
      edRefreshColorHelp: "Leer behält das Grau des Themes. Nach einer fehlgeschlagenen Abfrage trägt der Knopf die Problemfarbe, egal was hier steht.",
      edElCaption: "Zusatzinfos",
      edElCaptionHelp: "Wörter und Zahlen neben den Symbolen der Strecke: Internet, die Signale in dBm, die Prozentzahl der Batterie am Pulse.",
      edElInternet: "Internet",
      edElInternetHelp: "Das Symbol am Anfang der Strecke: das Internet, so wie die Bridge den Tibber-Server erreicht - verbunden, nicht verbunden, oder unbekannt, solange die Bridge nicht erreichbar ist. Jeder Zustand mit eigener Farbe und Größe.",
      edElWifiSym: "WLAN",
      edElWifiSymHelp: "Das Symbol für das WLAN der Bridge in jedem Zustand: drei feste Stufen zu 10 dB oberhalb der Schwelle für schwach, dann schwach und kritisch, die den WLAN-Schwellwerten in den Optionen der Integration folgen, dann keine Verbindung und unbekannt. Jeder Zustand mit eigener Farbe und Größe.",
      edElRadioSym: "Funkverbindung",
      edElRadioSymHelp: "Das Symbol für die Funkverbindung eines Pulse in jedem Zustand: drei feste Stufen zu 10 dB oberhalb der Schwelle für schwach, dann schwach und kritisch, die den Funk-Schwellwerten in den Optionen der Integration folgen, dann keine Verbindung und unbekannt. Jeder Zustand mit eigener Farbe und Größe.",
      edElBatterySym: "Batterie",
      edElBatterySymHelp: "Das Batteriesymbol am Pulse und in der Minimalzeile in jedem Zustand: feste Stufen zu zehn Prozent oberhalb der Schwelle für schwach, dann schwach und kritisch, die den Batterie-Schwellwerten in den Optionen der Integration folgen, dann USB-Strom und unbekannt. Jeder Zustand mit eigener Farbe und Größe.",
      edElBridgeSym: "Bridge",
      edElBridgeSymHelp: "Das Bild der Bridge in Strecke und Geräte, und ihr Symbol in der Minimalzeile für jeden Zustand ihres Rings, jeweils mit eigener Farbe und Größe.",
      edElPulseSym: "Pulse",
      edElPulseSymHelp: "Das Bild des Pulse in Strecke und Geräte, und sein Symbol in der Minimalzeile für jeden Zustand seines Lichts, jeweils mit eigener Farbe und Größe.",
      edElLine: "Verbindungslinie",
      edElLineHelp: "Die Linie zwischen den Teilen der Strecke in Strecke und Minimal: ihre Stärke, ihre Deckkraft und ihre Farbe in jedem Zustand der Verbindung. Kritisch, ohne Verbindung oder unbekannt bleibt sie gestrichelt.",
      edLineWidth: "Stärke",
      edLineWidthHelp: "Die Stärke der Linie in Pixeln.",
      edLineOpacity: "Deckkraft",
      edLineOpacityHelp: "Wie kräftig die Linie erscheint, in Prozent: weniger lässt sie hinter die Symbole zurücktreten.",
      edDrawingSize: "Bildgröße",
      edDrawingSizeHelp: "Die Höhe des Bildes, z. B. 140px; die Breite folgt. Leer behält die Größe, in der jedes Format es zeichnet.",
      edStateConnected: "Verbunden",
      edStateNotConnected: "Nicht verbunden",
      edStateNoConnection: "Keine Verbindung",
      edStateUsb: "USB-Strom",
      edStateUnknown: "Unbekannt",
      edStateHelp: {
        internet_ok: "Das Symbol, solange die Bridge den Tibber-Server erreicht.",
        internet_bad: "Das Symbol, solange die Bridge den Tibber-Server nicht erreicht.",
        internet_unknown: "Das Symbol, solange die Bridge selbst nicht erreichbar ist.",
        wifi_off: "Das Symbol, solange die Bridge keine WLAN-Verbindung hat.",
        wifi_unknown: "Das Symbol, solange die Bridge nicht erreichbar ist und ihr Signal daher unbekannt.",
        radio_off: "Das Symbol, solange der Pulse keine Verbindung zur Bridge hat.",
        radio_unknown: "Das Symbol, solange die Bridge nicht erreichbar ist und das Signal des Pulse daher unbekannt.",
        battery_usb: "Das Symbol, solange der Pulse am USB-Strom hängt.",
        battery_unknown: "Das Symbol, solange kein Batteriestand bekannt ist.",
        bridge: "Das Symbol der Bridge in der Minimalzeile, solange ihr Ring diesen Zustand zeigt.",
        pulse: "Das Symbol des Pulse in der Minimalzeile, solange sein Licht diesen Zustand zeigt.",
      },
      edLevelGood: "Gut",
      edLevelWeak: "Schwach",
      edLevelFine: "In Ordnung",
      edLevelLow: "Schwach",
      edLevelCritical: "Kritisch",
      edIconStepHelp: "Das Symbol für diesen Bereich. Die Stufen oberhalb der Warnschwelle sind fest vorgegeben, keine Einstellung.",
      edIconThresholdHelp: (name) => `Das Symbol für diesen Bereich. Er folgt „${name}" in den Optionen der Integration, dort lässt er sich ändern.`,
      edThresholdNames: {
        wifi: { warn: "WLAN schwach unter", bad: "WLAN kritisch unter" },
        radio: { warn: "Funksignal schwach unter", bad: "Funksignal kritisch unter" },
        battery: { warn: "Batterie schwach unter", bad: "Batterie kritisch unter" },
      },
      edSymbolColor: "Symbolfarbe",
      edSymbolColorHelp: "Überschreibt die Vorgabe dieses Zustands aus den Statusfarben unter Layout → Allgemein.",
      edSymbolSize: "Symbolgröße",
      edSymbolSizeHelp: "Z. B. 24px. Leer behält die Größe, in der jedes Format es zeichnet.",
      edStateTextColorHelp: "Schriftfarbe in jedem Status. Leer: die des Themes, solange alles in Ordnung ist, bei Warnung oder Problem die Statusfarben unter Layout → Allgemein. Eine eigene Farbe ersetzt sie, die Schrift zeigt den Status dann nicht mehr.",
      edColor: "Farbe",
      edColorHelp: "Schriftfarbe. Leer behält die des Themes.",
      edPillColorHelp: "Eine feste Schriftfarbe für die Pille in jedem Status - Alles in Ordnung, Warnung und Problem gleichermaßen. Sie überschreibt für die Pille die Statusfarben unter Layout → Allgemein, ihre Schrift zeigt den Status dann nicht mehr; der Hintergrund schon. Leer behält die Statusfarben.",
      edColorPlaceholder: "z. B. #ff5722 oder var(--my-red)",
      edFont: "Schrift",
      edFontHelp: "Schriftgröße, und ob sie fett, kursiv, in Großbuchstaben oder unterstrichen ist.",
      edFontPlaceholder: "z. B. 1.2em oder 20px",
      edBold: "Fett",
      edItalic: "Kursiv",
      edUppercase: "Groß",
      edUnderline: "Unterstrichen",
      edLetterSpacing: "Zeichenabstand",
      edLetterSpacingHelp: "Abstand zwischen den Buchstaben. Leer lässt den Abstand der Schrift.",
      edLetterSpacingPlaceholder: "z. B. 0.05em oder 1px",
      presetDefault: "Standard",
      presetCustom: "Benutzerdef.",
      presetPrimary: "Primär",
      presetAccent: "Akzent",
      presetRed: "Rot",
      presetPink: "Rosa",
      presetPurple: "Violett",
      presetDeepPurple: "Dunkelviolett",
      presetIndigo: "Indigo",
      presetBlue: "Blau",
      presetLightBlue: "Hellblau",
      presetCyan: "Cyan",
      presetTeal: "Türkis",
      presetGreen: "Grün",
      presetLightGreen: "Hellgrün",
      presetLime: "Limette",
      presetYellow: "Gelb",
      presetAmber: "Bernstein",
      presetOrange: "Orange",
      presetDeepOrange: "Dunkelorange",
      presetBrown: "Braun",
      presetGrey: "Grau",
      presetBlueGrey: "Blaugrau",
    },
    nb: {
      title: "Tibber",
      loading: "Laster…",
      noEntry: "Ingen Tibber Bridge-oppføring er satt opp.",
      entryGone: "Bridgen dette kortet viser, er ikke lenger satt opp. Velg en i kortets innstillinger.",
      failed: (e) => `Kunne ikke lese bridgen: ${e}`,
      refresh: "Spør bridgen nå",
      refreshFailed: (e) => `Spørringen mislyktes: ${e}`,
      allFine: "Alt OK",
      bridgeOffline: (span) => `Bridge har ikke svart på ${span}`,
      bridgeOfflineShort: "Bridge svarer ikke",
      authFailed: "Påloggingsinformasjon avvist",
      cloudOff: "Ingen tilkobling til Tibber",
      pulseSilent: (span) => `Pulse stille i ${span}`,
      batteryLow: (pct) => `Batteri lavt: ${pct}`,
      batteryCritical: (pct) => `Batteri kritisk: ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi kritisk: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi svakt: ${dbm}`,
      radioCritical: (dbm) => `Radiosignal kritisk: ${dbm}`,
      radioWeak: (dbm) => `Radiosignal svakt: ${dbm}`,
      liveDown: "Sanntidskanalen er brutt",
      updating: "Oppdaterer fastvare",
      tileBridge: "Bridge",
      ledNormal: "Koblet til Tibber",
      ledNormalSignal: "Blå ring",
      ledNormalMeaning: "Normal drift: bridgen er på Wi-Fi og når Tibber-serveren.",
      ledUpdating: "Oppdaterer fastvare",
      ledUpdatingSignal: "Oransje ring, blinker",
      ledUpdatingMeaning: "La bridgen stå i stikkontakten til ringen er blå igjen.",
      ledStarting: "Starter",
      ledStartingSignal: "Hvit ring",
      ledStartingMeaning: "Bridgen har nettopp startet og kobler seg til.",
      ledNoServer: "Tibber-serveren kan ikke nås",
      ledNoServerSignal: "Rød og gul ring, blinker",
      ledNoServerMeaning: "Bridgen er på Wi-Fi, men når ikke Tibber-serveren. Start bridgen og ruteren på nytt; hvis det vedvarer, par bridgen på nytt i Tibber-appen.",
      ledNoWifi: "Ingen Wi-Fi",
      ledNoWifiSignal: "Rød og lilla ring, blinker",
      ledNoWifiMeaning: "Bridgen får ikke koblet til Wi-Fi. Flytt den nærmere ruteren, eller par den på nytt i Tibber-appen hvis Wi-Fi-innstillingene er endret.",
      ledUnknown: "Kan ikke nås",
      ledUnknownSignal: "Ring ukjent",
      ledUnknownMeaning: "Home Assistant når ikke bridgen, så ringen kan ikke leses av: mørk uten strøm, rød og lilla uten Wi-Fi.",
      pulseNormal: "Leser måleren",
      pulseNormalSignal: "Korte blink",
      pulseNormalMeaning: "Normal drift: LED-en blinker hver gang Pulsen sender data.",
      pulsePairing: "Klar til paring",
      pulsePairingSignal: "Fast lys",
      pulsePairingMeaning: "Pulsen er ikke paret med bridgen ennå. Par den i Tibber-appen.",
      pulseScanning: "Leter etter måleren",
      pulseScanningSignal: "2 blink hvert sekund",
      pulseScanningMeaning: "Pulsen finner ut hvordan måleren skal leses av.",
      pulseNoMeter: "Ingen data fra måleren",
      pulseNoMeterSignal: "4 blink hvert 10. sekund",
      pulseNoMeterMeaning: "Juster lesehodet over målerens optiske port. Hvis det vedvarer, tilbakestill Pulsen.",
      pulseNoBridge: "Ingen tilkobling til bridgen",
      pulseNoBridgeSignal: "3 blink hvert 10. sekund",
      pulseNoBridgeMeaning: "Bridgen hører ingenting fra Pulsen. Flytt dem nærmere hverandre eller start begge på nytt; hvis det vedvarer, tilbakestill Pulsen.",
      pulseDark: "Tomt batteri",
      pulseDarkSignal: "Intet lys",
      pulseDarkMeaning: "Bytt batteriene.",
      pulseUnknown: "Ukjent",
      pulseUnknownSignal: "LED ukjent",
      pulseUnknownMeaning: "Home Assistant når ikke bridgen, så ingenting er kjent om Pulsen.",
      sceneInternet: "Internett",
      tileCloud: "Sky",
      tilePulse: "Pulse",
      notConnected: "Ikke tilkoblet",
      noPacket: (span) => `Ingen pakke på ${span}`,
      wifi: "Wi-Fi",
      mqtt: "MQTT",
      lqi: "LQI",
      battery: "Batteri",
      usbPower: "USB-strøm",
      lastPacket: (span) => `Sendt for ${span} siden`,
      pulses: (n) => `${n} Pulser`,
      detWifi: "Wi-Fi-signal",
      detRadio: "Radiosignal",
      detTemperature: "Temperatur",
      detFirmware: "Fastvare",
      detFwStatus: "Fastvarestatus",
      detLastBoot: "Siste oppstart",
      detReported: "Batteri og temperatur målt",
      detReadings: "Måleravlesninger",
      readings: (ok, bad) => `${ok} gyldige · ${bad} ugyldige`,
      upToDate: "oppdatert",
      fwUpdating: "oppdatering pågår",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} t`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dager`),
      ago: (span) => `for ${span} siden`,
      now: "nå",
      // ---- editor
      edPanelSettings: "Innstillinger",
      edPanelSettingsDesc: "Generelt og innhold",
      edPanelLayout: "Oppsett",
      edPanelLayoutDesc: "Generelt, farger og skrifttyper, symboler",
      edGroupGeneral: "Generelt",
      edGroupContent: "Innhold",
      edGroupFonts: "Farger og skrifttyper",
      edGroupSymbols: "Symboler",
      edEntry: "Bridge",
      edEntryHelp: "Hvilken bridge kortet viser. Tomt tar den første.",
      edLayout: "Format",
      edLayoutHelp: "Rute: veien dataene tar, fra internett via bridgen til Pulsen. Enhet: bridgen og Pulsen side om side. Minimal: én linje med rutens tilstander som fargede symboler. Rute og Enhet har flere blokker under Innhold.",
      layoutDevice: "Enhet",
      layoutRoute: "Rute",
      layoutMinimal: "Minimal",
      edTitle: "Korttittel",
      edTitleHelp: "Tomt viser oppføringens navn.",
      edHideTitle: "Skjul",
      edHideTitleHelp: "Skjul tittelen, også når en er angitt over. Alt annet på tittellinjen blir stående.",
      edShowIcon: "Vis Tibber-symbolet",
      edShowIconHelp: "Tibber-symbolet i starten av tittellinjen.",
      edShowSubline: "Vis undertittelen",
      edShowSublineHelp: "Når Pulsen sist sendte, under tittelen.",
      edShowPill: "Vis statusen",
      edShowPillHelp: "Pillen med den samlede tilstanden: Alt OK, eller hva som er galt.",
      edShowRefresh: "Vis oppdateringsknappen",
      edShowRefreshHelp: "Spør bridgen med en gang i stedet for å vente på neste spørring.",
      edTapAction: "Trykkhandling",
      edTapActionHelp: "Hva et trykk på kortet gjør. Standard: hver del åpner sin egen entitet. Enhver annen handling gjør hele kortet til én trykkflate; oppdateringsknappen og Tibber-symbolets lenke til bridgen beholder sine egne. Mer info uten egen entitet bruker Status-sensoren.",
      edOpenUi: "Tibber-symbolet åpner bridgen",
      edOpenUiHelp: "Et klikk på Tibber-symbolet åpner bridgens egen nettside i en ny fane.",
      edBlockShow: "Blokker",
      edBlockShowHelp: "Hva kortet består av, fra topp til bunn.",
      edShowBridge: "Bridgen",
      edShowBridgeHelp: "Bridgen tegnet slik den ser ut, med LED-ringen i fargen og rytmen den viser nå - slik Tibber-manualen forklarer dem.",
      edShowPulse: "Pulsen",
      edShowPulseHelp: "Hver Pulse IR tegnet slik den ser ut, med Home Assistants batterisymbol på kabinettet og LED-en i blinkmønsteret den viser nå - slik Tibber-manualen forklarer dem.",
      edBlockRoute: "Rute",
      edBlockRouteHelp: "Rutens fem deler, fra venstre mot høyre, hver med sin egen bryter. En forbindelse der symbolet er av, tegnes fortsatt som en linje.",
      edShowInternet: "Internett",
      edShowInternetHelp: "Home Assistants internettsymbol i starten: grønt så lenge bridgen når Tibber-serveren.",
      edShowWifi: "Wi-Fi",
      edShowWifiHelp: "Bridgens Wi-Fi: Home Assistants signalstolper mellom internett og bridgen.",
      edRouteBridge: "Bridge",
      edRouteBridgeHelp: "Bridgen med LED-ringen i fargen og rytmen den viser nå. I Minimal symbolet, farget etter den tilstanden.",
      edShowRadio: "Radioforbindelse",
      edShowRadioHelp: "868 MHz-forbindelsen mellom bridgen og Pulsen: Home Assistants signalstolper.",
      edRoutePulse: "Pulse",
      edRoutePulseHelp: "Hver Pulse IR med LED-en i blinkmønsteret den viser nå og Home Assistants batterisymbol. I Minimal symbolet og batterisymbolet.",
      edBlockDevices: "Enheter",
      edBlockDevicesHelp: "De to enhetene, hver med sin egen bryter.",
      edShowCaptions: "Vis ekstra tall",
      edShowCaptionsHelp: "Ordene og tallene ved siden av symbolene: Internett, signalet i dBm, batteriets prosent. I Minimal batteriets prosent.",
      edShowTexts: "Hva lysene betyr",
      edShowTextsHelp: "Under tegningene, hva lyset på hver enhet sier nå, slik Tibber-manualen forklarer det: fargen eller blinkmønsteret, og hva du bør gjøre.",
      edShowStatus: "Statusfliser",
      edShowStatusHelp: "Sky, Bridge og Pulse side om side, i rutens rekkefølge, hver med sin tilstand og en detaljlinje. Statuspillen på tittellinjen blir stående uansett.",
      edShowBattery: "Batteri",
      edShowBatteryHelp: "Batteriets prosent, spenningen og forløpet siden batteriene ble byttet.",
      edShowDetails: "Detaljer",
      edShowDetailsHelp: "En bunntekst i to grupper, bridgen og hver Pulse, navngitt som entitetene sine: signalet, fastvaren og siste oppstart, og for Pulsen temperaturen, når batteri og temperatur ble målt, og måleravlesningene.",
      edElCardBg: "Kortbakgrunn",
      edElCardBgHelp: "En egen farge og et eget bilde bak hele kortet.",
      edCardBgEnable: "Vis bakgrunn",
      edCardBgEnableHelp: "Tegner fargen og bildet nedenfor. Av gir kortet bakgrunnen temaet gir det.",
      edCardBgColor: "Farge",
      edCardBgColorHelp: "Bakgrunnsfarge for kortet.",
      edCardBgImage: "Bilde",
      edCardBgImageHelp: "Last opp et, eller lim inn en URL eller en lokal sti. JPEG, PNG, GIF og WebP. Hold det lite: kortet venter på det ved hver innlasting.",
      edCardBgImagePlaceholder: "f.eks. /local/my-image.jpg",
      edCardBgUpload: "Last opp bilde",
      edCardBgClear: "Fjern bilde",
      edCardBgSize: "Bildeoppførsel",
      edCardBgSizeHelp: "Hvordan bildet møter kantene av kortet.",
      bgSizeCover: "Fyll (cover)",
      bgSizeContain: "Tilpass (contain)",
      bgSizeAuto: "Faktisk størrelse",
      bgSizeRepeat: "Gjenta (fliser)",
      edCardBgOpacity: "Opasitet",
      edCardBgOpacityHelp: "Hvor mye av fargen og bildet som slipper gjennom, i prosent.",
      edElStatus: "Statusfarger",
      edElStatusHelp: "De fire fargene hver tilstand tegnes i: rutens symboler og linjer, pillen, flisene og batteriet.",
      edColorOk: "Alt i orden",
      edColorOkHelp: "Online, tilkoblet, batteriet i orden. Tomt tar temaets grønne.",
      edColorWarn: "Advarsel",
      edColorWarnHelp: "Lavt batteri, svakt Wi-Fi- eller radiosignal og en fastvareoppdatering som pågår. Tomt tar temaets ravgule.",
      edColorBad: "Problem",
      edColorBadHelp: "Bridgen svarer ikke eller avviser påloggingsinformasjonen, skyen er borte, Pulsen er stille eller uten data fra måleren, og batteri, Wi-Fi eller radiosignal er kritisk. Tomt tar temaets røde.",
      edColorUnknown: "Ukjent",
      edColorUnknownHelp: "Det som ikke kan vites mens bridgen ikke kan nås: internett, signalene, lysene. Tomt tar temaets grå.",
      edColorBrand: "Tibber-farge",
      edColorBrandHelp: "Tibber-symbolet. Tomt beholder Tibbers egen turkis.",
      edElTitle: "Korttittel",
      edElTitleHelp: "Kortets tittel.",
      edIcon: "Symbol",
      edIconHelp: "Et hvilket som helst MDI-symbol i stedet. Tomt tegner Tibber-symbolet.",
      edElSubline: "Undertittel",
      edElSublineHelp: "Når Pulsen sist sendte.",
      edElPill: "Statuspille",
      edElPillHelp: "Pillen til høyre på tittellinjen: Alt OK, eller problemet.",
      edPillTexts: "Statustekster",
      edPillTextsHelp: "Statuspillens tekst for hver tilstand - i Minimal linjens verktøytips. Din egen tekst erstatter den som vises i feltet; {value} står for tallet (prosent, dBm), {time} for hvor lenge.",
      edPillTextHelp: "Tomt beholder teksten som vises i feltet. {value} setter inn tallet, {time} hvor lenge; uten dem står teksten alene.",
      edElTile: "Flisetiketter",
      edElTileHelp: "Den lille overskriften på hver statusflis - Bridge, Sky, Pulse - og detaljlinjen under tilstanden.",
      edElTileValue: "Flisetilstander",
      edElTileValueHelp: "Tilstanden i hver flis, slik Home Assistant skriver den: Tilkoblet eller Frakoblet.",
      edElBatteryLabel: "Batterietikett",
      edElBatteryLabelHelp: "Ordet Batteri over grafen.",
      edElBatteryVolt: "Batterispenning",
      edElBatteryVoltHelp: "Spenningen ved siden av prosenten, og USB-strøm mens Pulsen går på det.",
      edElBatteryValue: "Batteritall",
      edElBatteryValueHelp: "Prosenten, stor.",
      edElDetails: "Detaljverdier",
      edElDetailsHelp: "Tallene til høyre i detaljene.",
      edElDetailsHead: "Detaljoverskrifter",
      edElDetailsHeadHelp: "Enhetsnavnene over detaljene: Bridge, Pulse IR.",
      edElBatteryAxisY: "Grafens y-akse",
      edElBatteryAxisYHelp: "Prosentene til venstre for batterigrafen.",
      edElBatteryAxisX: "Grafens x-akse",
      edElBatteryAxisXHelp: "Startdatoen og nå under batterigrafen.",
      edElGraph: "Batterigraf",
      edElGraphHelp: "Linjen i batterigrafen: tykkelsen og fargen i hvert område. Over varslingsterskelen går den i den første fargen, under glir den via den andre over i den tredje under den kritiske terskelen.",
      edElDetailsLabel: "Detaljetiketter",
      edElDetailsLabelHelp: "Navnene til venstre i detaljene: Wi-Fi-signal, Fastvare, Siste oppstart og resten.",
      edElLightTitle: "Lystilstander",
      edElLightTitleHelp: "Overskriften under hver tegning: hva lyset sier nå.",
      edElLightText: "Lysforklaringer",
      edElLightTextHelp: "Under den overskriften, fargen eller blinkmønsteret og hva du bør gjøre.",
      edElSymbol: "Tibber-symbol",
      edElSymbolHelp: "Symbolet i starten av tittellinjen, fargen og størrelsen.",
      edElRefresh: "Oppdateringsknapp",
      edElRefreshHelp: "Knappen i enden av tittellinjen som spør bridgen med en gang: symbolet, fargen og størrelsen.",
      edRefreshIconHelp: "Et hvilket som helst MDI-symbol i stedet.",
      edRefreshColorHelp: "Tomt beholder temaets grå. Etter en mislykket spørring får knappen problemfargen, uansett hva som er angitt her.",
      edElCaption: "Ekstra tall",
      edElCaptionHelp: "Ordene og tallene ved siden av rutens symboler: Internett, signalene i dBm, batteriets prosent på Pulsen.",
      edElInternet: "Internett",
      edElInternetHelp: "Symbolet i starten av ruten: internett, slik bridgen når Tibber-serveren - tilkoblet, ikke tilkoblet, eller ukjent mens bridgen ikke kan nås. Hver tilstand med egen farge og størrelse.",
      edElWifiSym: "Wi-Fi",
      edElWifiSymHelp: "Symbolet for bridgens Wi-Fi i hver tilstand: tre faste trinn på 10 dB over terskelen for svakt, deretter svakt og kritisk, som følger Wi-Fi-tersklene i integrasjonens alternativer, deretter ingen tilkobling og ukjent. Hver tilstand med egen farge og størrelse.",
      edElRadioSym: "Radioforbindelse",
      edElRadioSymHelp: "Symbolet for en Pulses radioforbindelse i hver tilstand: tre faste trinn på 10 dB over terskelen for svakt, deretter svakt og kritisk, som følger radiotersklene i integrasjonens alternativer, deretter ingen tilkobling og ukjent. Hver tilstand med egen farge og størrelse.",
      edElBatterySym: "Batteri",
      edElBatterySymHelp: "Batterisymbolet på Pulsen og i minimallinjen i hver tilstand: faste trinn på ti prosent over terskelen for lavt, deretter lavt og kritisk, som følger batteritersklene i integrasjonens alternativer, deretter USB-strøm og ukjent. Hver tilstand med egen farge og størrelse.",
      edElBridgeSym: "Bridge",
      edElBridgeSymHelp: "Bridgens tegning i Rute og Enhet, og symbolet i minimallinjen for hver tilstand av ringen, hver med egen farge og størrelse.",
      edElPulseSym: "Pulse",
      edElPulseSymHelp: "Pulsens tegning i Rute og Enhet, og symbolet i minimallinjen for hver tilstand av lyset, hver med egen farge og størrelse.",
      edElLine: "Forbindelseslinje",
      edElLineHelp: "Linjen mellom rutens deler i Rute og Minimal: tykkelsen, opasiteten og fargen i hver tilstand av forbindelsen. En forbindelse i kritisk tilstand, uten tilkobling eller ukjent forblir stiplet.",
      edLineWidth: "Tykkelse",
      edLineWidthHelp: "Linjens tykkelse i piksler.",
      edLineOpacity: "Opasitet",
      edLineOpacityHelp: "Hvor tydelig linjen vises, i prosent: lavere lar den tre tilbake bak symbolene.",
      edDrawingSize: "Tegningsstørrelse",
      edDrawingSizeHelp: "Tegningens høyde, f.eks. 140px; bredden følger. Tomt beholder størrelsen hvert format tegner den i.",
      edStateConnected: "Tilkoblet",
      edStateNotConnected: "Ikke tilkoblet",
      edStateNoConnection: "Ingen tilkobling",
      edStateUsb: "USB-strøm",
      edStateUnknown: "Ukjent",
      edStateHelp: {
        internet_ok: "Symbolet så lenge bridgen når Tibber-serveren.",
        internet_bad: "Symbolet så lenge bridgen ikke når Tibber-serveren.",
        internet_unknown: "Symbolet så lenge selve bridgen ikke kan nås.",
        wifi_off: "Symbolet så lenge bridgen ikke har Wi-Fi-tilkobling.",
        wifi_unknown: "Symbolet så lenge bridgen ikke kan nås, så signalet er ukjent.",
        radio_off: "Symbolet så lenge Pulsen ikke har tilkobling til bridgen.",
        radio_unknown: "Symbolet så lenge bridgen ikke kan nås, så Pulsens signal er ukjent.",
        battery_usb: "Symbolet så lenge Pulsen går på USB-strøm.",
        battery_unknown: "Symbolet så lenge batterinivået er ukjent.",
        bridge: "Bridgens symbol i minimallinjen så lenge ringen viser denne tilstanden.",
        pulse: "Pulsens symbol i minimallinjen så lenge lyset viser denne tilstanden.",
      },
      edLevelGood: "Bra",
      edLevelWeak: "Svakt",
      edLevelFine: "I orden",
      edLevelLow: "Lavt",
      edLevelCritical: "Kritisk",
      edIconStepHelp: "Symbolet for dette området. Trinnene over varslingsterskelen er faste, ikke en innstilling.",
      edIconThresholdHelp: (name) => `Symbolet for dette området. Det følger «${name}» i integrasjonens alternativer, der det kan endres.`,
      edThresholdNames: {
        wifi: { warn: "Wi-Fi svakt under", bad: "Wi-Fi kritisk under" },
        radio: { warn: "Radiosignal svakt under", bad: "Radiosignal kritisk under" },
        battery: { warn: "Batteri lavt under", bad: "Batteri kritisk under" },
      },
      edSymbolColor: "Symbolfarge",
      edSymbolColorHelp: "Overstyrer standarden for denne tilstanden fra statusfargene under Oppsett → Generelt.",
      edSymbolSize: "Symbolstørrelse",
      edSymbolSizeHelp: "F.eks. 24px. Tomt beholder størrelsen hvert format tegner det i.",
      edStateTextColorHelp: "Tekstfarge i hver tilstand. Tomt: temaets så lenge alt er i orden, statusfargene under Oppsett → Generelt ved en advarsel eller et problem. En egen farge erstatter dem, så teksten ikke lenger viser tilstanden.",
      edColor: "Farge",
      edColorHelp: "Tekstfarge. Tomt beholder temaets.",
      edPillColorHelp: "Én fast tekstfarge for pillen i hver tilstand - alt i orden, advarsel og problem likt. Den overstyrer statusfargene under Oppsett → Generelt for pillen, så teksten ikke lenger viser tilstanden; bakgrunnen gjør det fortsatt. Tomt beholder statusfargene.",
      edColorPlaceholder: "f.eks. #ff5722 eller var(--my-red)",
      edFont: "Skrift",
      edFontHelp: "Skriftstørrelse, og om den er fet, kursiv, i store bokstaver eller understreket.",
      edFontPlaceholder: "f.eks. 1.2em eller 20px",
      edBold: "Fet",
      edItalic: "Kursiv",
      edUppercase: "Store",
      edUnderline: "Understreket",
      edLetterSpacing: "Bokstavavstand",
      edLetterSpacingHelp: "Avstand mellom bokstavene. Tomt beholder skriftens egen avstand.",
      edLetterSpacingPlaceholder: "f.eks. 0.05em eller 1px",
      presetDefault: "Standard",
      presetCustom: "Egendefinert",
      presetPrimary: "Primær",
      presetAccent: "Aksent",
      presetRed: "Rød",
      presetPink: "Rosa",
      presetPurple: "Lilla",
      presetDeepPurple: "Dyp lilla",
      presetIndigo: "Indigo",
      presetBlue: "Blå",
      presetLightBlue: "Lyseblå",
      presetCyan: "Cyan",
      presetTeal: "Blågrønn",
      presetGreen: "Grønn",
      presetLightGreen: "Lysegrønn",
      presetLime: "Lime",
      presetYellow: "Gul",
      presetAmber: "Ravgul",
      presetOrange: "Oransje",
      presetDeepOrange: "Dyp oransje",
      presetBrown: "Brun",
      presetGrey: "Grå",
      presetBlueGrey: "Blågrå",
    },
    sv: {
      title: "Tibber",
      loading: "Laddar…",
      noEntry: "Ingen Tibber Bridge-post är konfigurerad.",
      entryGone: "Bridgen som det här kortet visar är inte längre konfigurerad. Välj en i kortets inställningar.",
      failed: (e) => `Bridgen kunde inte läsas: ${e}`,
      refresh: "Fråga Bridgen nu",
      refreshFailed: (e) => `Avfrågningen misslyckades: ${e}`,
      // Short in every language: the pill and the subline share the title
      // line with the title, and a long word breaks it onto two lines.
      allFine: "Allt OK",
      bridgeOffline: (span) => `Bridgen tyst i ${span}`,
      bridgeOfflineShort: "Bridgen svarar inte",
      authFailed: "Inloggningsuppgifter avvisade",
      cloudOff: "Ingen anslutning till Tibber",
      pulseSilent: (span) => `Pulse tyst i ${span}`,
      batteryLow: (pct) => `Batteri lågt: ${pct}`,
      batteryCritical: (pct) => `Batteri kritiskt: ${pct}`,
      wifiCritical: (dbm) => `Wi-Fi kritiskt: ${dbm}`,
      wifiWeak: (dbm) => `Wi-Fi svagt: ${dbm}`,
      radioCritical: (dbm) => `Radiosignal kritisk: ${dbm}`,
      radioWeak: (dbm) => `Radiosignal svag: ${dbm}`,
      liveDown: "Livekanalen är bruten",
      updating: "Firmware uppdateras",
      tileBridge: "Bridge",
      ledNormal: "Ansluten till Tibber",
      ledNormalSignal: "Ring blå",
      ledNormalMeaning: "Normal drift: Bridgen är ansluten till Wi-Fi och når Tibber-servern.",
      ledUpdating: "Uppdaterar firmware",
      ledUpdatingSignal: "Ring orange, blinkande",
      ledUpdatingMeaning: "Låt Bridgen vara inkopplad tills ringen är blå igen.",
      ledStarting: "Startar",
      ledStartingSignal: "Ring vit",
      ledStartingMeaning: "Bridgen har just startat och ansluter.",
      ledNoServer: "Tibber-servern kan inte nås",
      ledNoServerSignal: "Ring röd och gul, blinkande",
      ledNoServerMeaning: "Bridgen är ansluten till Wi-Fi men når inte Tibber-servern. Starta om Bridgen och routern; om det kvarstår, para ihop Bridgen igen i Tibber-appen.",
      ledNoWifi: "Inget Wi-Fi",
      ledNoWifiSignal: "Ring röd och lila, blinkande",
      ledNoWifiMeaning: "Bridgen kan inte ansluta till Wi-Fi. Flytta den närmare routern, eller para ihop den igen i Tibber-appen om Wi-Fi-inställningarna har ändrats.",
      ledUnknown: "Kan inte nås",
      ledUnknownSignal: "Ring okänd",
      ledUnknownMeaning: "Home Assistant når inte Bridgen, så dess ring kan inte avläsas: släckt utan ström, röd och lila utan Wi-Fi.",
      pulseNormal: "Läser mätaren",
      pulseNormalSignal: "Korta blinkningar",
      pulseNormalMeaning: "Normal drift: LED:en blinkar varje gång Pulse skickar data.",
      pulsePairing: "Redo att paras ihop",
      pulsePairingSignal: "Fast sken",
      pulsePairingMeaning: "Pulse är inte ihopparad med Bridgen än. Para ihop den i Tibber-appen.",
      pulseScanning: "Söker efter mätaren",
      pulseScanningSignal: "2 blinkningar per sekund",
      pulseScanningMeaning: "Pulse tar reda på hur mätaren ska läsas av.",
      pulseNoMeter: "Ingen data från mätaren",
      pulseNoMeterSignal: "4 blinkningar var 10:e sekund",
      pulseNoMeterMeaning: "Justera läshuvudet över mätarens optiska port. Om det kvarstår, återställ Pulse.",
      pulseNoBridge: "Ingen anslutning till Bridgen",
      pulseNoBridgeSignal: "3 blinkningar var 10:e sekund",
      pulseNoBridgeMeaning: "Bridgen hör ingenting från Pulse. Flytta dem närmare varandra eller starta om båda; om det kvarstår, återställ Pulse.",
      pulseDark: "Batteriet tomt",
      pulseDarkSignal: "Inget sken",
      pulseDarkMeaning: "Byt batterierna.",
      pulseUnknown: "Okänd",
      pulseUnknownSignal: "LED okänd",
      pulseUnknownMeaning: "Home Assistant når inte Bridgen, så ingenting är känt om Pulse.",
      sceneInternet: "Internet",
      tileCloud: "Moln",
      tilePulse: "Pulse",
      notConnected: "Inte ansluten",
      noPacket: (span) => `Inget paket på ${span}`,
      wifi: "Wi-Fi",
      mqtt: "MQTT",
      lqi: "LQI",
      battery: "Batteri",
      usbPower: "USB-ström",
      lastPacket: (span) => `Skickat för ${span} sedan`,
      pulses: (n) => `${n} Pulse-enheter`,
      detWifi: "Wi-Fi-signal",
      detRadio: "Radiosignal",
      detTemperature: "Temperatur",
      detFirmware: "Firmware",
      detFwStatus: "Firmwarestatus",
      detLastBoot: "Senaste start",
      detReported: "Batteri och temperatur uppmätt",
      detReadings: "Mätaravläsningar",
      readings: (ok, bad) => `${ok} giltiga · ${bad} ogiltiga`,
      upToDate: "aktuell",
      fwUpdating: "uppdatering pågår",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dagar`),
      ago: (span) => `för ${span} sedan`,
      now: "nu",
      // ---- editor
      edPanelSettings: "Inställningar",
      edPanelSettingsDesc: "Allmänt och innehåll",
      edPanelLayout: "Layout",
      edPanelLayoutDesc: "Allmänt, färger och typsnitt, symboler",
      edGroupGeneral: "Allmänt",
      edGroupContent: "Innehåll",
      edGroupFonts: "Färger och typsnitt",
      edGroupSymbols: "Symboler",
      edEntry: "Bridge",
      edEntryHelp: "Vilken Bridge kortet visar. Tomt tar den första.",
      edLayout: "Format",
      edLayoutHelp: "Sträcka: vägen som datan tar, från internet via Bridgen till Pulse. Enhet: Bridgen och Pulse sida vid sida. Minimal: en rad med sträckans tillstånd som färgade symboler. Sträcka och Enhet har fler block under Innehåll.",
      layoutDevice: "Enhet",
      layoutRoute: "Sträcka",
      layoutMinimal: "Minimal",
      edTitle: "Kortrubrik",
      edTitleHelp: "Tomt visar postens namn.",
      edHideTitle: "Dölj",
      edHideTitleHelp: "Dölj rubriken, även när en är angiven ovan. Allt annat på rubrikraden finns kvar.",
      edShowIcon: "Visa Tibber-symbolen",
      edShowIconHelp: "Tibber-symbolen i början av rubrikraden.",
      edShowSubline: "Visa underrubriken",
      edShowSublineHelp: "När Pulse senast skickade, under rubriken.",
      edShowPill: "Visa status",
      edShowPillHelp: "Brickan med det samlade tillståndet: Allt OK, eller vad som är fel.",
      edShowRefresh: "Visa uppdateringsknappen",
      edShowRefreshHelp: "Frågar Bridgen direkt i stället för att vänta på nästa avfrågning.",
      edTapAction: "Tryckåtgärd",
      edTapActionHelp: "Vad ett tryck på kortet gör. Standard: varje del öppnar sin egen entitet. Varje annan åtgärd gör hela kortet till en enda tryckyta; uppdateringsknappen och Tibber-symbolens länk till Bridgen behåller sina egna. Mer information utan en egen entitet använder Status-sensorn.",
      edOpenUi: "Tibber-symbolen öppnar Bridgen",
      edOpenUiHelp: "Ett klick på Tibber-symbolen öppnar Bridgens egen webbsida i en ny flik.",
      edBlockShow: "Block",
      edBlockShowHelp: "Vad kortet består av, uppifrån och ned.",
      edShowBridge: "Bridgen",
      edShowBridgeHelp: "Bridgen ritad som den ser ut, med LED-ringen i den färg och rytm den visar nu - så som Tibbers manual förklarar dem.",
      edShowPulse: "Pulse",
      edShowPulseHelp: "Varje Pulse IR ritad som den ser ut, med Home Assistants batterisymbol på höljet och LED:en i det blinkmönster den visar nu - så som Tibbers manual förklarar dem.",
      edBlockRoute: "Sträcka",
      edBlockRouteHelp: "Sträckans fem delar, från vänster till höger, var och en med eget reglage. En anslutning vars symbol är av ritas ändå som en linje.",
      edShowInternet: "Internet",
      edShowInternetHelp: "Home Assistants internetsymbol i början: grön så länge Bridgen når Tibber-servern.",
      edShowWifi: "Wi-Fi",
      edShowWifiHelp: "Bridgens Wi-Fi: Home Assistants signalstaplar mellan internet och Bridgen.",
      edRouteBridge: "Bridge",
      edRouteBridgeHelp: "Bridgen med LED-ringen i den färg och rytm den visar nu. I Minimal dess symbol, färgad efter det tillståndet.",
      edShowRadio: "Radiolänk",
      edShowRadioHelp: "868 MHz-länken mellan Bridgen och Pulse: Home Assistants signalstaplar.",
      edRoutePulse: "Pulse",
      edRoutePulseHelp: "Varje Pulse IR med LED:en i det blinkmönster den visar nu och Home Assistants batterisymbol. I Minimal dess symbol och batterisymbolen.",
      edBlockDevices: "Enheter",
      edBlockDevicesHelp: "De två enheterna, var och en med eget reglage.",
      edShowCaptions: "Visa extra värden",
      edShowCaptionsHelp: "Orden och siffrorna bredvid symbolerna: Internet, signalen i dBm, batteriets procent. I Minimal batteriets procent.",
      edShowTexts: "Vad lamporna betyder",
      edShowTextsHelp: "Under ritningarna, vad varje enhets lampa säger nu, så som Tibbers manual förklarar det: dess färg eller blinkmönster, och vad du ska göra.",
      edShowStatus: "Statusrutor",
      edShowStatusHelp: "Moln, Bridge och Pulse sida vid sida, i sträckans ordning, var och en med sitt tillstånd och en detaljrad. Statusbrickan på rubrikraden finns kvar i vilket fall.",
      edShowBattery: "Batteri",
      edShowBatteryHelp: "Batteriets procent, dess spänning och förloppet sedan batterierna byttes.",
      edShowDetails: "Detaljer",
      edShowDetailsHelp: "En sidfot i två grupper, Bridgen och varje Pulse, namngivna som deras entiteter: signalen, firmware och senaste start, och för Pulse dess temperatur, när batteri och temperatur mättes, och mätaravläsningarna.",
      edElCardBg: "Kortbakgrund",
      edElCardBgHelp: "En egen färg och en egen bild bakom hela kortet.",
      edCardBgEnable: "Visa bakgrund",
      edCardBgEnableHelp: "Ritar färgen och bilden nedan. Av ger kortet den bakgrund som temat ger det.",
      edCardBgColor: "Färg",
      edCardBgColorHelp: "Kortets bakgrundsfärg.",
      edCardBgImage: "Bild",
      edCardBgImageHelp: "Ladda upp en, eller klistra in en URL eller en lokal sökväg. JPEG, PNG, GIF och WebP. Håll den liten: kortet väntar på den vid varje inläsning.",
      edCardBgImagePlaceholder: "t.ex. /local/my-image.jpg",
      edCardBgUpload: "Ladda upp bild",
      edCardBgClear: "Ta bort bild",
      edCardBgSize: "Bildbeteende",
      edCardBgSizeHelp: "Hur bilden möter kortets kanter.",
      bgSizeCover: "Fyll (cover)",
      bgSizeContain: "Anpassa (contain)",
      bgSizeAuto: "Faktisk storlek",
      bgSizeRepeat: "Upprepa (sida vid sida)",
      edCardBgOpacity: "Opacitet",
      edCardBgOpacityHelp: "Hur mycket av färgen och bilden som syns igenom, i procent.",
      edElStatus: "Statusfärger",
      edElStatusHelp: "De fyra färger som varje tillstånd ritas i: sträckans symboler och linjer, brickan, rutorna och batteriet.",
      edColorOk: "Allt bra",
      edColorOkHelp: "Online, ansluten, batteriet bra. Tomt tar temats gröna.",
      edColorWarn: "Varning",
      edColorWarnHelp: "Lågt batteri, svag Wi-Fi- eller radiosignal och en pågående firmwareuppdatering. Tomt tar temats bärnstensgula.",
      edColorBad: "Problem",
      edColorBadHelp: "Bridgen svarar inte eller avvisar inloggningsuppgifterna, molnet borta, Pulse tyst eller utan data från mätaren, samt batteri, Wi-Fi eller radiosignal kritiskt. Tomt tar temats röda.",
      edColorUnknown: "Okänd",
      edColorUnknownHelp: "Det som inte går att veta medan Bridgen inte kan nås: internet, signalerna, lamporna. Tomt tar temats grå.",
      edColorBrand: "Tibber-färg",
      edColorBrandHelp: "Tibber-symbolen. Tomt behåller Tibbers egen turkos.",
      edElTitle: "Kortrubrik",
      edElTitleHelp: "Kortets rubrik.",
      edIcon: "Symbol",
      edIconHelp: "Valfri MDI-symbol i dess ställe. Tomt ritar Tibber-symbolen.",
      edElSubline: "Underrubrik",
      edElSublineHelp: "När Pulse senast skickade.",
      edElPill: "Statusbricka",
      edElPillHelp: "Brickan till höger på rubrikraden: Allt OK, eller problemet.",
      edPillTexts: "Statustexter",
      edPillTextsHelp: "Statusbrickans text för varje tillstånd - i Minimal radens verktygstips. Din egen text ersätter den som visas i fältet; {value} står för värdet (procent, dBm), {time} för hur länge.",
      edPillTextHelp: "Tomt behåller texten som visas i fältet. {value} infogar värdet, {time} hur länge; utan dem står texten för sig själv.",
      edElTile: "Rutornas etiketter",
      edElTileHelp: "Den lilla rubriken på varje statusruta - Bridge, Moln, Pulse - och detaljraden under dess tillstånd.",
      edElTileValue: "Rutornas tillstånd",
      edElTileValueHelp: "Tillståndet i varje ruta, så som Home Assistant skriver det: Ansluten eller Frånkopplad.",
      edElBatteryLabel: "Batterietikett",
      edElBatteryLabelHelp: "Ordet Batteri ovanför grafen.",
      edElBatteryVolt: "Batterispänning",
      edElBatteryVoltHelp: "Spänningen bredvid procenten, och USB-ström medan Pulse drivs av det.",
      edElBatteryValue: "Batterivärde",
      edElBatteryValueHelp: "Procenten, i stort format.",
      edElDetails: "Detaljvärden",
      edElDetailsHelp: "Värdena till höger i detaljerna.",
      edElDetailsHead: "Detaljrubriker",
      edElDetailsHeadHelp: "Enhetsnamnen ovanför detaljerna: Bridge, Pulse IR.",
      edElBatteryAxisY: "Grafens y-axel",
      edElBatteryAxisYHelp: "Procentvärdena till vänster om batterigrafen.",
      edElBatteryAxisX: "Grafens x-axel",
      edElBatteryAxisXHelp: "Startdatumet och nu under batterigrafen.",
      edElGraph: "Batterigraf",
      edElGraphHelp: "Batterigrafens linje: dess tjocklek och dess färg i varje intervall. Över varningsgränsen går den i den första färgen, under den övergår den via den andra till den tredje under den kritiska gränsen.",
      edElDetailsLabel: "Detaljetiketter",
      edElDetailsLabelHelp: "Namnen till vänster i detaljerna: Wi-Fi-signal, Firmware, Senaste start och resten.",
      edElLightTitle: "Lampornas tillstånd",
      edElLightTitleHelp: "Rubriken under varje ritning: vad dess lampa säger nu.",
      edElLightText: "Lampornas förklaringar",
      edElLightTextHelp: "Under den rubriken, färgen eller blinkmönstret och vad du ska göra.",
      edElSymbol: "Tibber-symbol",
      edElSymbolHelp: "Symbolen i början av rubrikraden, dess färg och dess storlek.",
      edElRefresh: "Uppdateringsknapp",
      edElRefreshHelp: "Knappen i slutet av rubrikraden som frågar Bridgen direkt: dess symbol, färg och storlek.",
      edRefreshIconHelp: "Valfri MDI-symbol i dess ställe.",
      edRefreshColorHelp: "Tomt behåller temats grå. Efter en misslyckad avfrågning får knappen problemfärgen, oavsett vad som anges här.",
      edElCaption: "Extra värden",
      edElCaptionHelp: "Orden och siffrorna bredvid sträckans symboler: Internet, signalerna i dBm, batteriets procent på Pulse.",
      edElInternet: "Internet",
      edElInternetHelp: "Symbolen i början av sträckan: internet, så som Bridgen når Tibber-servern - ansluten, inte ansluten, eller okänd medan Bridgen inte kan nås. Varje tillstånd med egen färg och storlek.",
      edElWifiSym: "Wi-Fi",
      edElWifiSymHelp: "Symbolen för Bridgens Wi-Fi i varje tillstånd: tre fasta steg om 10 dB över gränsen för svag, sedan svag och kritisk, som följer Wi-Fi-gränserna i integrationens alternativ, sedan ingen anslutning och okänd. Varje tillstånd med egen färg och storlek.",
      edElRadioSym: "Radiolänk",
      edElRadioSymHelp: "Symbolen för radiolänken till en Pulse i varje tillstånd: tre fasta steg om 10 dB över gränsen för svag, sedan svag och kritisk, som följer radiogränserna i integrationens alternativ, sedan ingen anslutning och okänd. Varje tillstånd med egen färg och storlek.",
      edElBatterySym: "Batteri",
      edElBatterySymHelp: "Batterisymbolen på Pulse och i minimalraden i varje tillstånd: fasta steg om tio procent över gränsen för lågt, sedan lågt och kritiskt, som följer batterigränserna i integrationens alternativ, sedan USB-ström och okänt. Varje tillstånd med egen färg och storlek.",
      edElBridgeSym: "Bridge",
      edElBridgeSymHelp: "Bridgens ritning i Sträcka och Enhet, och dess symbol i minimalraden för varje tillstånd hos ringen, var och en med egen färg och storlek.",
      edElPulseSym: "Pulse",
      edElPulseSymHelp: "Pulse-ritningen i Sträcka och Enhet, och dess symbol i minimalraden för varje tillstånd hos lampan, var och en med egen färg och storlek.",
      edElLine: "Anslutningslinje",
      edElLineHelp: "Linjen mellan sträckans delar i Sträcka och Minimal: dess tjocklek, dess opacitet och dess färg i varje tillstånd hos länken. En länk i kritiskt tillstånd, utan anslutning eller okänd förblir streckad.",
      edLineWidth: "Tjocklek",
      edLineWidthHelp: "Linjens tjocklek i pixlar.",
      edLineOpacity: "Opacitet",
      edLineOpacityHelp: "Hur tydligt linjen syns, i procent: lägre låter den träda tillbaka bakom symbolerna.",
      edDrawingSize: "Ritningens storlek",
      edDrawingSizeHelp: "Ritningens höjd, t.ex. 140px; bredden följer. Tomt behåller storleken som varje format ritar den i.",
      edStateConnected: "Ansluten",
      edStateNotConnected: "Inte ansluten",
      edStateNoConnection: "Ingen anslutning",
      edStateUsb: "USB-ström",
      edStateUnknown: "Okänd",
      edStateHelp: {
        internet_ok: "Symbolen medan Bridgen når Tibber-servern.",
        internet_bad: "Symbolen medan Bridgen inte når Tibber-servern.",
        internet_unknown: "Symbolen medan Bridgen själv inte kan nås.",
        wifi_off: "Symbolen medan Bridgen saknar Wi-Fi-anslutning.",
        wifi_unknown: "Symbolen medan Bridgen inte kan nås, så dess signal är okänd.",
        radio_off: "Symbolen medan Pulse saknar anslutning till Bridgen.",
        radio_unknown: "Symbolen medan Bridgen inte kan nås, så signalen från Pulse är okänd.",
        battery_usb: "Symbolen medan Pulse drivs med USB-ström.",
        battery_unknown: "Symbolen medan ingen batterinivå är känd.",
        bridge: "Bridgens symbol i minimalraden medan ringen visar detta tillstånd.",
        pulse: "Symbolen för Pulse i minimalraden medan lampan visar detta tillstånd.",
      },
      edLevelGood: "Bra",
      edLevelWeak: "Svag",
      edLevelFine: "OK",
      edLevelLow: "Låg",
      edLevelCritical: "Kritisk",
      edIconStepHelp: "Symbolen för detta intervall. Stegen över varningsgränsen är fasta, ingen inställning.",
      edIconThresholdHelp: (name) => `Symbolen för detta intervall. Det följer ”${name}” i integrationens alternativ, där det kan ändras.`,
      edThresholdNames: {
        wifi: { warn: "Wi-Fi svagt under", bad: "Wi-Fi kritiskt under" },
        radio: { warn: "Radiosignal svag under", bad: "Radiosignal kritisk under" },
        battery: { warn: "Batteri lågt under", bad: "Batteri kritiskt under" },
      },
      edSymbolColor: "Symbolfärg",
      edSymbolColorHelp: "Åsidosätter tillståndets standard från statusfärgerna under Layout → Allmänt.",
      edSymbolSize: "Symbolstorlek",
      edSymbolSizeHelp: "T.ex. 24px. Tomt behåller storleken som varje format ritar den i.",
      edStateTextColorHelp: "Textfärg i varje tillstånd. Tomt: temats medan allt är bra, statusfärgerna under Layout → Allmänt vid en varning eller ett problem. En egen färg ersätter dem, så texten visar inte längre tillståndet.",
      edColor: "Färg",
      edColorHelp: "Textfärg. Tomt behåller temats.",
      edPillColorHelp: "En fast textfärg för brickan i varje tillstånd - allt bra, varning och problem lika. Den åsidosätter statusfärgerna under Layout → Allmänt för brickan, så dess text visar inte längre tillståndet; bakgrunden gör det fortfarande. Tomt behåller statusfärgerna.",
      edColorPlaceholder: "t.ex. #ff5722 eller var(--my-red)",
      edFont: "Typsnitt",
      edFontHelp: "Teckenstorlek, och om texten är fet, kursiv, i versaler eller understruken.",
      edFontPlaceholder: "t.ex. 1.2em eller 20px",
      edBold: "Fet",
      edItalic: "Kursiv",
      edUppercase: "Versaler",
      edUnderline: "Understruken",
      edLetterSpacing: "Teckenavstånd",
      edLetterSpacingHelp: "Avstånd mellan bokstäverna. Tomt lämnar typsnittets eget avstånd.",
      edLetterSpacingPlaceholder: "t.ex. 0.05em eller 1px",
      presetDefault: "Standard",
      presetCustom: "Anpassad",
      presetPrimary: "Primär",
      presetAccent: "Accent",
      presetRed: "Röd",
      presetPink: "Rosa",
      presetPurple: "Lila",
      presetDeepPurple: "Mörklila",
      presetIndigo: "Indigo",
      presetBlue: "Blå",
      presetLightBlue: "Ljusblå",
      presetCyan: "Cyan",
      presetTeal: "Blågrön",
      presetGreen: "Grön",
      presetLightGreen: "Ljusgrön",
      presetLime: "Lime",
      presetYellow: "Gul",
      presetAmber: "Bärnsten",
      presetOrange: "Orange",
      presetDeepOrange: "Mörkorange",
      presetBrown: "Brun",
      presetGrey: "Grå",
      presetBlueGrey: "Blågrå",
    },
    nl: {
      title: "Tibber",
      loading: "Laden…",
      noEntry: "Er is geen Tibber Bridge-item ingesteld.",
      entryGone: "De bridge die deze kaart toont, is niet meer ingesteld. Kies er een in de instellingen van de kaart.",
      failed: (e) => `De bridge kon niet worden gelezen: ${e}`,
      refresh: "Bridge nu bevragen",
      refreshFailed: (e) => `Het opvragen is mislukt: ${e}`,
      // Short in every language: the pill and the subline share the title
      // line with the title, and a long word breaks it onto two lines.
      allFine: "Alles OK",
      bridgeOffline: (span) => `Bridge reageert al ${span} niet`,
      bridgeOfflineShort: "Bridge reageert niet",
      authFailed: "Inloggegevens geweigerd",
      cloudOff: "Geen verbinding met Tibber",
      pulseSilent: (span) => `Pulse al ${span} stil`,
      batteryLow: (pct) => `Batterij laag: ${pct}`,
      batteryCritical: (pct) => `Batterij kritiek: ${pct}`,
      wifiCritical: (dbm) => `Wifi kritiek: ${dbm}`,
      wifiWeak: (dbm) => `Wifi zwak: ${dbm}`,
      radioCritical: (dbm) => `Radiosignaal kritiek: ${dbm}`,
      radioWeak: (dbm) => `Radiosignaal zwak: ${dbm}`,
      liveDown: "Livekanaal onderbroken",
      updating: "Firmware-update bezig",
      tileBridge: "Bridge",
      ledNormal: "Verbonden met Tibber",
      ledNormalSignal: "Ring blauw",
      ledNormalMeaning: "Normaal bedrijf: de bridge zit op de wifi en bereikt de Tibber-server.",
      ledUpdating: "Firmware wordt bijgewerkt",
      ledUpdatingSignal: "Ring oranje, knipperend",
      ledUpdatingMeaning: "Laat de bridge aangesloten tot de ring weer blauw is.",
      ledStarting: "Opstarten",
      ledStartingSignal: "Ring wit",
      ledStartingMeaning: "De bridge is net opgestart en maakt verbinding.",
      ledNoServer: "Tibber-server niet bereikbaar",
      ledNoServerSignal: "Ring rood en geel, knipperend",
      ledNoServerMeaning: "De bridge zit op de wifi maar bereikt de Tibber-server niet. Herstart de bridge en de router; blijft het zo, koppel de bridge dan opnieuw in de Tibber-app.",
      ledNoWifi: "Geen wifi",
      ledNoWifiSignal: "Ring rood en paars, knipperend",
      ledNoWifiMeaning: "De bridge kan geen verbinding maken met de wifi. Zet hem dichter bij de router, of koppel hem opnieuw in de Tibber-app als de wifi-instellingen zijn gewijzigd.",
      ledUnknown: "Niet bereikbaar",
      ledUnknownSignal: "Ring onbekend",
      ledUnknownMeaning: "Home Assistant bereikt de bridge niet, dus de ring is niet af te lezen: donker zonder stroom, rood en paars zonder wifi.",
      pulseNormal: "Leest de meter",
      pulseNormalSignal: "Korte knippers",
      pulseNormalMeaning: "Normaal bedrijf: de led knippert telkens wanneer de Pulse gegevens verstuurt.",
      pulsePairing: "Klaar om te koppelen",
      pulsePairingSignal: "Brandt continu",
      pulsePairingMeaning: "De Pulse is nog niet gekoppeld met de bridge. Koppel hem in de Tibber-app.",
      pulseScanning: "Zoekt de meter",
      pulseScanningSignal: "2 knippers per seconde",
      pulseScanningMeaning: "De Pulse zoekt uit hoe hij de meter kan uitlezen.",
      pulseNoMeter: "Geen meterdata",
      pulseNoMeterSignal: "4 knippers per 10 seconden",
      pulseNoMeterMeaning: "Richt de leeskop opnieuw uit op de optische poort van de meter. Blijft het zo, reset dan de Pulse.",
      pulseNoBridge: "Geen verbinding met de bridge",
      pulseNoBridgeSignal: "3 knippers per 10 seconden",
      pulseNoBridgeMeaning: "De bridge hoort niets van de Pulse. Zet de twee dichter bij elkaar of herstart beide; blijft het zo, reset dan de Pulse.",
      pulseDark: "Batterij leeg",
      pulseDarkSignal: "Geen licht",
      pulseDarkMeaning: "Vervang de batterijen.",
      pulseUnknown: "Onbekend",
      pulseUnknownSignal: "Led onbekend",
      pulseUnknownMeaning: "Home Assistant bereikt de bridge niet, dus over de Pulse is niets bekend.",
      sceneInternet: "Internet",
      tileCloud: "Cloud",
      tilePulse: "Pulse",
      notConnected: "Niet verbonden",
      noPacket: (span) => `Al ${span} geen pakket`,
      wifi: "Wifi",
      mqtt: "MQTT",
      lqi: "LQI",
      battery: "Batterij",
      usbPower: "USB-voeding",
      lastPacket: (span) => `${span} geleden verzonden`,
      pulses: (n) => `${n} Pulses`,
      detWifi: "Wifi-signaal",
      detRadio: "Radiosignaal",
      detTemperature: "Temperatuur",
      detFirmware: "Firmware",
      detFwStatus: "Firmwarestatus",
      detLastBoot: "Laatste opstart",
      detReported: "Batterij & temperatuur gemeten",
      detReadings: "Meteruitlezingen",
      readings: (ok, bad) => `${ok} geldig · ${bad} ongeldig`,
      upToDate: "up-to-date",
      fwUpdating: "update bezig",
      secs: (n) => `${n} s`,
      mins: (n) => `${n} min`,
      hours: (n) => `${n} h`,
      days: (n) => (n === 1 ? "1 dag" : `${n} dagen`),
      ago: (span) => `${span} geleden`,
      now: "nu",
      // ---- editor
      edPanelSettings: "Instellingen",
      edPanelSettingsDesc: "Algemeen en inhoud",
      edPanelLayout: "Indeling",
      edPanelLayoutDesc: "Algemeen, kleuren en lettertypen, pictogrammen",
      edGroupGeneral: "Algemeen",
      edGroupContent: "Inhoud",
      edGroupFonts: "Kleuren en lettertypen",
      edGroupSymbols: "Pictogrammen",
      edEntry: "Bridge",
      edEntryHelp: "Welke bridge de kaart toont. Leeg neemt de eerste.",
      edLayout: "Weergave",
      edLayoutHelp: "Route: de weg die de gegevens afleggen, van het internet via de bridge naar de Pulse. Apparaat: de bridge en de Pulse naast elkaar. Minimaal: één regel met de toestanden van de route als gekleurde pictogrammen. Route en Apparaat krijgen extra blokken onder Inhoud.",
      layoutDevice: "Apparaat",
      layoutRoute: "Route",
      layoutMinimal: "Minimaal",
      edTitle: "Kaarttitel",
      edTitleHelp: "Leeg toont de naam van het item.",
      edHideTitle: "Verbergen",
      edHideTitleHelp: "Verberg de titel, ook als hierboven een titel is ingesteld. Al het andere op de titelregel blijft staan.",
      edShowIcon: "Tibber-pictogram tonen",
      edShowIconHelp: "Het Tibber-pictogram aan het begin van de titelregel.",
      edShowSubline: "Ondertitel tonen",
      edShowSublineHelp: "Wanneer de Pulse voor het laatst heeft verzonden, onder de titel.",
      edShowPill: "Status tonen",
      edShowPillHelp: "Het label met de algemene toestand: Alles OK, of wat er mis is.",
      edShowRefresh: "Vernieuwknop tonen",
      edShowRefreshHelp: "Bevraagt de bridge meteen, in plaats van op de volgende opvraging te wachten.",
      edTapAction: "Tikactie",
      edTapActionHelp: "Wat een tik op de kaart doet. Standaard: elk onderdeel opent zijn eigen entiteit. Elke andere actie maakt van de hele kaart één tikvlak; de vernieuwknop en de link van het Tibber-pictogram naar de bridge houden hun eigen actie. Meer informatie zonder eigen entiteit gebruikt de Status-sensor.",
      edOpenUi: "Tibber-pictogram opent de bridge",
      edOpenUiHelp: "Een klik op het Tibber-pictogram opent de eigen webpagina van de bridge in een nieuw tabblad.",
      edBlockShow: "Blokken",
      edBlockShowHelp: "Waaruit de kaart bestaat, van boven naar beneden.",
      edShowBridge: "De bridge",
      edShowBridgeHelp: "De bridge getekend zoals hij eruitziet, met zijn ledring in de kleur en het ritme die hij nu toont - zoals de Tibber-handleiding ze uitlegt.",
      edShowPulse: "De Pulse",
      edShowPulseHelp: "Elke Pulse IR getekend zoals hij eruitziet, met het batterijpictogram van Home Assistant op de behuizing en zijn led in het knipperpatroon dat hij nu toont - zoals de Tibber-handleiding ze uitlegt.",
      edBlockRoute: "Route",
      edBlockRouteHelp: "De vijf onderdelen van de route, van links naar rechts, elk met een eigen schakelaar. Een verbinding waarvan het pictogram uit staat, wordt nog steeds als lijn getekend.",
      edShowInternet: "Internet",
      edShowInternetHelp: "Het internetpictogram van Home Assistant aan het begin: groen zolang de bridge de Tibber-server bereikt.",
      edShowWifi: "Wifi",
      edShowWifiHelp: "De wifi van de bridge: de signaalbalkjes van Home Assistant tussen internet en bridge.",
      edRouteBridge: "Bridge",
      edRouteBridgeHelp: "De bridge met zijn ledring in de kleur en het ritme die hij nu toont. In Minimaal zijn pictogram, gekleurd naar die toestand.",
      edShowRadio: "Radioverbinding",
      edShowRadioHelp: "De 868 MHz-verbinding tussen bridge en Pulse: de signaalbalkjes van Home Assistant.",
      edRoutePulse: "Pulse",
      edRoutePulseHelp: "Elke Pulse IR met zijn led in het knipperpatroon dat hij nu toont en het batterijpictogram van Home Assistant. In Minimaal zijn pictogram en het batterijpictogram.",
      edBlockDevices: "Apparaten",
      edBlockDevicesHelp: "De twee apparaten, elk met een eigen schakelaar.",
      edShowCaptions: "Extra cijfers tonen",
      edShowCaptionsHelp: "De woorden en cijfers naast de pictogrammen: Internet, het signaal in dBm, het percentage van de batterij. In Minimaal het percentage van de batterij.",
      edShowTexts: "Wat de lampjes betekenen",
      edShowTextsHelp: "Onder de tekeningen wat het lampje van elk apparaat nu aangeeft, zoals de Tibber-handleiding het uitlegt: de kleur of het knipperpatroon, en wat je eraan kunt doen.",
      edShowStatus: "Statustegels",
      edShowStatusHelp: "Cloud, Bridge en Pulse naast elkaar, in de volgorde van de route, elk met zijn toestand en een detailregel. Het statuslabel op de titelregel blijft hoe dan ook staan.",
      edShowBattery: "Batterij",
      edShowBatteryHelp: "Het percentage van de batterij, de spanning en het verloop sinds de batterijen zijn vervangen.",
      edShowDetails: "Details",
      edShowDetailsHelp: "Een voettekst in twee groepen, de bridge en elke Pulse, benoemd zoals hun entiteiten: het signaal, de firmware en de laatste opstart, en voor de Pulse de temperatuur, wanneer batterij en temperatuur zijn gemeten, en de meteruitlezingen.",
      edElCardBg: "Kaartachtergrond",
      edElCardBgHelp: "Een eigen kleur en afbeelding achter de hele kaart.",
      edCardBgEnable: "Achtergrond tonen",
      edCardBgEnableHelp: "Tekent de kleur en de afbeelding hieronder. Uit laat de kaart de achtergrond die het thema hem geeft.",
      edCardBgColor: "Kleur",
      edCardBgColorHelp: "Achtergrondkleur van de kaart.",
      edCardBgImage: "Afbeelding",
      edCardBgImageHelp: "Upload er een, of plak een URL of een lokaal pad. JPEG, PNG, GIF en WebP. Houd hem klein: de kaart wacht er bij elke keer laden op.",
      edCardBgImagePlaceholder: "bijv. /local/my-image.jpg",
      edCardBgUpload: "Afbeelding uploaden",
      edCardBgClear: "Afbeelding verwijderen",
      edCardBgSize: "Gedrag van de afbeelding",
      edCardBgSizeHelp: "Hoe de afbeelding aansluit op de randen van de kaart.",
      bgSizeCover: "Vullen (cover)",
      bgSizeContain: "Passend (contain)",
      bgSizeAuto: "Werkelijke grootte",
      bgSizeRepeat: "Herhalen (tegels)",
      edCardBgOpacity: "Dekking",
      edCardBgOpacityHelp: "Hoeveel van de kleur en de afbeelding doorkomt, in procent.",
      edElStatus: "Statuskleuren",
      edElStatusHelp: "De vier kleuren waarin elke toestand wordt getekend: de pictogrammen en lijnen van de route, het label, de tegels en de batterij.",
      edColorOk: "Alles in orde",
      edColorOkHelp: "Online, verbonden, batterij in orde. Leeg neemt het groen van het thema.",
      edColorWarn: "Waarschuwing",
      edColorWarnHelp: "Een lage batterij, een zwak wifi- of radiosignaal en een lopende firmware-update. Leeg neemt het amber van het thema.",
      edColorBad: "Probleem",
      edColorBadHelp: "De bridge reageert niet of weigert de inloggegevens, de cloud is weg, de Pulse is stil of krijgt geen gegevens van de meter, en een kritieke batterij, wifi of radiosignaal. Leeg neemt het rood van het thema.",
      edColorUnknown: "Onbekend",
      edColorUnknownHelp: "Wat niet bekend kan zijn zolang de bridge niet bereikbaar is: het internet, de signalen, de lampjes. Leeg neemt het grijs van het thema.",
      edColorBrand: "Tibber-kleur",
      edColorBrandHelp: "Het Tibber-pictogram. Leeg houdt het eigen turquoise van Tibber.",
      edElTitle: "Kaarttitel",
      edElTitleHelp: "De titel van de kaart.",
      edIcon: "Pictogram",
      edIconHelp: "Een willekeurig MDI-pictogram in zijn plaats. Leeg tekent het Tibber-pictogram.",
      edElSubline: "Ondertitel",
      edElSublineHelp: "Wanneer de Pulse voor het laatst heeft verzonden.",
      edElPill: "Statuslabel",
      edElPillHelp: "Het label rechts op de titelregel: Alles OK, of het probleem.",
      edPillTexts: "Statusteksten",
      edPillTextsHelp: "De tekst van het statuslabel voor elke toestand - in Minimaal de tooltip van de regel. Je eigen tekst vervangt die in het veld; {value} staat voor de waarde (procent, dBm), {time} voor hoe lang.",
      edPillTextHelp: "Leeg houdt de tekst die in het veld staat. {value} vult de waarde in, {time} hoe lang; zonder die staat de tekst op zichzelf.",
      edElTile: "Tegellabels",
      edElTileHelp: "De kleine kop van elke statustegel - Bridge, Cloud, Pulse - en de detailregel onder de toestand.",
      edElTileValue: "Tegeltoestanden",
      edElTileValueHelp: "De toestand in elke tegel, zoals Home Assistant hem schrijft: Verbonden of Niet verbonden.",
      edElBatteryLabel: "Batterijlabel",
      edElBatteryLabelHelp: "Het woord Batterij boven de grafiek.",
      edElBatteryVolt: "Batterijspanning",
      edElBatteryVoltHelp: "De spanning naast het percentage, en USB-voeding zolang de Pulse daarop draait.",
      edElBatteryValue: "Batterijwaarde",
      edElBatteryValueHelp: "Het percentage, groot.",
      edElDetails: "Detailwaarden",
      edElDetailsHelp: "De waarden rechts in de details.",
      edElDetailsHead: "Detailkoppen",
      edElDetailsHeadHelp: "De apparaatnamen boven de details: Bridge, Pulse IR.",
      edElBatteryAxisY: "Y-as van de grafiek",
      edElBatteryAxisYHelp: "De percentages links van de batterijgrafiek.",
      edElBatteryAxisX: "X-as van de grafiek",
      edElBatteryAxisXHelp: "De begindatum en nu onder de batterijgrafiek.",
      edElGraph: "Batterijgrafiek",
      edElGraphHelp: "De lijn van de batterijgrafiek: de dikte en de kleur in elk bereik. Boven de waarschuwingsdrempel loopt hij in de eerste kleur, daaronder gaat hij via de tweede over in de derde onder de kritieke drempel.",
      edElDetailsLabel: "Detaillabels",
      edElDetailsLabelHelp: "De namen links in de details: Wifi-signaal, Firmware, Laatste opstart en de rest.",
      edElLightTitle: "Toestand van de lampjes",
      edElLightTitleHelp: "De kop onder elke tekening: wat het lampje nu aangeeft.",
      edElLightText: "Uitleg van de lampjes",
      edElLightTextHelp: "Onder die kop de kleur of het knipperpatroon en wat je kunt doen.",
      edElSymbol: "Tibber-pictogram",
      edElSymbolHelp: "Het pictogram aan het begin van de titelregel, de kleur en de grootte.",
      edElRefresh: "Vernieuwknop",
      edElRefreshHelp: "De knop aan het eind van de titelregel die de bridge meteen bevraagt: het pictogram, de kleur en de grootte.",
      edRefreshIconHelp: "Een willekeurig MDI-pictogram in zijn plaats.",
      edRefreshColorHelp: "Leeg houdt het grijs van het thema. Na een mislukte opvraging krijgt de knop de probleemkleur, wat hier ook is ingesteld.",
      edElCaption: "Extra cijfers",
      edElCaptionHelp: "De woorden en cijfers naast de pictogrammen van de route: Internet, de signalen in dBm, het percentage van de batterij bij de Pulse.",
      edElInternet: "Internet",
      edElInternetHelp: "Het pictogram aan het begin van de route: het internet, zoals de bridge de Tibber-server bereikt - verbonden, niet verbonden, of onbekend zolang de bridge niet bereikbaar is. Elke toestand met een eigen kleur en grootte.",
      edElWifiSym: "Wifi",
      edElWifiSymHelp: "Het pictogram van de wifi van de bridge in elke toestand: drie vaste stappen van 10 dB boven de drempel voor zwak, dan zwak en kritiek, die de wifi-drempels in de opties van de integratie volgen, dan geen verbinding en onbekend. Elke toestand met een eigen kleur en grootte.",
      edElRadioSym: "Radioverbinding",
      edElRadioSymHelp: "Het pictogram van de radioverbinding van een Pulse in elke toestand: drie vaste stappen van 10 dB boven de drempel voor zwak, dan zwak en kritiek, die de radiodrempels in de opties van de integratie volgen, dan geen verbinding en onbekend. Elke toestand met een eigen kleur en grootte.",
      edElBatterySym: "Batterij",
      edElBatterySymHelp: "Het batterijpictogram op de Pulse en in de minimale regel in elke toestand: vaste stappen van tien procent boven de drempel voor laag, dan laag en kritiek, die de batterijdrempels in de opties van de integratie volgen, dan USB-voeding en onbekend. Elke toestand met een eigen kleur en grootte.",
      edElBridgeSym: "Bridge",
      edElBridgeSymHelp: "De tekening van de bridge in Route en Apparaat, en zijn pictogram in de minimale regel voor elke toestand van zijn ring, elk met een eigen kleur en grootte.",
      edElPulseSym: "Pulse",
      edElPulseSymHelp: "De tekening van de Pulse in Route en Apparaat, en zijn pictogram in de minimale regel voor elke toestand van zijn lampje, elk met een eigen kleur en grootte.",
      edElLine: "Verbindingslijn",
      edElLineHelp: "De lijn tussen de onderdelen van de route in Route en Minimaal: de dikte, de dekking en de kleur in elke toestand van de verbinding. Een verbinding die kritiek, zonder verbinding of onbekend is, blijft gestreept.",
      edLineWidth: "Dikte",
      edLineWidthHelp: "De dikte van de lijn in pixels.",
      edLineOpacity: "Dekking",
      edLineOpacityHelp: "Hoe sterk de lijn zichtbaar is, in procent: lager laat hem achter de pictogrammen terugtreden.",
      edDrawingSize: "Grootte van de tekening",
      edDrawingSizeHelp: "De hoogte van de tekening, bijv. 140px; de breedte volgt. Leeg houdt de grootte waarin elke weergave hem tekent.",
      edStateConnected: "Verbonden",
      edStateNotConnected: "Niet verbonden",
      edStateNoConnection: "Geen verbinding",
      edStateUsb: "USB-voeding",
      edStateUnknown: "Onbekend",
      edStateHelp: {
        internet_ok: "Het pictogram zolang de bridge de Tibber-server bereikt.",
        internet_bad: "Het pictogram zolang de bridge de Tibber-server niet bereikt.",
        internet_unknown: "Het pictogram zolang de bridge zelf niet bereikbaar is.",
        wifi_off: "Het pictogram zolang de bridge geen wifi-verbinding heeft.",
        wifi_unknown: "Het pictogram zolang de bridge niet bereikbaar is, zodat zijn signaal niet bekend is.",
        radio_off: "Het pictogram zolang de Pulse geen verbinding met de bridge heeft.",
        radio_unknown: "Het pictogram zolang de bridge niet bereikbaar is, zodat het signaal van de Pulse niet bekend is.",
        battery_usb: "Het pictogram zolang de Pulse op USB-voeding draait.",
        battery_unknown: "Het pictogram zolang er geen batterijniveau bekend is.",
        bridge: "Het pictogram van de bridge in de minimale regel zolang zijn ring deze toestand toont.",
        pulse: "Het pictogram van de Pulse in de minimale regel zolang zijn lampje deze toestand toont.",
      },
      edLevelGood: "Goed",
      edLevelWeak: "Zwak",
      edLevelFine: "In orde",
      edLevelLow: "Laag",
      edLevelCritical: "Kritiek",
      edIconStepHelp: "Het pictogram voor dit bereik. De stappen boven de waarschuwingsdrempel liggen vast en zijn geen instelling.",
      edIconThresholdHelp: (name) => `Het pictogram voor dit bereik. Het volgt "${name}" in de opties van de integratie, waar het kan worden gewijzigd.`,
      edThresholdNames: {
        wifi: { warn: "Wifi zwak onder", bad: "Wifi kritiek onder" },
        radio: { warn: "Radiosignaal zwak onder", bad: "Radiosignaal kritiek onder" },
        battery: { warn: "Batterij laag onder", bad: "Batterij kritiek onder" },
      },
      edSymbolColor: "Pictogramkleur",
      edSymbolColorHelp: "Overschrijft de standaard van deze toestand uit de statuskleuren onder Indeling → Algemeen.",
      edSymbolSize: "Pictogramgrootte",
      edSymbolSizeHelp: "Bijv. 24px. Leeg houdt de grootte waarin elke weergave het tekent.",
      edStateTextColorHelp: "Tekstkleur in elke toestand. Leeg: die van het thema zolang alles in orde is, de statuskleuren onder Indeling → Algemeen bij een waarschuwing of een probleem. Een eigen kleur vervangt ze, zodat de tekst de toestand niet meer laat zien.",
      edColor: "Kleur",
      edColorHelp: "Tekstkleur. Leeg houdt die van het thema.",
      edPillColorHelp: "Eén vaste tekstkleur voor het label in elke toestand - alles in orde, waarschuwing en probleem gelijk. Hij overschrijft voor het label de statuskleuren onder Indeling → Algemeen, zodat de tekst de toestand niet meer laat zien; de achtergrond nog wel. Leeg houdt de statuskleuren.",
      edColorPlaceholder: "bijv. #ff5722 of var(--my-red)",
      edFont: "Lettertype",
      edFontHelp: "Tekengrootte, en of de tekst vet, cursief, in hoofdletters of onderstreept is.",
      edFontPlaceholder: "bijv. 1.2em of 20px",
      edBold: "Vet",
      edItalic: "Cursief",
      edUppercase: "Hoofdl.",
      edUnderline: "Onderstreept",
      edLetterSpacing: "Letterafstand",
      edLetterSpacingHelp: "Ruimte tussen de letters. Leeg laat de eigen afstand van het lettertype.",
      edLetterSpacingPlaceholder: "bijv. 0.05em of 1px",
      presetDefault: "Standaard",
      presetCustom: "Aangepast",
      presetPrimary: "Primair",
      presetAccent: "Accent",
      presetRed: "Rood",
      presetPink: "Roze",
      presetPurple: "Paars",
      presetDeepPurple: "Donkerpaars",
      presetIndigo: "Indigo",
      presetBlue: "Blauw",
      presetLightBlue: "Lichtblauw",
      presetCyan: "Cyaan",
      presetTeal: "Blauwgroen",
      presetGreen: "Groen",
      presetLightGreen: "Lichtgroen",
      presetLime: "Limoen",
      presetYellow: "Geel",
      presetAmber: "Amber",
      presetOrange: "Oranje",
      presetDeepOrange: "Donkeroranje",
      presetBrown: "Bruin",
      presetGrey: "Grijs",
      presetBlueGrey: "Blauwgrijs",
    },
  };

  function t(hass) {
    const lang = (hass && hass.language ? hass.language : "en").slice(0, 2).toLowerCase();
    return STRINGS[lang] || STRINGS.en;
  }

  // ---------------------------------------------------------------- config
  //
  // The settings every piece of text can be given, under one prefix.
  const look = (prefix, extra) => ({
    [`${prefix}_color`]: "",
    [`${prefix}_font_size`]: "",
    [`${prefix}_bold`]: false,
    [`${prefix}_italic`]: false,
    [`${prefix}_uppercase`]: false,
    [`${prefix}_underline`]: false,
    [`${prefix}_letter_spacing`]: "",
    ...(extra || {}),
  });

  // The Status sensor's states, in the order of its own list, as the pill
  // and the editor's status texts take them.
  const PILL_STATES = [
    "ok", "bridge_offline", "auth_failed", "cloud_offline", "pulse_disconnected", "no_meter_data", "battery_critical", "battery_low",
    "wifi_critical", "wifi_weak", "radio_critical", "radio_weak", "live_channel_down", "updating",
  ];

  // The card's own text for a state, with the figures put in - the pill's
  // default, and the hint in the editor's status texts.
  function pillDefault(str, state, vars = {}) {
    const time = vars.time;
    const value = vars.value;
    switch (state) {
      case "ok": return str.allFine;
      case "bridge_offline": return time ? str.bridgeOffline(time) : str.bridgeOfflineShort;
      case "auth_failed": return str.authFailed;
      case "cloud_offline": return str.cloudOff;
      case "pulse_disconnected": return time ? str.pulseSilent(time) : str.notConnected;
      case "no_meter_data": return str.pulseNoMeter;
      case "battery_critical": return str.batteryCritical(value);
      case "battery_low": return str.batteryLow(value);
      case "wifi_critical": return str.wifiCritical(value);
      case "wifi_weak": return str.wifiWeak(value);
      case "radio_critical": return str.radioCritical(value);
      case "radio_weak": return str.radioWeak(value);
      case "live_channel_down": return str.liveDown;
      case "updating": return str.updating;
      default: return "";
    }
  }

  // Every symbol the card draws, by state, in the order the editor lists
  // them, with its default. Weak or low and critical follow the
  // integration's thresholds; above the weak one the links go up in three
  // fixed steps of 10 dB, the battery above the low one in steps of ten per
  // cent. The bridge and the Pulse by the state of their light, as the
  // minimal line shows them. Stored, so every picker shows the symbol in use.
  const SYMBOL_DEFAULTS = {
    internet: { ok: "mdi:web", bad: "mdi:web-off", unknown: "mdi:web" },
    wifi: {
      ok3: "mdi:wifi-strength-4", ok2: "mdi:wifi-strength-3", ok1: "mdi:wifi-strength-2",
      warn: "mdi:wifi-strength-2-alert", bad: "mdi:wifi-strength-1-alert",
      off: "mdi:wifi-strength-off-outline", unknown: "mdi:wifi-strength-alert-outline",
    },
    radio: {
      ok3: "mdi:wifi-strength-4", ok2: "mdi:wifi-strength-3", ok1: "mdi:wifi-strength-2",
      warn: "mdi:wifi-strength-2-alert", bad: "mdi:wifi-strength-1-alert",
      off: "mdi:wifi-strength-off-outline", unknown: "mdi:wifi-strength-alert-outline",
    },
    battery: {
      ok90: "mdi:battery", ok80: "mdi:battery-80", ok70: "mdi:battery-70", ok60: "mdi:battery-60",
      ok50: "mdi:battery-50", ok40: "mdi:battery-40", ok30: "mdi:battery-30", ok20: "mdi:battery-20",
      ok10: "mdi:battery-10", warn: "mdi:battery-20", bad: "mdi:battery-alert-variant-outline",
      usb: "mdi:power-plug-outline", unknown: "mdi:battery-unknown",
    },
    bridge: {
      normal: "mdi:router-wireless", updating: "mdi:router-wireless", starting: "mdi:router-wireless",
      no_server: "mdi:router-wireless", no_wifi: "mdi:router-wireless", unknown: "mdi:router-wireless",
    },
    pulse: {
      normal: "mdi:access-point", pairing: "mdi:access-point", scanning: "mdi:access-point",
      no_meter: "mdi:access-point", no_bridge: "mdi:access-point", dark: "mdi:access-point",
      unknown: "mdi:access-point",
    },
  };
  // Each symbol's own colour and size: empty keeps the state's colour and
  // the format's size.
  // Whether the card draws the words and figures beside its symbols: the
  // route's internet, links and Pulse, the Device format's Pulse.
  function captionsDrawn(config) {
    if (config.show_captions === false || config.layout === "minimal") return false;
    if (config.layout === "device") return config.show_pulse !== false;
    // The radio link is drawn with its Pulse only, so it adds nothing here.
    return ["show_internet", "show_wifi", "show_pulse"].some((key) => config[key] !== false);
  }

  // Whether the card draws a connection line: a link, or two parts with a
  // bare line between them.
  function lineDrawn(config) {
    if (config.layout === "device") return false;
    // As _routeParts builds them: the Wi-Fi link, or the bare line in its
    // place between internet and bridge; and before a Pulse its radio
    // link, or a bare line when a symbol stands before it.
    const on = (key) => config[key] !== false;
    if (on("show_wifi")) return true;
    if (on("show_internet") && on("show_bridge")) return true;
    if (!on("show_pulse")) return false;
    return on("show_radio") || on("show_bridge") || on("show_internet");
  }

  // The connection line's states, top down, and their names in the editor.
  const LINE_STATES = ["ok", "warn", "bad", "off", "unknown"];
  const LINE_LABELS = { ok: "edLevelGood", warn: "edLevelWeak", bad: "edLevelCritical", off: "edStateNoConnection", unknown: "edStateUnknown" };

  const symbolDefaults = () => {
    const out = {};
    for (const [kind, states] of Object.entries(SYMBOL_DEFAULTS)) {
      for (const [state, icon] of Object.entries(states)) {
        out[`${kind}_icon_${state}`] = icon;
        out[`${kind}_icon_${state}_color`] = "";
        out[`${kind}_icon_${state}_size`] = "";
      }
    }
    return out;
  };

  const DEFAULTS = {
    // The config entry the card reads. Empty takes the first one, which on
    // a house with one bridge is the only one.
    entry: "",
    // route: the way the data takes. device: the two devices side by side.
    // minimal: one line of coloured symbols.
    layout: "route",
    title: "",           // empty = the entry's own name
    show_icon: true,
    show_title: true,
    show_subline: true,
    show_pill: true,
    icon: "mdi:lightning-bolt-outline", // the Tibber symbol, stored so the picker shows it (as in TomTom)
    icon_size: "",
    show_refresh: true,
    // The status pill's own texts, by state of the Status sensor; empty
    // keeps the card's. {value} and {time} stand for the figure and how long.
    ...Object.fromEntries(PILL_STATES.map((state) => [`pill_text_${state}`, ""])),
    // The refresh button's symbol, colour and size; empty keeps the
    // theme's grey and the usual 18px.
    refresh_icon: "mdi:refresh",
    refresh_icon_color: "",
    refresh_icon_size: "",
    open_bridge_ui: true,
    // The blocks of the Device format, top to bottom.
    show_internet: true,
    show_wifi: true,
    show_bridge: true,
    show_radio: true,
    show_pulse: true,
    show_texts: true,
    show_captions: true,
    show_status: false,
    show_battery: false,
    show_details: false,
    // Empty takes the theme's own green, amber and red, and Tibber's turquoise.
    color_ok: "",
    color_warn: "",
    color_bad: "",
    color_unknown: "",
    color_brand: "",
    // A background of the user's own behind the whole card. Off by default:
    // the card keeps the background its theme gives it until asked.
    card_background: false,
    card_background_color: "",
    card_background_image: "",
    card_background_size: "cover",
    card_background_opacity: 100,
    // The symbols, by state, and the two drawings' height.
    ...symbolDefaults(),
    bridge_drawing_size: "",
    // The connection line: thickness in px, opacity in per cent, and its
    // colour per state of the link - empty keeps the status colour.
    line_width: 2,
    line_opacity: 50,
    line_color_ok: "",
    line_color_warn: "",
    line_color_bad: "",
    line_color_off: "",
    line_color_unknown: "",
    pulse_drawing_size: "",
    ...look("title"),
    ...look("subline", { subline_italic: true }),
    ...look("pill", { pill_uppercase: true }),
    ...look("caption"),
    ...look("tile"),
    ...look("tile_value"),
    ...look("battery_label", { battery_label_uppercase: true }),
    ...look("battery_volt"),
    ...look("battery_value"),
    ...look("battery_axis_y"),
    ...look("battery_axis_x"),
    ...look("details_head", { details_head_uppercase: true }),
    ...look("details_label"),
    ...look("details"),
    // The battery graph's line: thickness in px, a colour per range -
    // empty keeps the status colour.
    graph_width: 2,
    graph_color_ok: "",
    graph_color_warn: "",
    graph_color_bad: "",
    ...look("light_title", { light_title_uppercase: true }),
    ...look("light_text", { light_text_italic: true }),
  };

  // The LED ring as the Tibber manual describes it (5.1 and 5.2), by
  // state: its colours, how it lights, and a glow for the white one, which
  // would otherwise vanish against the white housing. The colours are the
  // device's own, not the theme's.
  const LED = {
    normal: { colors: ["#21b6ff"], mode: "steady", key: "ledNormal" },
    updating: { colors: ["#ff8a1c"], mode: "blink", key: "ledUpdating" },
    starting: { colors: ["#ffffff"], glow: "#a9cdee", mode: "steady", key: "ledStarting" },
    no_server: { colors: ["#ff2f3a", "#ffd21f"], mode: "alternate", key: "ledNoServer" },
    no_wifi: { colors: ["#ff2f3a", "#b14dff"], mode: "alternate", key: "ledNoWifi" },
    unknown: { colors: [], mode: "off", key: "ledUnknown" },
  };
  // How long after a boot the ring is still white: the manual says only
  // that it lights white while the bridge starts; a poll that lands in
  // those seconds shows it.
  const STARTING_MS = 30000;

  // The Pulse Bridge as it looks from the front: a white disc, the LED ring
  // just inside its edge, and the bolt and the word embossed on the face -
  // light from the top left, so a highlight above and a shade below.
  // A drawing's height as set in the editor, as a style attribute; its
  // width follows the drawing's own proportions.
  function drawingStyle(size) {
    return size ? ` style="${escapeHtml(`height: ${size}; width: auto`)}"` : "";
  }

  let bridgeIds = 0;
  let graphIds = 0;
  function bridgeSvg(state, size) {
    const led = LED[state] || LED.unknown;
    bridgeIds += 1;
    const id = `tbb${bridgeIds}`;
    const ring = (color, glow, cls) =>
      `<g class="led ${cls}">` +
      `<circle cx="100" cy="100" r="86" fill="none" stroke="${glow || color}" stroke-width="13" opacity="0.6" filter="url(#${id}g)"/>` +
      `<circle cx="100" cy="100" r="86" fill="none" stroke="${color}" stroke-width="3.6"/>` +
      `<circle cx="100" cy="100" r="86" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.6"/>` +
      `</g>`;
    let leds;
    if (led.mode === "off") {
      leds = `<circle cx="100" cy="100" r="86" fill="none" stroke="#a9afb6" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round"/>`;
    } else if (led.mode === "alternate") {
      leds = ring(led.colors[0], null, "alt-a") + ring(led.colors[1], null, "alt-b");
    } else {
      leds = ring(led.colors[0], led.glow, led.mode);
    }
    const mark = (attrs) =>
      `<g ${attrs}>` +
      `<path d="M60 79 L41 104 L53 104 L45 122 L66 96 L54 96 Z" fill="none" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<text x="73" y="111" font-size="30" font-weight="600" letter-spacing="0.4"` +
      ` font-family="Nunito, 'Varela Round', 'Arial Rounded MT Bold', 'Helvetica Rounded', system-ui, sans-serif">tibber</text>` +
      `</g>`;
    return (
      `<svg class="bridge-svg"${drawingStyle(size)} viewBox="0 0 200 206" role="img" aria-hidden="true">` +
      `<defs>` +
      `<radialGradient id="${id}b" cx="45%" cy="35%" r="70%">` +
      `<stop offset="0" stop-color="#ffffff"/><stop offset="0.7" stop-color="#e4e7ea"/><stop offset="1" stop-color="#c7ccd1"/>` +
      `</radialGradient>` +
      `<radialGradient id="${id}f" cx="45%" cy="35%" r="75%">` +
      `<stop offset="0" stop-color="#fdfdfd"/><stop offset="1" stop-color="#e7e9ec"/>` +
      `</radialGradient>` +
      `<filter id="${id}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>` +
      `<filter id="${id}s" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>` +
      `</defs>` +
      `<ellipse cx="100" cy="196" rx="72" ry="6" fill="#000000" opacity="0.28" filter="url(#${id}s)"/>` +
      `<circle cx="100" cy="100" r="96" fill="url(#${id}b)" stroke="#b3b9c0" stroke-width="1"/>` +
      `<circle cx="100" cy="100" r="81" fill="url(#${id}f)"/>` +
      `<circle cx="100" cy="100" r="81" fill="none" stroke="#d3d7dc" stroke-width="1"/>` +
      mark(`transform="translate(-0.8 -0.8)" fill="#ffffff" stroke="#ffffff" opacity="0.95"`) +
      mark(`transform="translate(0.8 0.8)" fill="#b4bac1" stroke="#b4bac1" opacity="0.8"`) +
      mark(`fill="#eceef1" stroke="#eceef1"`) +
      leds +
      `</svg>`
    );
  }

  // The Pulse IR's one LED, white, told apart only by how it blinks - the
  // manual's 4.1 and 4.2. "normal" blinks each time the Pulse sends data,
  // so its rhythm is worked out from how much it sent (see _sceneHtml).
  const PULSE = {
    normal: { pattern: "send", key: "pulseNormal" },
    pairing: { pattern: "steady", key: "pulsePairing" },
    scanning: { pattern: "scan", key: "pulseScanning" },
    no_meter: { pattern: "four", key: "pulseNoMeter" },
    no_bridge: { pattern: "three", key: "pulseNoBridge" },
    dark: { pattern: "off", key: "pulseDark" },
    unknown: { pattern: "unknown", key: "pulseUnknown" },
  };
  // The metrics report a Pulse sends, and with it how many messages went
  // out since the last one. Measured on a Pulse IR: five minutes between
  // two reports at the shortest (94 messages in 301 s), often a multiple of
  // that, so the count is read as one five-minute stretch.
  const PULSE_REPORT_S = 300;

  // The Pulse IR from the front: a black upright pill, the round reading
  // disc at its top with the bolt and the word embossed, set in a groove,
  // and the LED at the bottom of that groove.
  let pulseIds = 0;
  function pulseSvg(state, period, size) {
    const led = PULSE[state] || PULSE.unknown;
    pulseIds += 1;
    const id = `tbp${pulseIds}`;
    const lit = led.pattern !== "off" && led.pattern !== "unknown";
    const mark = (attrs) =>
      `<g ${attrs}>` +
      // On the disc's centre: the bolt and the word span 22 to 65.3 across
      // and 34 to 49 down as drawn, so they move by (6.35, 2.5); the word's
      // width is fixed, so a fallback font keeps it centred too.
      `<g transform="translate(6.35 2.5)">` +
      `<path d="M28.5 34 L22 42.5 L26.2 42.5 L23.4 49 L30.6 40 L26.5 40 Z" fill="none" stroke-width="1.1" stroke-linejoin="round"/>` +
      `<text x="32.6" y="46.2" font-size="11.2" font-weight="500" letter-spacing="0.15" textLength="32.7" lengthAdjust="spacingAndGlyphs"` +
      ` font-family="Nunito, 'Varela Round', 'Arial Rounded MT Bold', 'Helvetica Rounded', system-ui, sans-serif">tibber</text>` +
      `</g>` +
      `</g>`;
    const style = led.pattern === "send" && isNumber(period) ? ` style="animation-duration: ${period.toFixed(2)}s"` : "";
    return (
      `<svg class="pulse-svg"${drawingStyle(size)} viewBox="0 0 100 252" role="img" aria-hidden="true">` +
      `<defs>` +
      `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="#3a3b41"/><stop offset="0.55" stop-color="#2c2d32"/><stop offset="1" stop-color="#202125"/>` +
      `</linearGradient>` +
      `<radialGradient id="${id}d" cx="40%" cy="35%" r="70%">` +
      `<stop offset="0" stop-color="#36373d"/><stop offset="1" stop-color="#28292e"/>` +
      `</radialGradient>` +
      `<filter id="${id}g" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2"/></filter>` +
      `<filter id="${id}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>` +
      `</defs>` +
      `<rect x="15" y="12" width="80" height="236" rx="40" fill="#000000" opacity="0.32" filter="url(#${id}s)"/>` +
      `<rect x="10" y="4" width="80" height="236" rx="40" fill="url(#${id}b)"/>` +
      `<rect x="10.5" y="4.5" width="79" height="235" rx="39.5" fill="none" stroke="#5d5f66" stroke-width="1" opacity="0.85"/>` +
      `<circle cx="50" cy="44" r="35.5" fill="#121315"/><circle cx="50" cy="44" r="35.5" fill="none" stroke="#55575e" stroke-width="0.6" opacity="0.6"/>` +
      `<circle cx="50" cy="44" r="33.5" fill="url(#${id}d)"/>` +
      mark(`transform="translate(-0.45 -0.45)" fill="#64666e" stroke="#64666e" opacity="0.95"`) +
      mark(`transform="translate(0.45 0.45)" fill="#0e0f11" stroke="#0e0f11" opacity="0.95"`) +
      mark(`fill="#2f3036" stroke="#2f3036"`) +
      (lit
        ? `<g class="pled ${led.pattern}"${style}>` +
          `<circle cx="50" cy="78.6" r="5" fill="#ffffff" opacity="0.55" filter="url(#${id}g)"/>` +
          `<circle cx="50" cy="78.6" r="1.5" fill="#ffffff"/>` +
          `</g>`
        : `<circle cx="50" cy="78.6" r="1.4" fill="#4a4b51"${led.pattern === "unknown" ? ` stroke="#7c7f86" stroke-width="0.5" stroke-dasharray="0.8 0.8"` : ""}/>`) +
      `</svg>`
    );
  }

  const LAYOUTS = ["route", "device", "minimal"];

  // The defaults of one format: the minimal line carries no title unless
  // asked for one.
  function defaultsFor(layout) {
    return layout === "minimal" ? { ...DEFAULTS, layout, show_title: false } : { ...DEFAULTS, layout: layout || DEFAULTS.layout };
  }

  function defaultConfig(config) {
    const own = config || {};
    // A format the card no longer has - the Tile of the first drafts - is
    // drawn as the Route.
    const layout = LAYOUTS.includes(own.layout) ? own.layout : DEFAULTS.layout;
    return { ...defaultsFor(layout), ...own, layout };
  }

  function sameValue(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) || Array.isArray(b)) {
      if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
      return a.every((item, i) => sameValue(item, b[i]));
    }
    return false;
  }

  // The first element of that name below root, looking into shadow roots
  // along the way - home-assistant keeps its whole page behind them.
  function findBelow(root, localName) {
    if (!root) return null;
    const children = [...(root.shadowRoot ? root.shadowRoot.children : []), ...(root.children || [])];
    for (const child of children) {
      if (child.localName === localName) return child;
      const hit = findBelow(child, localName);
      if (hit) return hit;
    }
    return null;
  }

  // Everything that differs from what defaultConfig would have produced
  // anyway. Writing all of it back would put a hundred lines of YAML behind a
  // card nobody has customised, burying the one or two that say something -
  // and would pin options nobody chose to today's defaults forever.
  // Keys a card no longer keeps: the battery thresholds moved into the
  // integration, where the Status sensor reads them too.
  const RETIRED = ["battery_warn", "battery_critical", "wifi_icon_ok", "radio_icon_ok", "battery_icon_ok"];
  // What the integration starts with, for a card that cannot read its
  // number entities.
  const BATTERY_WARN_DEFAULT = 40;
  const BATTERY_CRITICAL_DEFAULT = 20;

  function pruneDefaults(config) {
    const out = {};
    const base = defaultsFor(config.layout);
    for (const [key, value] of Object.entries(config)) {
      if (key === "type") { out[key] = value; continue; }
      if (RETIRED.includes(key)) continue;
      if (key === "tap_action" && !(value && value.action && value.action !== "default")) continue;
      // The format against the card's own default; everything else against
      // the defaults of that format.
      if (sameValue(value, key === "layout" ? DEFAULTS.layout : base[key])) continue;
      out[key] = value;
    }
    return out;
  }

  // ------------------------------------------------------------- formatting
  function localeOf(hass) {
    return (hass && hass.locale && hass.locale.language) || (hass && hass.language) || "en";
  }

  // The profile's number format, as a language that writes numbers that
  // way - the language itself unless the profile names a format.
  function numberStyle(hass) {
    return (hass && hass.locale && hass.locale.number_format) || "language";
  }
  function numberLocale(hass) {
    switch (numberStyle(hass)) {
      case "comma_decimal": return "en-US";
      case "decimal_comma": return "de";
      case "space_comma": return "fr";
      case "quote_decimal": return "de-CH";
      case "none": return "en-US";
      case "system": return (typeof navigator !== "undefined" && navigator.language) || localeOf(hass);
      default: return localeOf(hass);
    }
  }

  const FORMATS = new Map();
  function numberFormat(hass, options) {
    const style = numberStyle(hass);
    const locale = numberLocale(hass);
    const settings = style === "none" ? { ...options, useGrouping: false } : options;
    const key = locale + style + JSON.stringify(settings);
    let format = FORMATS.get(key);
    if (!format) {
      try {
        format = new Intl.NumberFormat(locale, settings);
      } catch (err) {
        format = new Intl.NumberFormat("en", settings);
      }
      FORMATS.set(key, format);
    }
    return format;
  }

  const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

  // What makes an element open an entity's more-info dialog - on a click,
  // on Enter or Space - or nothing when there is no entity to open.
  // A tap action as Home Assistant's own cards run it. True when it was
  // one this card runs - "default" is not: then every part opens its own
  // entity. More info and toggle without an entity take the fallback.
  function runAction(node, hass, action, fallbackEntity) {
    if (!action || !action.action || action.action === "default") return false;
    if (action.action === "none") return true;
    // "Ask before": as Home Assistant's cards do, unless this user is among
    // those it is not to ask.
    const ask = action.confirmation;
    if (ask) {
      const exempt = ((ask !== true && ask.exemptions) || []).some((e) => e && hass.user && e.user === hass.user.id);
      const text = (ask !== true && ask.text) || hass.localize("ui.panel.lovelace.cards.actions.action_confirmation", { action: action.action }) || "?";
      if (!exempt && !window.confirm(text)) return true;
    }
    switch (action.action) {
      case "more-info": {
        const entityId = action.entity || fallbackEntity;
        if (!entityId) return true;
        node.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
        return true;
      }
      case "toggle": {
        // Only what the action itself names: the card's own entities are
        // sensors, and there is nothing in them to switch.
        if (action.entity) hass.callService("homeassistant", "toggle", { entity_id: action.entity });
        return true;
      }
      case "navigate": {
        if (!action.navigation_path) return true;
        // Change the address, then tell the frontend it changed - the two
        // steps Home Assistant's own navigate() takes.
        const replace = action.navigation_replace === true;
        if (replace) window.history.replaceState(null, "", action.navigation_path);
        else window.history.pushState(null, "", action.navigation_path);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace } }));
        return true;
      }
      case "url": {
        if (action.url_path) window.open(action.url_path, "_blank", "noopener");
        return true;
      }
      case "perform-action":
      case "call-service": {
        // "service" before the 2024 rename, "perform_action" after.
        const name = action.perform_action || action.service;
        if (!name || !name.includes(".")) return true;
        const [domain, service] = name.split(".", 2);
        hass.callService(domain, service, action.data || action.service_data || {}, action.target);
        return true;
      }
      default:
        return false;
    }
  }

  function moreInfo(entity) {
    return entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "";
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value).replace(
      /[&<>"']/g,
      (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );
  }

  function volts(hass, value, digits = 2) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)} V`;
  }

  function percentText(hass, value) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { maximumFractionDigits: 0 }).format(value)} %`;
  }

  // The unit is the sensor's own, which Home Assistant may have turned into
  // Fahrenheit for the house.
  function degrees(hass, value, unit) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { maximumFractionDigits: 0 }).format(value)} ${unit || "°C"}`;
  }

  // ------------------------------------------------------- from the states
  //
  // Every figure the card shows is read from the integration's entities:
  // a state set by hand in the developer tools, or one Home Assistant
  // restored, shows up on the card exactly as on the entity. The
  // subscription supplies the frame - the bridge's address, each Pulse's
  // ids and model, and which entity holds which figure. Only an entity that
  // is missing altogether (disabled, or deleted) falls back on the figure
  // the subscription carries; one that is unavailable reads as unknown.
  const NO_STATE = new Set(["unavailable", "unknown"]);
  const stateNumber = (st) => {
    if (NO_STATE.has(st.state)) return null;
    const value = Number(st.state);
    return st.state !== "" && Number.isFinite(value) ? value : null;
  };
  // A voltage in volts: the entity's unit can be changed in its settings,
  // and the card writes "V" and compares against 2.5.
  const VOLT_FACTORS = { V: 1, mV: 1e-3, "µV": 1e-6, "μV": 1e-6, kV: 1e3, MV: 1e6 };
  const stateVolts = (st) => {
    const value = stateNumber(st);
    const factor = VOLT_FACTORS[st.attributes ? st.attributes.unit_of_measurement : undefined];
    return value === null ? null : value * (factor === undefined ? 1 : factor);
  };
  const stateOn = (st) => (NO_STATE.has(st.state) ? null : st.state === "on");
  const stateText = (st) => (NO_STATE.has(st.state) ? null : st.state);
  const attribute = (st, key) => {
    const value = st.attributes ? st.attributes[key] : undefined;
    return value === undefined ? null : value;
  };

  // The entity ids a snapshot names, for telling which state changes matter.
  function watchedEntities(raw) {
    if (!raw) return [];
    const ids = Object.values((raw.bridge && raw.bridge.sensors) || {});
    for (const node of raw.nodes || []) ids.push(...Object.values(node.sensors || {}));
    return ids.filter(Boolean);
  }

  function fromStates(hass, raw) {
    if (!raw) return raw;
    const states = (hass && hass.states) || {};
    // Each figure: read from its entity when there is one, else the
    // subscription's own.
    const fill = (target, sensors, key, fields) => {
      const st = sensors && sensors[key] ? states[sensors[key]] : undefined;
      if (!st) return null;
      for (const [field, read] of Object.entries(fields)) target[field] = read(st);
      return st;
    };
    const bridge = { ...(raw.bridge || {}) };
    const bs = bridge.sensors || {};
    const data = { ...raw, bridge };
    const online = fill(bridge, bs, "online", { online: (st) => stateOn(st) === true });
    if (online) {
      data.ok = bridge.online;
      // How long the bridge has been silent counts from when it went off.
      if (!data.ok) data.updated = online.last_changed;
    }
    fill(bridge, bs, "cloud", {
      cloud: (st) => stateOn(st) === true,
      pairing_status: (st) => attribute(st, "pairing_status"),
    });
    fill(bridge, bs, "firmware", {
      update_running: (st) => stateOn(st) === true,
      firmware_known: (st) => stateOn(st) !== null,
      firmware_esp: (st) => attribute(st, "esp"),
      firmware_efr: (st) => attribute(st, "efr"),
    });
    fill(bridge, bs, "wifi_signal", {
      wifi_rssi: stateNumber,
      wifi_connected: (st) => attribute(st, "connected"),
      ssid: (st) => attribute(st, "ssid"),
      ip: (st) => attribute(st, "ip"),
    });
    fill(bridge, bs, "last_boot", { boot: stateText });
    // The status pill as the integration sees it, and the thresholds the
    // battery colours go by - both the integration's, shared with every card.
    const status = bs.status ? states[bs.status] : undefined;
    data.status = status && !NO_STATE.has(status.state)
      ? {
          state: status.state,
          level: attribute(status, "level"),
          pulse: attribute(status, "pulse"),
          battery: attribute(status, "battery"),
          signal: attribute(status, "signal"),
          levels: attribute(status, "levels") || {},
        }
      : null;
    // The bridge answers and refuses the credentials: nothing else of it
    // is known then, and the card draws it as it does one that is silent.
    if (data.status && data.status.state === "auth_failed") data.ok = false;
    // The Wi-Fi thresholds are the bridge's entities, the battery and radio
    // ones each Pulse's - one value for the entry, so the first Pulse's will do.
    const ns0 = (((raw.nodes || [])[0] || {}).sensors) || {};
    for (const key of ["wifi_weak", "wifi_critical"]) fill(data, bs, key, { [key]: stateNumber });
    for (const key of ["battery_warn", "battery_critical", "radio_weak", "radio_critical"]) {
      fill(data, ns0, key, { [key]: stateNumber });
    }

    data.nodes = (raw.nodes || []).map((source) => {
      const node = { ...source };
      const ns = node.sensors || {};
      const connected = fill(node, ns, "connected", {
        connected: stateOn,
        seconds_since_last_packet: (st) => attribute(st, "seconds_since_last_packet"),
        valid_readings: (st) => attribute(st, "valid_meter_readings"),
        invalid_readings: (st) => attribute(st, "invalid_meter_readings"),
        paired: (st) => attribute(st, "paired"),
        meter_mode: (st) => attribute(st, "meter_mode"),
        meter_messages_sent: (st) => attribute(st, "meter_messages_sent"),
      });
      // The seconds since the last packet were true when the entity last
      // wrote them, which is when it changed.
      if (connected) node.packet_counted_at = connected.last_updated;
      fill(node, ns, "firmware", {
        firmware_update: stateOn,
        version: (st) => attribute(st, "version"),
        firmware_status: (st) => attribute(st, "status"),
      });
      // Without that entity, the bridge's own word, read the same way:
      // "inactive_node" (the bridge lost touch with the Pulse for a while)
      // is no update either - NODE_OTA_IDLE in const.py.
      if (node.firmware_update === undefined && node.firmware_status) {
        node.firmware_update = !["up2date", "inactive_node"].includes(node.firmware_status);
      }
      fill(node, ns, "signal", {
        rssi: stateNumber,
        average_rssi: (st) => attribute(st, "average_rssi"),
        lqi: (st) => attribute(st, "link_quality"),
        average_lqi: (st) => attribute(st, "average_link_quality"),
        pdr: (st) => attribute(st, "packet_delivery_ratio"),
        rssi_at_pulse: (st) => attribute(st, "rssi_at_pulse"),
      });
      fill(node, ns, "battery", { battery: stateNumber });
      fill(node, ns, "battery_voltage", {
        battery_voltage: stateVolts,
        reported_at: (st) => attribute(st, "reported_at"),
      });
      fill(node, ns, "usb_power", { usb_power: stateOn });
      fill(node, ns, "temperature", {
        temperature: stateNumber,
        temperature_unit: (st) => attribute(st, "unit_of_measurement"),
      });
      fill(node, ns, "last_boot", { boot: stateText });
      fill(node, ns, "battery_changed", { battery_changed: stateText });
      return node;
    });
    return data;
  }

  // Signal strengths come as negative dBm; the minus is a real minus sign.
  function dbm(hass, value) {
    if (!isNumber(value)) return "–";
    return `${numberFormat(hass, { maximumFractionDigits: 0 }).format(Math.round(value))} dBm`;
  }

  // A stretch of seconds in the largest unit that keeps a whole number
  // worth reading: 42 s, 3 min, 5 h, 2 days.
  function spanText(str, seconds) {
    const s = Math.max(0, Math.round(seconds));
    if (s < 60) return str.secs(s);
    if (s < 3600) return str.mins(Math.floor(s / 60));
    if (s < 86400) return str.hours(Math.floor(s / 3600));
    return str.days(Math.floor(s / 86400));
  }

  // Seconds since an ISO moment, or null when there is none.
  function sinceIso(iso) {
    if (!iso) return null;
    const stamp = new Date(iso).getTime();
    if (!isNumber(stamp)) return null;
    return Math.max(0, (Date.now() - stamp) / 1000);
  }

  // The settings an element was given in the editor, as an inline style.
  function elementStyle(config, prefix) {
    const parts = [];
    const color = config[`${prefix}_color`];
    const size = config[`${prefix}_font_size`];
    const spacing = config[`${prefix}_letter_spacing`];
    if (color) parts.push(`color: ${color}`);
    if (size) parts.push(`font-size: ${size}`);
    if (config[`${prefix}_bold`]) parts.push("font-weight: 700");
    if (config[`${prefix}_italic`]) parts.push("font-style: italic");
    if (config[`${prefix}_uppercase`]) parts.push("text-transform: uppercase");
    if (config[`${prefix}_underline`]) parts.push("text-decoration: underline");
    if (spacing) parts.push(`letter-spacing: ${spacing}`);
    return escapeHtml(parts.join("; "));
  }

  // The refresh button's own colour and size, as a style attribute; its
  // colour goes through a variable so a failed poll can still turn it red.
  function refreshStyle(config) {
    const parts = [];
    if (config.refresh_icon_size) parts.push(`--mdc-icon-size: ${config.refresh_icon_size}`);
    if (config.refresh_icon_color) parts.push(`--tb-refresh-c: ${config.refresh_icon_color}`);
    return parts.length ? ` style="${escapeHtml(parts.join("; "))}"` : "";
  }

  // A symbol's size and colour as set in the editor, as an inline style;
  // empty keeps the format's size and the state's colour.
  function symbolStyle(config, prefix) {
    const parts = [];
    const size = config[`${prefix}_size`];
    const color = config[`${prefix}_color`];
    if (size) parts.push(`--mdc-icon-size: ${size}`);
    if (color) parts.push(`color: ${color}`);
    return escapeHtml(parts.join("; "));
  }

  // The level each state of the bridge's ring and the Pulse's light is
  // drawn in.
  const LED_LEVEL = { normal: "ok", starting: "warn", updating: "warn", no_server: "bad", no_wifi: "bad", unknown: "unknown" };
  const PULSE_LEVEL = { normal: "ok", pairing: "warn", scanning: "warn", no_meter: "bad", no_bridge: "bad", dark: "bad", unknown: "unknown" };

  // The level a symbol state is drawn in, which picks its colour: a step
  // above the warning threshold is fine, no connection a problem, and the
  // battery on USB power or without a figure counts as fine.
  function symbolLevel(kind, state) {
    if (kind === "bridge") return LED_LEVEL[state] || "unknown";
    if (kind === "pulse") return PULSE_LEVEL[state] || "unknown";
    if (state === "warn" || state === "bad" || state === "unknown") {
      return kind === "battery" && state === "unknown" ? "ok" : state;
    }
    if (state === "off") return "bad";
    return "ok";
  }

  // The day the battery's course starts: the "Battery changed" date at
  // midnight, or without one BATTERY_HISTORY_DAYS back.
  function batteryStart(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
    if (match) {
      const day = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (day.getTime() <= Date.now()) return day;
    }
    // From a midnight, like a date: "now less thirty days" is another
    // moment at every call, and the history was asked for anew at every
    // drawing - whose answer drew the card again.
    const start = new Date(Date.now() - BATTERY_HISTORY_DAYS * 86400000);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  // A link without a connection, and one whose signal is not known.
  const SIGNAL_OFF = { state: "off", level: "bad" };
  const SIGNAL_UNKNOWN = { state: "unknown", level: "unknown" };

  // The integration's defaults, for a card that cannot read its entities.
  const SIGNAL_LIMITS = {
    wifi: { weak: -70, critical: -80 },
    radio: { weak: -85, critical: -90 },
  };

  // A link's state by the integration's two thresholds: weak and
  // critical, above the weak one its fixed step, unknown without a figure.
  // The Status sensor keeps a link at weak or critical until its figure is
  // a few dB above the threshold again, so that a signal at the threshold
  // does not change with every poll; `held` is that word, and the symbol
  // goes by it.
  const LEVEL_RANK = { ok: 0, warn: 1, bad: 2 };
  function signalState(rssi, limits, held) {
    if (!isNumber(rssi)) return SIGNAL_UNKNOWN;
    let level = rssi < limits.critical ? "bad" : rssi < limits.weak ? "warn" : "ok";
    if (LEVEL_RANK[held] > LEVEL_RANK[level]) level = held;
    return { state: level === "ok" ? `ok${signalStep(rssi, limits.weak)}` : level, level };
  }

  // The fixed steps above the warning threshold: a link's 10 dB step (1 to
  // 3) above its weak threshold, the battery's ten per cent (10 to 90).
  function signalStep(rssi, weak) {
    const above = rssi - weak;
    return above >= 20 ? 3 : above >= 10 ? 2 : 1;
  }
  function batteryStep(percent) {
    return Math.min(90, Math.max(10, Math.floor(percent / 10) * 10));
  }

  // ------------------------------------------------------------------- card
  class TibberBridgeCard extends HTMLElement {
    setConfig(config) {
      // As it was given, for the live update: a new version of this file
      // fills in its own defaults.
      this._given = config;
      this._config = defaultConfig(config);
      if (this._subscribedTo !== undefined && this._subscribedTo !== (this._config.entry || "")) {
        this._unsubscribe();
        this._raw = null;
        this._data = null;
      }
      this._subscribe();
      this._render();
    }

    set hass(hass) {
      const first = !this._hass;
      const language = localeOf(hass) + "|" + (hass && hass.language) + "|" + numberStyle(hass);
      const changed = language !== this._language;
      this._language = language;
      this._hass = hass;
      this._subscribe();
      // Home Assistant hands over a new state object on every change of any
      // entity. The card redraws when one of its own entities changed, on
      // the first one and on a change of language.
      if (this._statesChanged(hass)) {
        this._data = fromStates(hass, this._raw);
        this._render();
      } else if (first || changed) {
        this._render();
      }
    }

    // Whether any entity the card reads from has a new state object since
    // the last look. Remembers what it saw.
    _statesChanged(hass) {
      const ids = watchedEntities(this._raw);
      const seen = this._seenStates || (this._seenStates = new Map());
      let changed = false;
      for (const id of ids) {
        const st = hass && hass.states ? hass.states[id] : undefined;
        if (seen.get(id) !== st) {
          seen.set(id, st);
          changed = true;
        }
      }
      return changed;
    }

    getCardSize() {
      const config = this._config || DEFAULTS;
      if (config.layout === "minimal") return 1;
      let rows = config.layout === "device" ? 5 : 3;
      if (config.show_texts) rows += 2;
      if (config.show_status) rows += 2;
      if (config.show_battery) rows += 2;
      if (config.show_details) rows += 2;
      return rows;
    }

    // What sizes the card can be given in a sections view. Answering at all
    // is what tells the layout editor that the card can be resized.
    getGridOptions() {
      const config = this._config || DEFAULTS;
      // Narrow enough for three or four cards side by side; how much of
      // the content still fits is the dashboard's to decide.
      if (config.layout === "minimal") return { columns: 12, rows: 1, min_columns: 3, min_rows: 1 };
      return { columns: 12, rows: "auto", min_columns: 3, min_rows: 2 };
    }

    static getConfigElement() {
      return document.createElement(EDITOR_TAG);
    }

    // Deliberately bare: defaultConfig fills the rest in on load, and an
    // empty entry takes the first bridge.
    static getStubConfig() {
      return {};
    }

    connectedCallback() {
      this._subscribe();
      // "last packet 3 s ago" and "not answering for 4 min" go stale by
      // themselves between two polls.
      if (!this._clock) this._clock = setInterval(() => this._render(), 15000);
      this._render();
    }

    disconnectedCallback() {
      this._unsubscribe();
      if (this._clock) clearInterval(this._clock);
      this._clock = null;
      if (this._retry) clearTimeout(this._retry);
      this._retry = null;
    }

    // ------------------------------------------------------------ the data
    //
    // The bridge arrives over a subscription: once now, and again after
    // every poll of the integration. Home Assistant's connection renews the
    // subscription by itself after a reconnect.
    _subscribe() {
      if (this._unsub || this._subscribing || !this._hass || !this._config || !this.isConnected) {
        return;
      }
      const entry = this._config.entry || "";
      this._subscribedTo = entry;
      this._subscribing = true;
      const message = { type: `${DOMAIN}/subscribe` };
      if (entry) message.entry_id = entry;
      this._hass.connection
        .subscribeMessage((data) => {
          this._raw = data;
          this._statesChanged(this._hass);
          this._data = fromStates(this._hass, data);
          this._error = null;
          this._render();
        }, message)
        .then((unsub) => {
          this._subscribing = false;
          if (!this.isConnected || this._subscribedTo !== (this._config.entry || "")) {
            unsub();
            this._subscribe();
            return;
          }
          this._unsub = unsub;
        })
        .catch((err) => {
          this._subscribing = false;
          // Home Assistant still starting, or the entry not loaded: say so,
          // and look again in a little while.
          this._error =
            err && err.code === "not_found" ? "none"
            : err && err.code === "entry_gone" ? "gone"
            : (err && err.message) || String(err);
          this._render();
          if (!this._retry) {
            this._retry = setTimeout(() => {
              this._retry = null;
              this._subscribe();
            }, 15000);
          }
        });
    }

    _unsubscribe() {
      if (this._unsub) this._unsub();
      this._unsub = null;
    }

    _message(type, extra) {
      const message = { type: `${DOMAIN}/${type}`, ...extra };
      if (this._data && this._data.entry_id) message.entry_id = this._data.entry_id;
      return message;
    }

    async _refresh() {
      if (this._refreshing || !this._hass) return;
      this._refreshing = true;
      this._refreshFailed = null;
      this._render();
      try {
        await this._hass.callWS(this._message("refresh"));
      } catch (err) {
        this._refreshFailed = (err && err.message) || String(err);
      }
      this._refreshing = false;
      this._render();
    }

    // The battery's course since it was last changed: the hourly - over a
    // longer span the daily - means Home Assistant keeps for the sensor.
    // Asked for again after half an hour or when the start moves; until the
    // answer is in, the card draws what it had, or only the present figure.
    _batteryHistory(node) {
      const entity = node.sensors && node.sensors.battery;
      if (!entity || !this._hass) return null;
      const start = batteryStart(node.battery_changed);
      const key = `${entity}|${start.getTime()}`;
      const cache = (this._batHistory = this._batHistory || {});
      const hit = cache[entity];
      const fresh = hit && hit.key === key && Date.now() - hit.at < HISTORY_REFRESH_MS;
      if (!fresh && !(hit && hit.loading === key)) this._loadBatteryHistory(entity, key, start);
      return hit && hit.key === key ? hit : null;
    }

    async _loadBatteryHistory(entity, key, start) {
      const cache = this._batHistory;
      cache[entity] = { ...(cache[entity] || {}), loading: key };
      const days = (Date.now() - start.getTime()) / 86400000;
      let points = [];
      try {
        const result = await this._hass.callWS({
          type: "recorder/statistics_during_period",
          start_time: start.toISOString(),
          statistic_ids: [entity],
          period: days > HOURLY_UP_TO_DAYS ? "day" : "hour",
          types: ["mean"],
        });
        points = ((result && result[entity]) || [])
          .filter((row) => isNumber(row.mean))
          .map((row) => [typeof row.start === "number" ? row.start : Date.parse(row.start), row.mean]);
      } catch (err) {
        points = [];
      }
      cache[entity] = { key, at: Date.now(), points };
      this._render();
    }

    // ---------------------------------------------------------- the state
    //
    // Seconds since the Pulse's last packet, as of now rather than as of
    // the poll: the bridge said "984 ms" a while ago, and the while counts.
    _silentFor(node) {
      const data = this._data;
      const base = node.seconds_since_last_packet;
      if (!isNumber(base)) return null;
      const since = data.ok ? sinceIso(node.packet_counted_at || data.updated) : null;
      return base + (since || 0);
    }

    // Whether a Pulse is connected is the Connected sensor's word, which
    // goes by the integration's "Pulse counts as disconnected after" - so the
    // card and the sensor never disagree. Only how long it has been silent
    // keeps counting on the card between two polls.
    _nodeConnected(node) {
      const data = this._data;
      if (!data.ok) return false;
      return node.connected !== false;
    }

    // The one line that says what is wrong, in the order it matters: a
    // bridge that does not answer makes every other question moot.
    _problem(str) {
      const data = this._data;
      const fromSensor = this._statusProblem(str);
      if (fromSensor) return fromSensor;
      // Without the Status sensor - disabled, or not there yet - the card
      // works it out the same way from the other entities.
      if (!data.ok || !data.bridge || data.bridge.online === false) {
        const since = sinceIso(data.updated);
        return this._pillFor(str, "bad", "bridge_offline", { time: isNumber(since) ? spanText(str, since) : null });
      }
      if (!data.bridge.cloud) return this._pillFor(str, "bad", "cloud_offline");
      for (const node of data.nodes || []) {
        if (!this._nodeConnected(node)) {
          const silent = this._silentFor(node);
          return this._pillFor(str, "bad", "pulse_disconnected", { time: isNumber(silent) ? spanText(str, silent) : null });
        }
      }
      // On the air, but no valid reading from the meter in its last report.
      if ((data.nodes || []).some((node) => isNumber(node.valid_readings) && node.valid_readings === 0)) {
        return this._pillFor(str, "bad", "no_meter_data");
      }
      // Critical before weak, batteries before the Wi-Fi before the radio
      // links - as the Status sensor goes.
      const found = [];
      for (const node of data.nodes || []) {
        const level = this._batteryLevel(node);
        if (level === "bad") found.push(this._pillFor(str, "bad", "battery_critical", { value: percentText(this._hass, node.battery) }));
        if (level === "warn") found.push(this._pillFor(str, "warn", "battery_low", { value: percentText(this._hass, node.battery) }));
      }
      const wifi = data.bridge.wifi_rssi;
      if (isNumber(wifi)) {
        const lim = this._signalLimits("wifi");
        if (wifi < lim.critical) found.push(this._pillFor(str, "bad", "wifi_critical", { value: dbm(this._hass, wifi) }));
        else if (wifi < lim.weak) found.push(this._pillFor(str, "warn", "wifi_weak", { value: dbm(this._hass, wifi) }));
      }
      for (const node of data.nodes || []) {
        const rssi = isNumber(node.rssi) ? node.rssi : node.average_rssi;
        if (!isNumber(rssi)) continue;
        const lim = this._signalLimits("radio");
        if (rssi < lim.critical) found.push(this._pillFor(str, "bad", "radio_critical", { value: dbm(this._hass, rssi) }));
        else if (rssi < lim.weak) found.push(this._pillFor(str, "warn", "radio_weak", { value: dbm(this._hass, rssi) }));
      }
      const worst = found.find((f) => f.level === "bad") || found[0];
      if (worst) return worst;
      if (data.bridge.update_running) return this._pillFor(str, "warn", "updating");
      return this._pillFor(str, "ok", "ok");
    }

    // What sensor.<bridge>_status says, in the card's words: the state picks
    // the line, the other entities fill in how long and how much.
    // A pill text: the user's own for the state, with {value} and {time}
    // filled in, or the card's.
    _pill(level, state, text, vars = {}) {
      const own = this._config[`pill_text_${state}`];
      if (!own) return { level, text };
      const filled = String(own)
        .replace(/\{(value|time)\}/g, (match, key) => (vars[key] === undefined || vars[key] === null ? "" : vars[key]))
        .replace(/\s{2,}/g, " ")
        .trim();
      return { level, text: filled };
    }

    // The pill for a state and its figures.
    _pillFor(str, level, state, vars = {}) {
      return this._pill(level, state, pillDefault(str, state, vars), vars);
    }

    _statusProblem(str) {
      const data = this._data;
      const status = data && data.status;
      if (!status) return null;
      const level = ["ok", "warn", "bad"].includes(status.level) ? status.level : null;
      const nodes = data.nodes || [];
      switch (status.state) {
        case "ok":
          return this._pillFor(str, level || "ok", "ok");
        case "bridge_offline": {
          const since = sinceIso(data.updated);
          return this._pillFor(str, level || "bad", "bridge_offline", { time: isNumber(since) ? spanText(str, since) : null });
        }
        case "auth_failed":
          return this._pillFor(str, level || "bad", "auth_failed");
        case "cloud_offline":
          return this._pillFor(str, level || "bad", "cloud_offline");
        case "pulse_disconnected": {
          const node = nodes.find((n) => !this._nodeConnected(n)) || nodes[0];
          const silent = node ? this._silentFor(node) : null;
          return this._pillFor(str, level || "bad", "pulse_disconnected", { time: isNumber(silent) ? spanText(str, silent) : null });
        }
        case "no_meter_data":
          return this._pillFor(str, level || "bad", "no_meter_data");
        case "battery_critical":
        case "battery_low":
          return this._pillFor(str, level || (status.state === "battery_low" ? "warn" : "bad"), status.state, { value: percentText(this._hass, status.battery) });
        case "wifi_critical":
        case "radio_critical":
        case "wifi_weak":
        case "radio_weak":
          return this._pillFor(str, level || (status.state.endsWith("_weak") ? "warn" : "bad"), status.state, { value: dbm(this._hass, status.signal) });
        case "live_channel_down":
          return this._pillFor(str, level || "warn", "live_channel_down");
        case "updating":
          return this._pillFor(str, level || "warn", "updating");
        default:
          return null;
      }
    }

    // The integration's thresholds, which the Status sensor goes by too.
    // A link's thresholds, the integration's: "wifi" or "radio".
    _signalLimits(kind) {
      const data = this._data || {};
      const fallback = SIGNAL_LIMITS[kind];
      const weak = data[`${kind}_weak`];
      const critical = data[`${kind}_critical`];
      return {
        weak: isNumber(weak) ? weak : fallback.weak,
        critical: isNumber(critical) ? critical : fallback.critical,
      };
    }

    // A symbol in a state, as the attributes of its ha-icon: the card's
    // symbol for it and, where set, its own size and colour.
    _symAttrs(kind, state) {
      const config = this._config;
      const key = `${kind}_icon_${state}`;
      const icon = config[key] || (SYMBOL_DEFAULTS[kind] || {})[state] || "";
      const style = symbolStyle(config, key);
      return ` icon="${escapeHtml(icon)}"` + (style ? ` style="${style}"` : "");
    }

    // A connection line's own colour for a link's state, as a style
    // attribute; the steps above the weak threshold share one, "ok".
    _lineStyle(state) {
      const color = this._config[`line_color_${/^ok/.test(state) ? "ok" : state}`];
      return color ? ` style="--tb-line-c: ${escapeHtml(color)}"` : "";
    }

    // The battery's state: on USB power, unknown without a figure, low and
    // critical as set, above them its step of ten per cent.
    _batteryState(node) {
      if (node.usb_power) return "usb";
      if (!isNumber(node.battery)) return "unknown";
      const level = this._batteryValueLevel(node);
      return level === "ok" ? `ok${batteryStep(node.battery)}` : level;
    }

    _thresholds() {
      const data = this._data || {};
      return {
        warn: isNumber(data.battery_warn) ? data.battery_warn : BATTERY_WARN_DEFAULT,
        critical: isNumber(data.battery_critical) ? data.battery_critical : BATTERY_CRITICAL_DEFAULT,
      };
    }

    // The battery's level as the card colours it: unknown while the bridge
    // does not answer or the Pulse is not connected - its last figure may be
    // long out of date then - else by the thresholds.
    _batteryLevel(node) {
      if (!this._data || !this._data.ok || !this._nodeConnected(node)) return "unknown";
      return this._batteryValueLevel(node);
    }

    // The level the battery's last figure stands at, whether or not it is
    // current - it picks the battery's symbol.
    _batteryValueLevel(node) {
      if (!isNumber(node.battery)) return "ok";
      if (node.usb_power) return "ok";
      // Red below the critical threshold, yellow below the warning one -
      // and what the Status sensor still holds it at.
      const { warn, critical } = this._thresholds();
      const level = node.battery < critical ? "bad" : node.battery < warn ? "warn" : "ok";
      const held = this._held(`battery_${node.node_id}`);
      return LEVEL_RANK[held] > LEVEL_RANK[level] ? held : level;
    }

    // What the Status sensor holds a link or a battery at - see signalState.
    _held(key) {
      const status = this._data && this._data.status;
      return (status && status.levels && status.levels[key]) || undefined;
    }

    // ---------------------------------------------------------------- draw
    _render() {
      if (!this._config || !this._hass) return;
      const str = t(this._hass);
      const config = this._config;

      if (!this._root) {
        if (!this.shadowRoot) this.attachShadow({ mode: "open" });
        // In place of what an earlier build of this card left here (see the
        // live update at the end of the file) - and beside whatever else
        // lives in this shadow root: card-mod keeps its stylesheet in here,
        // which writing the root's innerHTML would throw out.
        for (const old of [...this.shadowRoot.children]) {
          if (old.localName === "style" || old.localName === "ha-card") old.remove();
        }
        const made = document.createElement("template");
        made.innerHTML = `<style>${STYLE}</style><ha-card></ha-card>`;
        this.shadowRoot.prepend(made.content);
        this._root = this.shadowRoot.querySelector("ha-card");
        this._root.addEventListener("click", (ev) => this._onClick(ev));
        this._root.addEventListener("keydown", (ev) => {
          if (ev.key !== "Enter" && ev.key !== " ") return;
          const el = ev.composedPath().find((node) => node.dataset && node.dataset.action);
          if (el ? el.tagName === "BUTTON" : !(this._tapAction && ev.target === this._root)) return;
          ev.preventDefault();
          this._onClick(ev);
        });
      }

      const card = this._root;
      const setVar = (name, value) => {
        if (value === "" || value === undefined || value === null) card.style.removeProperty(name);
        else card.style.setProperty(name, String(value));
      };
      setVar("--tb-ok", config.color_ok);
      setVar("--tb-warn", config.color_warn);
      setVar("--tb-bad", config.color_bad);
      setVar("--tb-unknown", config.color_unknown);
      setVar("--tb-brand", config.color_brand);
      const px = (value) => (Number.isFinite(Number(value)) && Number(value) > 0 ? `${Number(value)}px` : "");
      for (const name of LAYOUTS) card.classList.toggle(`layout-${name}`, config.layout === name);
      setVar("--tb-line-w", px(config.line_width));
      setVar("--tb-line-o", Number.isFinite(Number(config.line_opacity)) ? Number(config.line_opacity) / 100 : "");
      this._applyBackground();

      const data = this._data;
      if (!data) {
        const text =
          this._error === "none" ? str.noEntry
          : this._error === "gone" ? str.entryGone
          : this._error ? str.failed(this._error) : str.loading;
        card.innerHTML = `<div class="empty">${escapeHtml(text)}</div>`;
        return;
      }

      let html;
      if (config.layout === "minimal") html = this._minimalHtml(str);
      else if (config.layout === "device") html = this._deviceHtml(str);
      else html = this._routeHtml(str);
      card.innerHTML = html;
      // With an action of its own the card is one tap area: its parts give
      // up their links to their entities. The refresh button and the Tibber
      // symbol's way to the bridge's page keep theirs.
      const tap = this._tapAction;
      card.classList.toggle("tap-card", !!tap);
      if (tap) {
        card.setAttribute("role", "button");
        card.tabIndex = 0;
        for (const el of card.querySelectorAll('[data-action="more-info"]')) {
          for (const attr of ["data-action", "data-entity", "tabindex", "role"]) el.removeAttribute(attr);
          el.classList.remove("link");
        }
      } else {
        card.removeAttribute("role");
        card.removeAttribute("tabindex");
      }
    }

    _applyBackground() {
      const card = this._root;
      for (const name of ["color", "image", "size", "repeat", "opacity"]) {
        card.style.removeProperty(`--tb-card-background-${name}`);
      }
      if (this._config.card_background !== true) return;
      if (this._config.card_background_color) {
        card.style.setProperty("--tb-card-background-color", this._config.card_background_color);
      }
      if (this._config.card_background_image) {
        card.style.setProperty(
          "--tb-card-background-image",
          `url("${this._config.card_background_image.replace(/"/g, "%22")}")`
        );
      }
      const fits = {
        cover: ["cover", "no-repeat"],
        contain: ["contain", "no-repeat"],
        auto: ["auto", "no-repeat"],
        repeat: ["auto", "repeat"],
      };
      const [size, repeat] = fits[this._config.card_background_size] || fits.cover;
      card.style.setProperty("--tb-card-background-size", size);
      card.style.setProperty("--tb-card-background-repeat", repeat);
      const percentage = Number(this._config.card_background_opacity);
      const opacity = Number.isFinite(percentage) ? Math.max(0, Math.min(100, percentage)) : 100;
      card.style.setProperty("--tb-card-background-opacity", String(opacity / 100));
    }

    // The bolt, as a button when it opens the bridge and as a plain symbol
    // otherwise.
    _boltHtml() {
      const config = this._config;
      const data = this._data;
      const icon = config.icon || "mdi:lightning-bolt-outline";
      const opens = config.open_bridge_ui === true && data && data.url;
      return (
        `<span class="bolt${opens ? " link" : ""}" style="${symbolStyle(config, "icon")}"` +
        (opens ? ` data-action="ui" tabindex="0" role="link" title="${escapeHtml(data.url)}"` : "") +
        `><ha-icon icon="${escapeHtml(icon)}"></ha-icon></span>`
      );
    }

    _titleText(str) {
      const config = this._config;
      return config.title || (this._data && this._data.name) || str.title;
    }

    _refreshHtml(str) {
      if (!this._config.show_refresh) return "";
      const failed = this._refreshFailed;
      return (
        `<button type="button" class="refresh${this._refreshing ? " busy" : ""}${failed ? " failed" : ""}"` +
        ` data-action="refresh" title="${escapeHtml(failed ? str.refreshFailed(failed) : str.refresh)}"` +
        ` aria-label="${escapeHtml(str.refresh)}"${refreshStyle(this._config)}>` +
        `<ha-icon icon="${escapeHtml(this._config.refresh_icon || "mdi:refresh")}"></ha-icon></button>`
      );
    }

    _pillHtml(str) {
      const problem = this._problem(str);
      const entity = ((this._data.bridge || {}).sensors || {}).status;
      return (
        `<span class="pill ${problem.level}${entity ? " link" : ""}" style="${elementStyle(this._config, "pill")}"${moreInfo(entity)}>` +
        // The unit keeps its own case when the pill is set in capitals:
        // dBm, not DBM.
        `${escapeHtml(problem.text).replace(/dBm/g, '<span class="unit">dBm</span>')}</span>`
      );
    }

    // The line under the title: when the Pulse last sent, and how warm it is.
    _sublineText(str) {
      const data = this._data;
      const nodes = data.nodes || [];
      const parts = [];
      if (nodes.length > 1) parts.push(str.pulses(nodes.length));
      const node = nodes[0];
      if (node) {
        const silent = this._silentFor(node);
        if (isNumber(silent) && data.ok) parts.push(str.lastPacket(spanText(str, silent)));
      }
      if (!parts.length && data.host) parts.push(data.host);
      return parts.join(" · ");
    }

    // The title line: the Tibber symbol, the title and the subtitle under
    // it, the status pill, the refresh button - each on its own switch, and
    // the line gone only when all of them are off.
    _headHtml(str) {
      const config = this._config;
      const icon = config.show_icon !== false ? this._boltHtml() : "";
      const title = config.show_title !== false
        ? `<div class="title" style="${elementStyle(config, "title")}">${escapeHtml(this._titleText(str))}</div>`
        : "";
      // The subline says when the first Pulse last sent: its Connected sensor.
      const firstNode = (this._data.nodes || [])[0];
      const subEntity = firstNode && firstNode.sensors ? firstNode.sensors.connected : null;
      const sub = config.show_subline !== false
        ? `<div class="subline${subEntity ? " link" : ""}" style="${elementStyle(config, "subline")}"${moreInfo(subEntity)}>${escapeHtml(this._sublineText(str))}</div>`
        : "";
      const pill = config.show_pill !== false ? this._pillHtml(str) : "";
      const refresh = this._refreshHtml(str);
      if (!icon && !title && !sub && !pill && !refresh) return "";
      // Without the symbol and the title what is left stands in the middle.
      const alone = !icon && !title;
      return (
        `<div class="head${alone ? " alone" : ""}">${icon}` +
        (title || sub ? `<div class="head-text">${title}${sub}</div>` : "") +
        `${pill}${refresh}</div>`
      );
    }

    _tileHtmlFor(icon, label, value, sub, level, entity) {
      const config = this._config;
      const click = entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "";
      return (
        `<div class="tile ${level}${entity ? " link" : ""}"${click}>` +
        `<div class="tile-label" style="${elementStyle(config, "tile")}"><ha-icon icon="${icon}"></ha-icon>${escapeHtml(label)}</div>` +
        `<div class="tile-value" style="${elementStyle(config, "tile_value")}">${escapeHtml(value)}</div>` +
        `<div class="tile-sub" style="${elementStyle(config, "tile")}">${escapeHtml(sub)}</div>` +
        `</div>`
      );
    }

    // A tile's state the way Home Assistant writes its entity's, in the
    // user's language. Without the entity, Home Assistant's own word for a
    // connectivity sensor in that state, or for unknown - the card keeps
    // no words of its own for these.
    _stateText(entity, on) {
      const hass = this._hass;
      const st = entity && hass && hass.states[entity];
      if (st && hass.formatEntityState) return hass.formatEntityState(st);
      const localize = (key) => (hass && hass.localize && hass.localize(key)) || "";
      if (on === null) return localize("state.default.unknown") || "?";
      return localize(`component.binary_sensor.entity_component.connectivity.state.${on ? "on" : "off"}`) || (on ? "on" : "off");
    }

    _pulseTileHtml(node, str, named) {
      const silent = this._silentFor(node);
      const connected = this._nodeConnected(node);
      // With the bridge not answering, nothing is known about the Pulse.
      const unknown = !this._data.ok;
      const entity = node.sensors && node.sensors.connected;
      // A Pulse that has gone quiet says for how long, rather than its
      // last signal figures.
      const sub = !unknown && !connected && isNumber(silent)
        ? str.noPacket(spanText(str, silent))
        : [dbm(this._hass, node.rssi), isNumber(node.lqi) ? `${str.lqi} ${node.lqi}` : ""].filter(Boolean).join(" · ");
      return this._tileHtmlFor(
        "mdi:access-point",
        named ? `${str.tilePulse} ${node.node_id}` : str.tilePulse,
        this._stateText(entity, unknown ? null : connected),
        sub,
        unknown ? "warn" : connected ? "ok" : "bad",
        entity
      );
    }

    _tilesHtml(str) {
      const data = this._data;
      const bridge = data.bridge || {};
      const online = data.ok && bridge.online !== false;
      const nodes = data.nodes || [];
      return (
        // Left to right in the route's order, as the minimal line has it:
        // the internet (the Tibber cloud), the bridge, then each Pulse.
        `<div class="tiles${nodes.length <= 1 ? " one-row" : ""}">` +
        this._tileHtmlFor(
          "mdi:cloud-outline",
          str.tileCloud,
          this._stateText((bridge.sensors || {}).cloud, online && !!bridge.cloud),
          str.mqtt,
          online && bridge.cloud ? "ok" : "bad",
          (bridge.sensors || {}).cloud
        ) +
        this._tileHtmlFor(
          "mdi:router-wireless",
          str.tileBridge,
          this._stateText((bridge.sensors || {}).online, online),
          online ? `${str.wifi} ${dbm(this._hass, bridge.wifi_rssi)}` : data.host || "",
          online ? "ok" : "bad",
          (bridge.sensors || {}).online
        ) +
        nodes.map((node) => this._pulseTileHtml(node, str, nodes.length > 1)).join("") +
        `</div>`
      );
    }

    // The battery block of one Pulse: the figure with the voltage beside it,
    // and the bar under it.
    _batteryHtml(node, str, named) {
      const config = this._config;
      const hass = this._hass;
      const level = this._batteryLevel(node);
      const pct = percentText(hass, node.battery);
      const small = [volts(hass, node.battery_voltage)];
      if (node.usb_power) small.push(str.usbPower);
      const entity = node.sensors && node.sensors.battery;
      const click = entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "";
      const label = named ? `${str.battery} · ${str.tilePulse} ${node.node_id}` : str.battery;
      const text =
        `<div class="bat-row">` +
        `<span class="bat-label" style="${elementStyle(config, "battery_label")}">${escapeHtml(label)}</span>` +
        `<span class="bat-figure">` +
        `<span class="bat-pct ${level}" style="${elementStyle(config, "battery_value")}">${escapeHtml(pct)}</span>` +
        `<span class="bat-small" style="${elementStyle(config, "battery_volt")}">${escapeHtml(small.join(" · "))}</span>` +
        `</span>` +
        `</div>`;
      return (
        `<div class="battery${entity ? " link" : ""}"${click}>` +
        text +
        this._batteryGraphHtml(node, level, str) +
        `</div>`
      );
    }

    // The battery's course from its start to now on a fixed 0 to 100 %,
    // with its scale to the left: the line in the fine colour above the
    // warning threshold, shading over the warning colour into the problem
    // colour below the critical one - the status colours unless the graph
    // has its own. The present figure ends it in a dot of its level's colour.
    _batteryGraphHtml(node, level, str) {
      const config = this._config;
      const hass = this._hass;
      const width = 300;
      const height = 60;
      const start = batteryStart(node.battery_changed).getTime();
      const now = Date.now();
      const history = this._batteryHistory(node);
      const points = (history ? history.points : []).filter(([t]) => t >= start && t <= now);
      if (isNumber(node.battery)) points.push([now, node.battery]);
      const x = (t) => ((t - start) / Math.max(1, now - start)) * width;
      const y = (v) => (1 - Math.max(0, Math.min(100, v)) / 100) * height;
      const path = points.map(([t, v], i) => `${i ? "L" : "M"}${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
      const { warn, critical } = this._thresholds();
      const offset = (v) => (1 - Math.max(0, Math.min(100, v)) / 100).toFixed(4);
      const color = {
        ok: config.graph_color_ok || "var(--tb-ok-c)",
        warn: config.graph_color_warn || "var(--tb-warn-c)",
        bad: config.graph_color_bad || "var(--tb-bad-c)",
      };
      const stroke = Number(config.graph_width) > 0 ? Number(config.graph_width) : 2;
      graphIds += 1;
      const id = `tbg${graphIds}`;
      const last = points[points.length - 1];
      const dot = last && isNumber(node.battery)
        ? `<span class="bat-dot" style="${escapeHtml(`left: ${((x(last[0]) / width) * 100).toFixed(2)}%; top: ${((y(last[1]) / height) * 100).toFixed(2)}%; background: ${level === "unknown" ? "var(--tb-unknown-c)" : color[level] || color.ok}; width: ${stroke + 5}px; height: ${stroke + 5}px; margin: ${-(stroke + 5) / 2}px 0 0 ${-(stroke + 5) / 2}px`)}"></span>`
        : "";
      const ticks = [100, 50, 0]
        .map((v) => `<span class="bat-tick" style="top: ${100 - v}%">${escapeHtml(percentText(hass, v))}</span>`)
        .join("");
      const day = new Intl.DateTimeFormat(localeOf(hass), { day: "numeric", month: "short" }).format(new Date(start));
      return (
        `<div class="bat-chart">` +
        `<div class="bat-scale" style="${elementStyle(config, "battery_axis_y")}"><span class="bat-scale-size">${escapeHtml(percentText(hass, 100))}</span>${ticks}</div>` +
        `<div class="bat-graph">` +
        `<i class="bat-grid" style="top: 0"></i><i class="bat-grid" style="top: 50%"></i>` +
        `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">` +
        `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${height}">` +
        `<stop offset="${offset(warn)}" style="stop-color: ${escapeHtml(color.ok)}"/>` +
        `<stop offset="${offset((warn + critical) / 2)}" style="stop-color: ${escapeHtml(color.warn)}"/>` +
        `<stop offset="${offset(critical)}" style="stop-color: ${escapeHtml(color.bad)}"/>` +
        `</linearGradient></defs>` +
        (path ? `<path d="${path}" fill="none" stroke="url(#${id})" stroke-width="${stroke}" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>` : "") +
        `</svg>` +
        dot +
        `</div>` +
        `<div class="bat-axis" style="${elementStyle(config, "battery_axis_x")}"><span>${escapeHtml(day)}</span><span>${escapeHtml(str.now)}</span></div>` +
        `</div>`
      );
    }

    _detailsHtml(str) {
      const config = this._config;
      const hass = this._hass;
      const data = this._data;
      const bridge = data.bridge || {};
      // A row opens the entity its figure comes from.
      const kv = (label, value, entity) =>
        `<div class="kv${entity ? " link" : ""}"` +
        (entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "") +
        `><span class="kv-label" style="${elementStyle(config, "details_label")}">${escapeHtml(label)}</span><span class="kv-value" style="${elementStyle(config, "details")}">${escapeHtml(value)}</span></div>`;
      const bs = bridge.sensors || {};
      const relative = (iso) => {
        const since = sinceIso(iso);
        return isNumber(since) ? str.ago(spanText(str, since)) : "–";
      };
      // One group per device, its rows named like the device's entities, so
      // a row and its entity read alike and nothing needs a device prefix.
      const group = (head, rows) =>
        `<div class="kv-group"><div class="kv-head" style="${elementStyle(config, "details_head")}">${escapeHtml(head)}</div>${rows}</div>`;
      let rows = kv(str.detWifi, [dbm(hass, bridge.wifi_rssi), bridge.ssid].filter(Boolean).join(" · "), bs.wifi_signal);
      const firmware = [bridge.firmware_esp ? `ESP ${bridge.firmware_esp}` : "", bridge.firmware_efr ? `EFR ${bridge.firmware_efr}` : ""]
        .filter(Boolean)
        .join(" · ");
      // The versions, and on a row of their own what the Firmware sensor says.
      const fwState = (update) => (update === true ? str.fwUpdating : update === false ? str.upToDate : "");
      const bridgeFw = bridge.firmware_known === false ? null : bridge.update_running === true;
      if (firmware) rows += kv(str.detFirmware, firmware, bs.firmware);
      if (fwState(bridgeFw)) rows += kv(str.detFwStatus, fwState(bridgeFw), bs.firmware);
      // Last boot closes each device.
      rows += kv(str.detLastBoot, relative(bridge.boot), bs.last_boot);
      let html = group(str.tileBridge, rows);
      const nodes = data.nodes || [];
      for (const node of nodes) {
        const model = String(node.model || str.tilePulse).replace(/^Tibber\s+/i, "");
        const head = nodes.length > 1 ? `${model} ${node.node_id}` : model;
        const ns = node.sensors || {};
        rows = kv(str.detRadio, [dbm(hass, node.rssi), isNumber(node.pdr) ? `PDR ${Math.round(node.pdr)} %` : ""].filter(Boolean).join(" · "), ns.signal);
        rows += kv(str.detTemperature, degrees(hass, node.temperature, node.temperature_unit), ns.temperature);
        if (node.version) rows += kv(str.detFirmware, node.version, ns.firmware);
        if (fwState(node.firmware_update)) rows += kv(str.detFwStatus, fwState(node.firmware_update), ns.firmware);
        // When the report came is an attribute of the battery voltage.
        rows += kv(str.detReported, relative(node.reported_at), ns.battery_voltage);
        if (isNumber(node.valid_readings) || isNumber(node.invalid_readings)) {
          rows += kv(str.detReadings, str.readings(node.valid_readings || 0, node.invalid_readings || 0), ns.connected);
        }
        rows += kv(str.detLastBoot, relative(node.boot), ns.last_boot);
        html += group(head, rows);
      }
      return `<div class="details">${html}</div>`;
    }

    // Which of the manual's LED signals the bridge shows, read off what it
    // answers: an update running, a boot a few seconds ago, Wi-Fi without
    // the Tibber server. Two of the manual's signals cannot be seen from
    // here: the green ones belong to pairing, while the bridge is not on
    // the network at all, and without Wi-Fi it does not answer either -
    // both then read as not reachable.
    _ledState() {
      const data = this._data || {};
      const bridge = data.bridge || {};
      if (!data.ok || bridge.online === false) return "unknown";
      if (bridge.update_running) return "updating";
      const booted = bridge.boot ? Date.now() - new Date(bridge.boot).getTime() : NaN;
      if (isNumber(booted) && booted >= 0 && booted < STARTING_MS) return "starting";
      if (bridge.wifi_connected === false) return "no_wifi";
      if (!bridge.cloud) return "no_server";
      return "normal";
    }

    // Which of the manual's blink patterns a Pulse shows, read off what the
    // bridge knows of it: not paired yet, not heard from - with the last
    // battery reading at empty, dark - no valid meter reading, or sending.
    _pulseState(node) {
      const data = this._data || {};
      const bridge = data.bridge || {};
      if (!data.ok || bridge.online === false) return "unknown";
      if (node.paired === false) return "pairing";
      if (!this._nodeConnected(node)) {
        if (isNumber(node.battery_voltage) && node.battery_voltage <= (isNumber(data.battery_empty) ? data.battery_empty : BATTERY_EMPTY) + 0.05) return "dark";
        return "no_bridge";
      }
      if (isNumber(node.valid_readings) && node.valid_readings === 0) {
        return node.meter_mode === 0 ? "scanning" : "no_meter";
      }
      return "normal";
    }

    // What a drawing's state means, under the scene.
    _ledTextHtml(key, title, str) {
      const config = this._config;
      return (
        `<div class="led-text">` +
        `<div class="led-state" style="${elementStyle(config, "light_title")}">${escapeHtml(title)}</div>` +
        `<div class="led-signal" style="${elementStyle(config, "light_text")}">${escapeHtml(str[`${key}Signal`])}</div>` +
        `<div class="led-meaning" style="${elementStyle(config, "light_text")}">${escapeHtml(str[`${key}Meaning`])}</div>` +
        `</div>`
      );
    }

    // The Pulse IRs: the drawing is the Pulse IR's, a Pulse of another kind
    // is left out.
    _irPulses(nodes) {
      return nodes.filter((node) => node.product_model === "TFD01" || /\bir\b|pulse ir/i.test(String(node.model || "")));
    }

    // One Pulse drawn: its LED in the pattern it shows, Home Assistant's
    // battery symbol and the percentage on the housing.
    _pulseFigure(node, state) {
      const hass = this._hass;
      const sent = node.meter_messages_sent;
      const period = isNumber(sent) && sent > 0 ? Math.max(0.5, Math.min(10, PULSE_REPORT_S / sent)) : 2;
      const level = this._batteryLevel(node);
      const sensors = node.sensors || {};
      const size = this._config.pulse_drawing_size;
      // The drawing opens Connected; the battery on its housing, the battery.
      return (
        `<div class="scene-dev pulse-fig${size ? " sized" : ""}${sensors.connected ? " link" : ""}" data-led="${state}"${moreInfo(sensors.connected)}>` +
        pulseSvg(state, period, size) +
        `<span class="pulse-bat ${level}${sensors.battery ? " link" : ""}"${moreInfo(sensors.battery)}><ha-icon${this._symAttrs("battery", this._batteryState(node))}></ha-icon>` +
        (this._config.show_captions !== false ? `<span style="${elementStyle(this._config, "caption")}">${escapeHtml(percentText(hass, node.battery))}</span>` : "") +
        `</span>` +
        `</div>`
      );
    }

    _bridgeText(str) {
      const key = (LED[this._ledState()] || LED.unknown).key;
      return this._ledTextHtml(key, str[key], str);
    }

    _pulseText(node, str, named) {
      const key = (PULSE[this._pulseState(node)] || PULSE.unknown).key;
      return this._ledTextHtml(key, named ? `${str[key]} · ${str.tilePulse} ${node.node_id}` : str[key], str);
    }

    // The parts of the route in their order, each on its own switch:
    // internet, Wi-Fi, bridge, then radio and Pulse for every Pulse IR.
    // A connection whose symbol is off stays as a bare line between two
    // parts that are shown.
    _routeParts(nodes) {
      const config = this._config;
      const route = this._routeStates();
      const parts = [];
      const lastIsNode = () => parts.length && parts[parts.length - 1].kind === "node";
      if (config.show_internet) parts.push({ kind: "node", part: "internet", level: route.net });
      if (config.show_wifi) parts.push({ kind: "link", part: "wifi", signal: route.wifi });
      else if (config.show_internet && config.show_bridge) parts.push({ kind: "gap", level: route.wifi.level, state: route.wifi.state });
      if (config.show_bridge) parts.push({ kind: "node", part: "bridge" });
      if (config.show_pulse) {
        for (const node of this._irPulses(nodes)) {
          const radio = this._radioSignal(node);
          if (config.show_radio) parts.push({ kind: "link", part: "radio", signal: radio, node });
          else if (lastIsNode()) parts.push({ kind: "gap", level: radio.level, state: radio.state });
          parts.push({ kind: "node", part: "pulse", node });
        }
      }
      return parts;
    }

    // The way the data takes, left to right, every link with Home
    // Assistant's signal bars and its figure, every device drawn in the
    // state its light shows. Below, if wanted, what those states mean.
    _sceneHtml(str, nodes, named) {
      const config = this._config;
      const hass = this._hass;
      const data = this._data;
      const bridge = data.bridge || {};
      const reach = data.ok && bridge.online !== false;
      const caps = config.show_captions !== false;
      const cap = (text) => (caps && text ? `<span class="cap" style="${elementStyle(config, "caption")}">${escapeHtml(text)}</span>` : "");
      const bs = bridge.sensors || {};
      let row = "";
      let texts = "";
      for (const item of this._routeParts(nodes)) {
        if (item.kind === "gap") {
          row += `<div class="scene-link gap ${item.level}"${this._lineStyle(item.state)}></div>`;
        } else if (item.kind === "link") {
          const figure = item.part === "wifi"
            ? (reach ? dbm(hass, bridge.wifi_rssi) : "")
            : (reach && this._nodeConnected(item.node) ? dbm(hass, isNumber(item.node.rssi) ? item.node.rssi : item.node.average_rssi) : "");
          const linkEntity = item.part === "wifi" ? bs.wifi_signal : (item.node.sensors || {}).signal;
          row += `<div class="scene-link ${item.signal.level}${linkEntity ? " link" : ""}"${this._lineStyle(item.signal.state)}${moreInfo(linkEntity)}><ha-icon${this._symAttrs(item.part, item.signal.state)}></ha-icon>${cap(figure)}</div>`;
        } else if (item.part === "internet") {
          row += `<div class="scene-net ${item.level}${bs.cloud ? " link" : ""}"${moreInfo(bs.cloud)}><ha-icon${this._symAttrs("internet", item.level)}></ha-icon>${cap(str.sceneInternet)}</div>`;
        } else if (item.part === "bridge") {
          const state = this._ledState();
          const size = config.bridge_drawing_size;
          row += `<div class="scene-dev${size ? " sized" : ""}${bs.online ? " link" : ""}" data-led="${state}"${moreInfo(bs.online)}>${bridgeSvg(state, size)}</div>`;
          texts += this._bridgeText(str);
        } else {
          row += this._pulseFigure(item.node, this._pulseState(item.node));
          texts += this._pulseText(item.node, str, named);
        }
      }
      if (!row) return "";
      return (
        `<div class="scene"><div class="scene-row">${row}</div>` +
        (config.show_texts && texts ? `<div class="scene-texts">${texts}</div>` : "") +
        `</div>`
      );
    }

    // The states along the route: the internet as the bridge reaches the
    // Tibber server, and the bridge's Wi-Fi.
    _routeStates() {
      const data = this._data;
      const bridge = data.bridge || {};
      const reach = data.ok && bridge.online !== false;
      return {
        net: !reach ? "unknown" : bridge.cloud ? "ok" : "bad",
        wifi: !reach ? SIGNAL_UNKNOWN : bridge.wifi_connected === false ? SIGNAL_OFF
          : signalState(bridge.wifi_rssi, this._signalLimits("wifi"), this._held("wifi")),
      };
    }

    _radioSignal(node) {
      const data = this._data;
      const reach = data.ok && (data.bridge || {}).online !== false;
      if (!reach) return SIGNAL_UNKNOWN;
      if (!this._nodeConnected(node)) return SIGNAL_OFF;
      return signalState(
        isNumber(node.rssi) ? node.rssi : node.average_rssi,
        this._signalLimits("radio"),
        this._held(`radio_${node.node_id}`)
      );
    }

    // The blocks either format can add below its drawings.
    _extrasHtml(str, nodes, named) {
      const config = this._config;
      let html = "";
      if (config.show_status) html += this._tilesHtml(str);
      if (config.show_battery) html += nodes.map((node) => this._batteryHtml(node, str, named)).join("");
      if (config.show_details) html += this._detailsHtml(str);
      return html;
    }

    // Route: the way the data takes.
    _routeHtml(str) {
      const nodes = this._data.nodes || [];
      const named = nodes.length > 1;
      let html = this._headHtml(str);
      html += this._sceneHtml(str, nodes, named);
      return html + this._extrasHtml(str, nodes, named);
    }

    // Device: the bridge and each Pulse side by side, drawn larger, each
    // with what its light says under it.
    _deviceHtml(str) {
      const config = this._config;
      const nodes = this._data.nodes || [];
      const named = nodes.length > 1;
      let html = this._headHtml(str);
      let cols = "";
      if (config.show_bridge) {
        const state = this._ledState();
        const online = ((this._data.bridge || {}).sensors || {}).online;
        cols +=
          `<div class="device-col">` +
          `<div class="scene-dev${config.bridge_drawing_size ? " sized" : ""}${online ? " link" : ""}" data-led="${state}"${moreInfo(online)}>${bridgeSvg(state, config.bridge_drawing_size)}</div>` +
          // With the texts off the drawing stands on its own, without a name.
          (config.show_texts ? this._bridgeText(str) : "") +
          `</div>`;
      }
      if (config.show_pulse) {
        for (const node of this._irPulses(nodes)) {
          cols +=
            `<div class="device-col">` +
            this._pulseFigure(node, this._pulseState(node)) +
            (config.show_texts ? this._pulseText(node, str, named) : "") +
            `</div>`;
        }
      }
      if (cols) html += `<div class="devices${config.show_texts ? "" : " bare"}">${cols}</div>`;
      return html + this._extrasHtml(str, nodes, named);
    }

    // Minimal: one line - the route's states as coloured symbols, each
    // with its state on hover, and the battery at the end. What is wrong
    // is the line's own tooltip.
    _minimalHtml(str) {
      const config = this._config;
      const data = this._data;
      const nodes = data.nodes || [];
      const problem = this._problem(str);
      const bs = (data.bridge || {}).sensors || {};
      const sym = (kind, state, level, title, entity) =>
        `<ha-icon class="chain-sym ${level}${entity ? " link" : ""}"${this._symAttrs(kind, state)} title="${escapeHtml(title)}"${moreInfo(entity)}></ha-icon>`;
      const seg = (level, state) => `<i class="chain-seg ${level}"${this._lineStyle(state || level)}></i>`;
      let chain = "";
      let previous = null;
      for (const item of this._routeParts(nodes)) {
        if (item.kind === "gap") {
          chain += seg(item.level, item.state);
        } else if (item.kind === "link") {
          chain += seg(item.signal.level, item.signal.state) +
            sym(item.part, item.signal.state, item.signal.level, item.part === "wifi" ? str.wifi : str.tilePulse,
              item.part === "wifi" ? bs.wifi_signal : (item.node.sensors || {}).signal) +
            seg(item.signal.level, item.signal.state);
        } else {
          if (previous && previous.kind === "node") chain += seg("ok");
          if (item.part === "internet") {
            chain += sym("internet", item.level, item.level, str.sceneInternet, bs.cloud);
          } else if (item.part === "bridge") {
            const led = this._ledState();
            const ledKey = LED[led] ? led : "unknown";
            chain += sym("bridge", ledKey, LED_LEVEL[ledKey], `${str.tileBridge}: ${str[LED[ledKey].key]}`, bs.online);
          } else {
            const node = item.node;
            const state = this._pulseState(node);
            const pulseKey = PULSE[state] ? state : "unknown";
            chain += sym("pulse", pulseKey, PULSE_LEVEL[pulseKey], `${str.tilePulse}: ${str[PULSE[pulseKey].key]}`, (node.sensors || {}).connected);
            const entity = node.sensors && node.sensors.battery;
            const level = this._batteryLevel(node);
            chain +=
              `<span class="bat-mini ${level}${entity ? " link" : ""}" style="${elementStyle(config, "battery_value")}"` +
              (entity ? ` data-action="more-info" data-entity="${escapeHtml(entity)}" tabindex="0" role="button"` : "") +
              `><ha-icon${this._symAttrs("battery", this._batteryState(node))}></ha-icon>` +
              (config.show_captions !== false ? escapeHtml(percentText(this._hass, node.battery)) : "") +
              `</span>`;
          }
        }
        previous = item;
      }
      return (
        `<div class="min ${problem.level}${config.show_icon === false && config.show_title === false ? " alone" : ""}" title="${escapeHtml(problem.text)}">` +
        (config.show_icon !== false ? this._boltHtml() : "") +
        (config.show_title === false
          ? ""
          : `<span class="title" style="${elementStyle(config, "title")}">${escapeHtml(this._titleText(str))}</span>`) +
        `<span class="chain">${chain}</span>` +
        this._refreshHtml(str) +
        `</div>`
      );
    }

    // -------------------------------------------------------------- input
    // What a tap on the card is set to do, or nothing - then every part
    // opens its own entity, as it always has.
    get _tapAction() {
      const action = this._config && this._config.tap_action;
      return action && action.action && action.action !== "default" ? action : null;
    }

    _onClick(ev) {
      const el = ev.composedPath().find((node) => node.dataset && node.dataset.action);
      if (!el) {
        const status = this._data && ((this._data.bridge || {}).sensors || {}).status;
        if (this._tapAction) runAction(this, this._hass, this._tapAction, status);
        return;
      }
      switch (el.dataset.action) {
        case "refresh":
          this._refresh();
          return;
        case "more-info":
          this.dispatchEvent(
            new CustomEvent("hass-more-info", {
              detail: { entityId: el.dataset.entity },
              bubbles: true,
              composed: true,
            })
          );
          return;
        case "ui":
          if (this._data && this._data.url) window.open(this._data.url, "_blank", "noopener");
          return;
        default:
          return;
      }
    }
  }

  // ---------------------------------------------------------------- editor
  //
  // The Annuals card's editor, field for field: two collapsible super-panels,
  // two tabs each, "General" first. The markup and styling are the Scalable
  // card's, which copied them from Annuals, so the integrations read as one
  // product - a plain styled <input> where Annuals uses one, an HA picker
  // only where a plain input cannot do the job.
  const SUPER_GROUPS = [
    { key: "settings", icon: "mdi:tune", groups: ["general", "content"] },
    { key: "layout", icon: "mdi:view-dashboard-outline", groups: ["look", "fonts", "symbols"] },
  ];

  const GROUPS = [
    { key: "general", icon: "mdi:cog" },
    { key: "content", icon: "mdi:filter-variant" },
    { key: "look", icon: "mdi:cog" },
    { key: "fonts", icon: "mdi:format-font" },
    { key: "symbols", icon: "mdi:shape-outline" },
  ];

  // Annuals' own palette, in its own order, so a colour picked in one card can
  // be named the same way in the other.
  const PRESET_COLORS = [
    { key: "default", labelKey: "presetDefault", value: "" },
    { key: "primary", labelKey: "presetPrimary", value: "var(--primary-color)" },
    { key: "accent", labelKey: "presetAccent", value: "var(--accent-color)" },
    { key: "red", labelKey: "presetRed", value: "#f44336" },
    { key: "pink", labelKey: "presetPink", value: "#e91e63" },
    { key: "purple", labelKey: "presetPurple", value: "#9c27b0" },
    { key: "deep_purple", labelKey: "presetDeepPurple", value: "#673ab7" },
    { key: "indigo", labelKey: "presetIndigo", value: "#3f51b5" },
    { key: "blue", labelKey: "presetBlue", value: "#2196f3" },
    { key: "light_blue", labelKey: "presetLightBlue", value: "#03a9f4" },
    { key: "cyan", labelKey: "presetCyan", value: "#00bcd4" },
    { key: "teal", labelKey: "presetTeal", value: "#009688" },
    { key: "green", labelKey: "presetGreen", value: "#4caf50" },
    { key: "light_green", labelKey: "presetLightGreen", value: "#8bc34a" },
    { key: "lime", labelKey: "presetLime", value: "#cddc39" },
    { key: "yellow", labelKey: "presetYellow", value: "#ffeb3b" },
    { key: "amber", labelKey: "presetAmber", value: "#ffc107" },
    { key: "orange", labelKey: "presetOrange", value: "#ff9800" },
    { key: "deep_orange", labelKey: "presetDeepOrange", value: "#ff5722" },
    { key: "brown", labelKey: "presetBrown", value: "#795548" },
    { key: "grey", labelKey: "presetGrey", value: "#9e9e9e" },
    { key: "blue_grey", labelKey: "presetBlueGrey", value: "#607d8b" },
  ];

  // The three state colours as the swatches preview them: the theme's own,
  // which is what the card falls back to (see STYLE).
  const OK_FALLBACK = "var(--success-color, #4caf50)";
  const WARN_FALLBACK = "var(--warning-color, #ffa600)";
  const BAD_FALLBACK = "var(--error-color, #db4437)";
  const UNKNOWN_FALLBACK = "var(--secondary-text-color)";

  // Every piece of the card Layout -> Design can restyle. `fallback` is what
  // each one actually renders in when nothing is set (see STYLE), so a
  // swatch previews the real colour rather than falling back to white. Every
  // element here carries text, so every one has a font.
  const DESIGN_ELEMENTS = {
    title: {
      label: "edElTitle",
      help: "edElTitleHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--primary-text-color)",
      hidden: (config) => config.show_title === false,
    },
    subline: {
      label: "edElSubline",
      help: "edElSublineHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_subline === false,
    },
    pill: {
      label: "edElPill",
      help: "edElPillHelp",
      colorHelp: "edPillColorHelp",
      fontHelp: "edFontHelp",
      // The pill's text is the state's colour; a colour of its own replaces
      // it. null: the status decides, so the swatch stays empty.
      fallback: null,
      hidden: (config) => config.layout === "minimal" || config.show_pill === false,
    },
    caption: {
      label: "edElCaption",
      help: "edElCaptionHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => !captionsDrawn(config),
    },
    tile: {
      label: "edElTile",
      help: "edElTileHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_status === false,
    },
    tile_value: {
      label: "edElTileValue",
      help: "edElTileValueHelp",
      colorHelp: "edStateTextColorHelp",
      fontHelp: "edFontHelp",
      fallback: null,
      hidden: (config) => config.layout === "minimal" || config.show_status === false,
    },
    battery_label: {
      label: "edElBatteryLabel",
      help: "edElBatteryLabelHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      // A heading, like the details' ones.
      fallback: "var(--primary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_battery === false,
    },
    battery_value: {
      label: "edElBatteryValue",
      help: "edElBatteryValueHelp",
      colorHelp: "edStateTextColorHelp",
      fontHelp: "edFontHelp",
      fallback: null,
      hidden: (config) => (config.layout === "minimal" ? config.show_pulse === false || config.show_captions === false : config.show_battery === false),
    },
    battery_volt: {
      label: "edElBatteryVolt",
      help: "edElBatteryVoltHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_battery === false,
    },
    battery_axis_y: {
      label: "edElBatteryAxisY",
      help: "edElBatteryAxisYHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_battery === false,
    },
    battery_axis_x: {
      label: "edElBatteryAxisX",
      help: "edElBatteryAxisXHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_battery === false,
    },
    details_head: {
      label: "edElDetailsHead",
      help: "edElDetailsHeadHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--primary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_details === false,
    },
    details: {
      label: "edElDetails",
      help: "edElDetailsHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--primary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_details === false,
    },
    details_label: {
      label: "edElDetailsLabel",
      help: "edElDetailsLabelHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_details === false,
    },
    light_title: {
      label: "edElLightTitle",
      help: "edElLightTitleHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--primary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_texts === false || (config.show_bridge === false && config.show_pulse === false),
    },
    light_text: {
      label: "edElLightText",
      help: "edElLightTextHelp",
      colorHelp: "edColorHelp",
      fontHelp: "edFontHelp",
      fallback: "var(--secondary-text-color)",
      hidden: (config) => config.layout === "minimal" || config.show_texts === false || (config.show_bridge === false && config.show_pulse === false),
    },
  };
  // The order of the blocks under Colours and fonts: the title line, the
  // drawings' words, the blocks below them.
  const DESIGN_ORDER = ["title", "subline", "pill", "caption", "light_title", "light_text", "tile", "tile_value", "battery_label", "battery_value", "battery_volt", "battery_axis_y", "battery_axis_x", "details_head", "details_label", "details"];

  class TibberBridgeCardEditor extends HTMLElement {
    setConfig(config) {
      this._given = config;
      this._config = defaultConfig(config);
      this._render();
    }

    set hass(hass) {
      this._hass = hass;
      this._render();
    }

    _emit() {
      const config = pruneDefaults(this._config);
      this._given = config;
      this.dispatchEvent(
        new CustomEvent("config-changed", {
          detail: { config },
          bubbles: true,
          composed: true,
        })
      );
    }

    _set(key, value) {
      if (key === "layout" && value !== this._config.layout) {
        // What was set by hand stays; the rest takes the new format's
        // defaults - the minimal line its missing title.
        const own = pruneDefaults(this._config);
        this._config = defaultConfig({ ...own, layout: value });
        this._emit();
        this._syncValues();
        return;
      }
      this._config = { ...this._config, [key]: value };
      this._emit();
      this._syncValues();
    }

    // An open colour menu is closed by anything that says "not this": a
    // click that lands somewhere else, or Escape. On the window rather than
    // on our own root, because a click on the card preview beside the form
    // never reaches the form at all, and while it is going down rather than
    // coming back up, so that nothing can swallow it on the way.
    connectedCallback() {
      if (!this._onOutsideClick) {
        this._onOutsideClick = (ev) => this._closeMenus(ev.composedPath());
        this._onMenuEscape = (ev) => {
          // Only when one of ours is open. Otherwise Escape still belongs to
          // the dialog around us, and closing that is what it should do.
          if (ev.key !== "Escape" || !this._closeMenus([])) return;
          ev.stopPropagation();
          ev.preventDefault();
        };
      }
      window.addEventListener("pointerdown", this._onOutsideClick, true);
      window.addEventListener("keydown", this._onMenuEscape, true);
    }

    disconnectedCallback() {
      window.removeEventListener("pointerdown", this._onOutsideClick, true);
      window.removeEventListener("keydown", this._onMenuEscape, true);
      this._dropViewVars();
    }

    // A theme set on a view stays on that view: a colour written as
    // var(--my-blue) resolves on the dashboard, where the card is inside the
    // view, and not in this dialog, which hangs off home-assistant itself.
    // Every variable the config names is read off the live view and set on
    // the dialog around the preview and on this form, only where the dialog
    // has no value of its own, and taken away again when the config stops
    // naming it or the dialog closes.
    _carryViewVars() {
      const names = new Set();
      for (const value of Object.values(this._config || {})) {
        if (typeof value !== "string") continue;
        for (const m of value.matchAll(/var\(\s*(--[\w-]+)/g)) names.add(m[1]);
      }
      const carried = this._carriedVars || (this._carriedVars = new Map());
      for (const [name, holders] of carried) {
        if (names.has(name)) continue;
        holders.forEach((el) => el.style.removeProperty(name));
        carried.delete(name);
      }
      const view = names.size ? findBelow(document.querySelector("home-assistant"), "hui-view") : null;
      if (!view) return;
      const viewStyle = getComputedStyle(view);
      const targets = this._viewVarTargets();
      for (const name of names) {
        const value = viewStyle.getPropertyValue(name).trim();
        if (!value) continue;
        const holders = carried.get(name) || [];
        for (const el of targets) {
          if (!holders.includes(el)) {
            if (getComputedStyle(el).getPropertyValue(name).trim()) continue;
            holders.push(el);
          }
          el.style.setProperty(name, value);
        }
        if (holders.length) carried.set(name, holders);
      }
    }

    _dropViewVars() {
      for (const [name, holders] of this._carriedVars || []) {
        holders.forEach((el) => el.style.removeProperty(name));
      }
      this._carriedVars = null;
    }

    // This form and the dialog that holds the preview: the nearest element
    // this form sits under with a hui-card in its shadow root, short of
    // home-assistant. The dialog rather than the hui-card itself, because
    // the dialog builds its preview afresh on every change to the config.
    _viewVarTargets() {
      const targets = [this];
      const nextUp = (node) => node.getRootNode() && node.getRootNode().host;
      for (let host = nextUp(this); host && host.localName !== "home-assistant"; host = nextUp(host)) {
        if (findBelow(host, "hui-card")) {
          targets.push(host);
          break;
        }
      }
      return targets;
    }

    // Closes every open colour menu except the one the event happened
    // inside, and says whether it closed anything.
    _closeMenus(path) {
      if (!this.shadowRoot) return false;
      let closed = false;
      for (const menu of this.shadowRoot.querySelectorAll(".preset-menu")) {
        if (menu.hidden || path.includes(menu.parentElement)) continue;
        menu.hidden = true;
        closed = true;
      }
      return closed;
    }

    // Accordion: opening one panel closes the other, as in Annuals. Both start
    // closed, so the form opens as two lines rather than a wall of fields.
    _toggleSuper(key) {
      this.shadowRoot.querySelectorAll(".super-panel").forEach((panel) => {
        panel.classList.toggle(
          "open",
          panel.dataset.super === key && !panel.classList.contains("open")
        );
      });
      // Remembered on the element, not only in the DOM: the form is built
      // again by a new version of this file taking the element over, and
      // that puts it back the way it was.
      const open = this.shadowRoot.querySelector(".super-panel.open");
      this._openSuper = open ? open.dataset.super : null;
    }

    _selectTab(superKey, groupKey) {
      this._activeTabs = { ...(this._activeTabs || {}), [superKey]: groupKey };
      const panel = this.shadowRoot.querySelector(`.super-panel[data-super="${superKey}"]`);
      if (!panel) return;
      panel.querySelectorAll(".tab").forEach((tab) => {
        tab.classList.toggle("active", tab.dataset.key === groupKey);
      });
      panel.querySelectorAll(".group-body").forEach((body) => {
        body.hidden = body.dataset.group !== groupKey;
      });
    }

    _groupText(key, str) {
      return {
        general: str.edGroupGeneral,
        content: str.edGroupContent,
        look: str.edGroupGeneral,
        fonts: str.edGroupFonts,
        symbols: str.edGroupSymbols,
      }[key];
    }

    _hasFocus(el) {
      return !!el && this.shadowRoot.activeElement === el;
    }

    // Annuals' own row: label line with its "i", then the control inside a
    // .field-input-row.
    _fieldRow(label, tooltip, inner, sub) {
      const row = document.createElement("div");
      row.className = sub ? "field-row sub-field-row" : "field-row";
      // No "i" where there is nothing to say: an anchor with an empty tooltip
      // still draws its icon and opens an empty box on hover.
      row.innerHTML = `
        <div class="field-label">
          <span class="label-text"></span>
          ${tooltip
            ? `<span class="tooltip-anchor" data-tooltip="">
                 <ha-icon icon="mdi:information-outline"></ha-icon>
               </span>`
            : ""}
        </div>
        <div class="field-input-row"></div>`;
      row.querySelector(".label-text").textContent = label;
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.dataset.tooltip = tooltip;
      if (inner) row.querySelector(".field-input-row").appendChild(inner);
      return row;
    }

    // Names the indented block below it and carries no control of its own -
    // the heading a design block gets in Annuals. Here it doubles as the
    // block's own handle. `collapsible` false gives a plain heading.
    _groupLabelRow(label, tooltip, collapsible = true) {
      const row = this._fieldRow(label, tooltip, null);
      row.classList.add("group-label-row");
      row.querySelector(".field-input-row").remove();
      if (!collapsible) {
        row.classList.add("plain-label-row");
        return row;
      }

      const chevron = document.createElement("ha-icon");
      chevron.className = "design-chevron";
      chevron.icon = "mdi:chevron-down";
      row.querySelector(".field-label").appendChild(chevron);

      row.tabIndex = 0;
      row.setAttribute("role", "button");
      // Reading the "i" must not fold the block away underneath the cursor.
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.addEventListener("click", (ev) => ev.stopPropagation());
      const toggle = () => {
        const block = row.closest(".design-element");
        if (!block) return;
        const open = !block.classList.contains("open");
        // One at a time, the way the two big panels above already behave.
        block.parentElement.querySelectorAll(".design-element").forEach((el) => {
          el.classList.toggle("open", el === block && open);
          const head = el.querySelector(".group-label-row");
          if (head) head.setAttribute("aria-expanded", el === block && open ? "true" : "false");
        });
      };
      row.addEventListener("click", toggle);
      row.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        toggle();
      });
      row.setAttribute("aria-expanded", "false");
      return row;
    }

    _textInput(key, placeholder) {
      const input = document.createElement("input");
      input.type = "text";
      input.dataset.field = key;
      input.placeholder = placeholder || "";
      input.addEventListener("input", () => this._set(key, input.value));
      return input;
    }

    _numberInput(key, min, max) {
      const input = document.createElement("input");
      input.type = "number";
      input.dataset.field = key;
      input.min = min;
      input.max = max;
      input.addEventListener("input", () => {
        const value = Number.parseInt(input.value, 10);
        // Emptied, the field means the default - which is not written to
        // the YAML. It used to store the field's minimum: a cleared opacity
        // made the background or the lines invisible.
        const base = defaultsFor(this._config.layout);
        this._set(key, Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : key in base ? base[key] : min);
      });
      return input;
    }

    _select(key, options) {
      const select = document.createElement("select");
      select.dataset.field = key;
      for (const option of options) {
        const el = document.createElement("option");
        el.value = option.value;
        el.textContent = option.label;
        select.appendChild(el);
      }
      select.addEventListener("change", () => this._set(key, select.value));
      return select;
    }

    // Only where a plain input cannot do the job - picking the entry or a
    // symbol needs Home Assistant's own picker.
    _picker(key, selector) {
      const control = document.createElement("ha-selector");
      control.selector = selector;
      control.dataset.key = key;
      // Every option here is optional; without this the pickers draw the
      // asterisk that means "you have to fill this in".
      control.required = false;
      control.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._set(key, ev.detail.value);
      });
      return control;
    }

    // A switch with its label beside it, as in the Annuals editor. `invert`
    // drives a "Hide" switch off a "show" config key.
    _toggleRow(key, label, tooltip, invert) {
      const row = document.createElement("div");
      row.className = "toggle-row";
      row.innerHTML = `
        <label class="toggle">
          <input type="checkbox" data-toggle="${key}"${invert ? ' data-invert="1"' : ""}>
          <span class="track"></span>
        </label>
        <span class="toggle-label"></span>
        ${tooltip
          ? `<span class="tooltip-anchor" data-tooltip="">
               <ha-icon icon="mdi:information-outline"></ha-icon>
             </span>`
          : ""}`;
      row.querySelector(".toggle-label").textContent = label;
      const anchor = row.querySelector(".tooltip-anchor");
      if (anchor) anchor.dataset.tooltip = tooltip;
      row.querySelector("input").addEventListener("change", (ev) =>
        this._set(key, invert ? !ev.target.checked : ev.target.checked)
      );
      return row;
    }

    // A switch that rides on another row's label line instead of taking a
    // row of its own, right aligned.
    _inlineToggle(key, label, tooltip, invert) {
      const group = this._toggleRow(key, label, tooltip, invert);
      group.className = "toggle-group inline-toggle";
      return group;
    }

    // A number with its unit written inside the field.
    _unitRow(key, label, tooltip, min, max, unit, sub) {
      const wrap = document.createElement("div");
      wrap.className = "unit-input-wrap";
      wrap.appendChild(this._numberInput(key, min, max));
      const suffix = document.createElement("span");
      suffix.className = "unit-suffix";
      suffix.textContent = unit;
      wrap.appendChild(suffix);
      return this._fieldRow(label, tooltip, wrap, sub);
    }

    // The card's own background: a switch, a colour, an image with an upload
    // and a preview, how that image meets the edges, and how much of both
    // comes through. Wearing the same collapsible block as the design
    // elements so it folds with its neighbours.
    _backgroundBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "card_background";
      block.appendChild(this._groupLabelRow(str.edElCardBg, str.edElCardBgHelp));

      const on = this._toggleRow("card_background", str.edCardBgEnable, str.edCardBgEnableHelp);
      on.classList.add("sub-field-row", "sub-toggle-row");
      block.appendChild(on);

      // Everything below the switch describes a background that is not being
      // drawn until it is on, so it waits until then. Kept in the DOM rather
      // than rebuilt, so the wiring survives being switched off and on.
      const wanted = [];
      const add = (row) => { wanted.push(row); block.appendChild(row); };
      add(this._colorRow("card_background_color", str.edCardBgColor, str.edCardBgColorHelp, str));

      const image = this._textInput("card_background_image", str.edCardBgImagePlaceholder);
      const upload = document.createElement("button");
      upload.type = "button";
      upload.className = "upload-btn";
      upload.title = str.edCardBgUpload;
      upload.innerHTML = `<ha-icon icon="mdi:upload"></ha-icon>`;
      const imageRow = this._fieldRow(str.edCardBgImage, str.edCardBgImageHelp, image, true);
      imageRow.querySelector(".field-input-row").appendChild(upload);
      const preview = document.createElement("div");
      preview.className = "bg-image-preview";
      preview.dataset.bgPreview = "";
      preview.hidden = true;
      preview.innerHTML = `<img alt=""><button type="button" class="bg-image-clear"
        title="${escapeHtml(str.edCardBgClear)}"><ha-icon icon="mdi:close"></ha-icon></button>`;
      imageRow.appendChild(preview);
      add(imageRow);

      add(this._fieldRow(str.edCardBgSize, str.edCardBgSizeHelp,
        this._select("card_background_size", [
          { value: "cover", label: str.bgSizeCover },
          { value: "contain", label: str.bgSizeContain },
          { value: "auto", label: str.bgSizeAuto },
          { value: "repeat", label: str.bgSizeRepeat },
        ]), true));

      add(this._unitRow("card_background_opacity", str.edCardBgOpacity, str.edCardBgOpacityHelp, 0, 100, "%", true));

      for (const row of wanted) row.dataset.withCardBg = "";

      // Uploads go through Home Assistant's own image endpoint - the one its
      // dashboard and area pickers use - so what comes back is an ordinary
      // /api/image/serve URL that the text field can hold like any other.
      const setImage = (value) => {
        this._set("card_background_image", value);
        // Picking an image is the clearest way of saying it should be shown.
        if (value && this._config.card_background !== true) this._set("card_background", true);
        this._syncValues();
      };
      upload.addEventListener("click", () => this._uploadBackground(setImage));
      preview.querySelector(".bg-image-clear").addEventListener("click", () => setImage(""));
      return block;
    }

    // The file input is created on document.body rather than kept in this
    // shadow root: inside the dialog, the native file picker handing focus
    // back is read as a click outside it, and the whole editor closes before
    // the pick is even delivered.
    async _uploadBackground(setImage) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.style.cssText = "position: fixed; opacity: 0; pointer-events: none";
      document.body.appendChild(input);
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        input.remove();
        if (!file || !this._hass) return;
        const body = new FormData();
        body.append("file", file);
        try {
          const response = await fetch("/api/image/upload", {
            method: "POST",
            headers: { Authorization: `Bearer ${this._hass.auth.data.access_token}` },
            body,
          });
          if (!response.ok) throw new Error(`upload failed: ${response.status}`);
          const result = await response.json();
          setImage(`/api/image/serve/${result.id}/original`);
        } catch (err) {
          console.error(`${CARD_TAG}: background image upload failed`, err);
        }
      });
      input.click();
    }

    // Preset dropdown, free-text field and native colour square, in that
    // order - Annuals' colour row exactly.
    _colorRow(key, label, tooltip, str) {
      const row = this._fieldRow(label, tooltip, null, true);
      const slot = row.querySelector(".field-input-row");
      slot.innerHTML = `
        <div class="preset-select" data-preset-for="${key}">
          <button type="button" class="preset-btn">
            <span class="preset-swatch"></span>
            <span class="preset-name"></span>
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          <div class="preset-menu" hidden></div>
        </div>
        <input type="text" data-color-text="${key}">
        <input type="color" data-color="${key}">`;

      const menu = slot.querySelector(".preset-menu");
      for (const preset of PRESET_COLORS) {
        const item = document.createElement("div");
        item.className = "preset-item";
        item.innerHTML = `<span class="preset-swatch"></span><span class="preset-item-name"></span>`;
        const swatch = item.querySelector(".preset-swatch");
        swatch.style.background = preset.value || "transparent";
        if (!preset.value) swatch.style.boxShadow = "inset 0 0 0 2px var(--divider-color, #ccc)";
        item.querySelector(".preset-item-name").textContent = str[preset.labelKey] || preset.key;
        item.addEventListener("click", () => {
          this._set(key, preset.value);
          menu.hidden = true;
        });
        menu.appendChild(item);
      }

      const select = slot.querySelector(".preset-select");
      select.querySelector(".preset-btn").addEventListener("click", (ev) => {
        ev.stopPropagation();
        const isOpen = !menu.hidden;
        this.shadowRoot.querySelectorAll(".preset-menu").forEach((m) => (m.hidden = true));
        if (!isOpen) {
          // The edit dialog clips this menu well before the browser viewport
          // does, and its scrolling box is not always one the menu can find by
          // walking up - so measure against everything that really clips it,
          // the box the tooltips use, on every open. Whichever side has more
          // room wins, and the menu is capped to that room.
          const rect = select.getBoundingClientRect();
          const box = this._clipRect(select, false);
          const below = box.bottom - rect.bottom - 8;
          const above = rect.top - box.top - 8;
          const up = above > below;
          menu.classList.toggle("menu-up", up);
          menu.style.maxHeight = `${Math.max(96, Math.min(260, up ? above : below))}px`;
        }
        menu.hidden = isOpen;
      });

      const textInput = slot.querySelector(`input[data-color-text="${key}"]`);
      const colorInput = slot.querySelector(`input[data-color="${key}"]`);
      textInput.placeholder = str.edColorPlaceholder;
      textInput.addEventListener("input", () => this._set(key, textInput.value));
      colorInput.addEventListener("input", () => this._set(key, colorInput.value));
      return row;
    }

    // Size field with Bold/Italic/Uppercase/Underline beside it, then letter
    // spacing on its own indented line underneath.
    _fontRows(key, label, tooltip, str) {
      const rows = document.createElement("div");
      const row = this._fieldRow(label, tooltip, null, true);
      const slot = row.querySelector(".field-input-row");

      const size = document.createElement("input");
      size.type = "text";
      size.dataset.field = `${key}_font_size`;
      size.placeholder = str.edFontPlaceholder;
      size.addEventListener("input", () => this._set(`${key}_font_size`, size.value));
      slot.appendChild(size);

      const toggles = document.createElement("div");
      toggles.className = "field-toggles";
      for (const [attr, text] of [
        ["bold", str.edBold],
        ["italic", str.edItalic],
        ["uppercase", str.edUppercase],
        ["underline", str.edUnderline],
      ]) {
        const group = document.createElement("div");
        group.className = "toggle-group";
        group.innerHTML = `
          <label class="toggle">
            <input type="checkbox" data-toggle="${key}_${attr}">
            <span class="track"></span>
          </label>
          <span class="toggle-label toggle-label-${attr}"></span>`;
        group.querySelector(".toggle-label").textContent = text;
        group.querySelector("input").addEventListener("change", (ev) =>
          this._set(`${key}_${attr}`, ev.target.checked)
        );
        toggles.appendChild(group);
      }
      slot.appendChild(toggles);
      rows.appendChild(row);

      const spacing = this._fieldRow(
        str.edLetterSpacing,
        str.edLetterSpacingHelp,
        this._textInput(`${key}_letter_spacing`, str.edLetterSpacingPlaceholder),
        true
      );
      spacing.classList.add("sub-field-row-nested");
      rows.appendChild(spacing);
      return rows;
    }

    // One element's block under Layout -> Design: its own heading, then the
    // symbol where it has one, colour, font and letter spacing indented
    // beneath it. Hidden as a whole when the card does not draw the element.
    _designElement(prefix, el, str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = prefix;
      block.appendChild(this._groupLabelRow(str[el.label], str[el.help]));
      if (el.icon) {
        block.appendChild(
          this._fieldRow(str[el.icon.label], str[el.icon.help], this._picker(el.icon.key, { icon: {} }), true)
        );
      }
      if (!el.noColor) {
        block.appendChild(this._colorRow(`${prefix}_color`, str.edColor, str[el.colorHelp], str));
      }
      if (!el.noFont) {
        block.appendChild(this._fontRows(prefix, str.edFont, str[el.fontHelp], str));
      }
      return block;
    }

    // The three state colours and Tibber's own, in a collapsible block of
    // their own, like the card background.
    _statusBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "status";
      block.appendChild(this._groupLabelRow(str.edElStatus, str.edElStatusHelp));
      block.appendChild(this._colorRow("color_ok", str.edColorOk, str.edColorOkHelp, str));
      block.appendChild(this._colorRow("color_warn", str.edColorWarn, str.edColorWarnHelp, str));
      block.appendChild(this._colorRow("color_bad", str.edColorBad, str.edColorBadHelp, str));
      block.appendChild(this._colorRow("color_unknown", str.edColorUnknown, str.edColorUnknownHelp, str));
      return block;
    }

    // The Tibber symbol: which symbol, and its colour - Tibber's turquoise
    // unless set.
    _symbolBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "symbol";
      block.appendChild(this._groupLabelRow(str.edElSymbol, str.edElSymbolHelp));
      block.appendChild(this._fieldRow(str.edIcon, str.edIconHelp, this._picker("icon", { icon: {} }), true));
      block.appendChild(this._colorRow("color_brand", str.edColorBrand, str.edColorBrandHelp, str));
      block.appendChild(this._fieldRow(str.edSymbolSize, str.edSymbolSizeHelp, this._textInput("icon_size", str.edFontPlaceholder), true));
      return block;
    }

    // The status pill's texts, one per state of the Status sensor, each
    // named the way the sensor names it and showing the card's own text -
    // with {value} and {time} where the figures go - until one is typed.
    _pillTextsBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "pill_texts";
      block.appendChild(this._groupLabelRow(str.edPillTexts, str.edPillTextsHelp));
      const hass = this._hass;
      for (const state of PILL_STATES) {
        const key = `component.${DOMAIN}.entity.sensor.status.state.${state}`;
        const name = (hass && hass.localize && hass.localize(key)) || state;
        const hint = pillDefault(str, state, { value: "{value}", time: "{time}" });
        const row = this._fieldRow(name, str.edPillTextHelp, this._textInput(`pill_text_${state}`, hint), true);
        row.dataset.pillState = state;
        block.appendChild(row);
      }
      return block;
    }

    // The refresh button: its symbol, colour and size.
    _refreshBlock(str) {
      const block = document.createElement("div");
      block.className = "design-element";
      block.dataset.design = "refresh";
      block.appendChild(this._groupLabelRow(str.edElRefresh, str.edElRefreshHelp));
      block.appendChild(this._fieldRow(str.edIcon, str.edRefreshIconHelp, this._picker("refresh_icon", { icon: {} }), true));
      block.appendChild(this._colorRow("refresh_icon_color", str.edSymbolColor, str.edRefreshColorHelp, str));
      block.appendChild(this._fieldRow(str.edSymbolSize, str.edSymbolSizeHelp, this._textInput("refresh_icon_size", str.edFontPlaceholder), true));
      return block;
    }

    // The symbols along the route: the internet one, and for Wi-Fi, the
    // radio link and the battery one per range of the integration's
    // thresholds, each with a default the picker shows.
    _routeSymbolBlocks(str) {
      const blocks = [];
      const internet = document.createElement("div");
      internet.className = "design-element";
      internet.dataset.design = "sym_internet";
      internet.appendChild(this._groupLabelRow(str.edElInternet, str.edElInternetHelp));
      // One state: its symbol on the state's own row, and its colour and
      // size indented beneath, as one group the editor hides together.
      const stateRows = (kind, state, label, help) => {
        const key = `${kind}_icon_${state}`;
        const group = document.createElement("div");
        group.className = "symbol-state";
        group.appendChild(this._fieldRow(label, help, this._picker(key, { icon: {} }), true));
        const color = this._colorRow(`${key}_color`, str.edSymbolColor, str.edSymbolColorHelp, str);
        color.classList.add("sub-field-row-nested");
        group.appendChild(color);
        const size = this._fieldRow(str.edSymbolSize, str.edSymbolSizeHelp, this._textInput(`${key}_size`, str.edFontPlaceholder), true);
        size.classList.add("sub-field-row-nested");
        group.appendChild(size);
        return group;
      };
      const help = str.edStateHelp;
      for (const [state, label] of [["ok", str.edStateConnected], ["bad", str.edStateNotConnected], ["unknown", str.edStateUnknown]]) {
        internet.appendChild(stateRows("internet", state, label, help[`internet_${state}`]));
      }
      blocks.push(internet);
      // Top down: the fixed steps above the warning threshold, the warning
      // and the critical range, then the states without a figure.
      for (const [kind, label, blockHelp] of [
        ["wifi", str.edElWifiSym, str.edElWifiSymHelp],
        ["radio", str.edElRadioSym, str.edElRadioSymHelp],
        ["battery", str.edElBatterySym, str.edElBatterySymHelp],
      ]) {
        const block = document.createElement("div");
        block.className = "design-element";
        block.dataset.design = `sym_${kind}`;
        block.appendChild(this._groupLabelRow(label, blockHelp));
        for (const state of Object.keys(SYMBOL_DEFAULTS[kind])) {
          const match = /^(ok)(\d+)$|^(warn|bad)$/.exec(state);
          if (!match) {
            // No connection, USB power, unknown: no range, a name of their own.
            const name = { off: str.edStateNoConnection, usb: str.edStateUsb, unknown: str.edStateUnknown }[state];
            block.appendChild(stateRows(kind, state, name, help[`${kind}_${state}`]));
            continue;
          }
          const level = match[1] || match[3];
          const step = match[2] || "";
          // The label names the level and, once the thresholds are known,
          // its range - written in by _syncValues.
          const rowHelp = level === "ok" ? str.edIconStepHelp : str.edIconThresholdHelp(str.edThresholdNames[kind][level]);
          const group = stateRows(kind, state, "", rowHelp);
          group.dataset.rangeKind = kind;
          group.dataset.rangeLevel = level;
          group.dataset.rangeStep = step;
          block.appendChild(group);
        }
        blocks.push(block);
      }
      // The connection line: thickness, opacity, a colour per state.
      const line = document.createElement("div");
      line.className = "design-element";
      line.dataset.design = "sym_line";
      line.appendChild(this._groupLabelRow(str.edElLine, str.edElLineHelp));
      line.appendChild(this._unitRow("line_width", str.edLineWidth, str.edLineWidthHelp, 1, 12, "px", true));
      line.appendChild(this._unitRow("line_opacity", str.edLineOpacity, str.edLineOpacityHelp, 0, 100, "%", true));
      for (const [state, label] of LINE_STATES.map((s) => [s, str[LINE_LABELS[s]]])) {
        line.appendChild(this._colorRow(`line_color_${state}`, label, str.edSymbolColorHelp, str));
      }
      blocks.splice(blocks.findIndex((b) => b.dataset.design === "sym_radio") + 1, 0, line);
      // The battery graph's line: thickness, a colour per range.
      const graph = document.createElement("div");
      graph.className = "design-element";
      graph.dataset.design = "sym_graph";
      graph.appendChild(this._groupLabelRow(str.edElGraph, str.edElGraphHelp));
      graph.appendChild(this._unitRow("graph_width", str.edLineWidth, str.edLineWidthHelp, 1, 12, "px", true));
      for (const [state, label] of [["ok", str.edLevelFine], ["warn", str.edLevelLow], ["bad", str.edLevelCritical]]) {
        graph.appendChild(this._colorRow(`graph_color_${state}`, label, str.edSymbolColorHelp, str));
      }
      blocks.splice(blocks.findIndex((b) => b.dataset.design === "sym_battery") + 1, 0, graph);
      // The bridge and the Pulse: the drawing's size in Route and Device,
      // the symbol per state of the light in Minimal.
      for (const [kind, label, blockHelp, names] of [
        ["bridge", str.edElBridgeSym, str.edElBridgeSymHelp, LED],
        ["pulse", str.edElPulseSym, str.edElPulseSymHelp, PULSE],
      ]) {
        const block = document.createElement("div");
        block.className = "design-element";
        block.dataset.design = `sym_${kind}`;
        block.appendChild(this._groupLabelRow(label, blockHelp));
        const size = this._fieldRow(str.edDrawingSize, str.edDrawingSizeHelp, this._textInput(`${kind}_drawing_size`, str.edFontPlaceholder), true);
        size.dataset.formats = "route,device";
        block.appendChild(size);
        for (const state of Object.keys(SYMBOL_DEFAULTS[kind])) {
          const group = stateRows(kind, state, str[names[state].key], help[kind]);
          group.dataset.formats = "minimal";
          block.appendChild(group);
        }
        blocks.push(block);
      }
      return blocks;
    }

    // A heading and the rows that belong under it.
    _contentBlock(label, tooltip, rows) {
      const block = document.createElement("div");
      block.className = "content-block";
      block.appendChild(this._groupLabelRow(label, tooltip, false));
      for (const row of rows) if (row) block.appendChild(row);
      return block;
    }

    _buildGroup(groupKey, str) {
      const body = document.createElement("div");
      body.className = "group-body";
      body.dataset.group = groupKey;
      // A row that belongs under the one above it, shown while that one is on.
      const indented = (row, flag) => {
        row.classList.add("sub-field-row", "sub-toggle-row");
        if (flag) row.dataset[flag] = "";
        return row;
      };
      // A row that means something only in some formats, and - for a row
      // under another - only while that one is on.
      const only = (row, formats, flag) => {
        row.dataset.formats = formats;
        if (flag) {
          row.classList.add("sub-field-row");
          row.dataset[flag] = "";
        }
        return row;
      };

      if (groupKey === "general") {
        // First, because it decides whose bridge this is before anything
        // else decides how it is shown.
        body.appendChild(
          this._fieldRow(str.edEntry, str.edEntryHelp,
            this._picker("entry", { config_entry: { integration: DOMAIN } }))
        );
        body.appendChild(
          this._fieldRow(str.edLayout, str.edLayoutHelp,
            this._select("layout", [
              { value: "route", label: str.layoutRoute },
              { value: "device", label: str.layoutDevice },
              { value: "minimal", label: str.layoutMinimal },
            ]))
        );
        // The title line, left to right: the Tibber symbol - and under it
        // what a click on it does, while it is shown - the title, the
        // subtitle, the status pill, the refresh button.
        body.appendChild(this._toggleRow("show_icon", str.edShowIcon, str.edShowIconHelp));
        body.appendChild(indented(this._toggleRow("open_bridge_ui", str.edOpenUi, str.edOpenUiHelp), "withIcon"));
        // "Hide" sits on the title's own label line rather than on a row of
        // its own: it is the same setting, saying that whatever the field
        // below holds is not to be drawn. Only the title: the rest of the
        // line keeps its own switches.
        const titleRow = this._fieldRow(
          str.edTitle, str.edTitleHelp, this._textInput("title", str.title)
        );
        titleRow
          .querySelector(".field-label")
          .appendChild(
            this._inlineToggle("show_title", str.edHideTitle, str.edHideTitleHelp, true)
          );
        body.appendChild(titleRow);
        body.appendChild(only(this._toggleRow("show_subline", str.edShowSubline, str.edShowSublineHelp), "route,device"));
        body.appendChild(only(this._toggleRow("show_pill", str.edShowPill, str.edShowPillHelp), "route,device"));
        body.appendChild(this._toggleRow("show_refresh", str.edShowRefresh, str.edShowRefreshHelp));
        // Home Assistant's own action picker, as in TomTom, so the card
        // offers what every other card offers, down to the wording.
        body.appendChild(this._fieldRow(str.edTapAction, str.edTapActionHelp,
          this._picker("tap_action", {
            // No "toggle": it would want an entity to switch, and the card
            // has only sensors of its own.
            ui_action: { actions: ["more-info", "navigate", "url", "perform-action", "none"] },
          })));
      }

      if (groupKey === "content") {
        // Route and Minimal: the five parts of the route. Device: the two
        // devices. Then what each format can add.
        body.appendChild(only(
          this._contentBlock(str.edBlockRoute, str.edBlockRouteHelp, [
            this._toggleRow("show_internet", str.edShowInternet, str.edShowInternetHelp),
            this._toggleRow("show_wifi", str.edShowWifi, str.edShowWifiHelp),
            this._toggleRow("show_bridge", str.edRouteBridge, str.edRouteBridgeHelp),
            this._toggleRow("show_radio", str.edShowRadio, str.edShowRadioHelp),
            this._toggleRow("show_pulse", str.edRoutePulse, str.edRoutePulseHelp),
          ]),
          "route,minimal"
        ));
        body.appendChild(only(
          this._contentBlock(str.edBlockDevices, str.edBlockDevicesHelp, [
            this._toggleRow("show_bridge", str.edShowBridge, str.edShowBridgeHelp),
            this._toggleRow("show_pulse", str.edShowPulse, str.edShowPulseHelp),
          ]),
          "device"
        ));
        body.appendChild(
          this._contentBlock(str.edBlockShow, str.edBlockShowHelp, [
            this._toggleRow("show_captions", str.edShowCaptions, str.edShowCaptionsHelp),
            only(this._toggleRow("show_texts", str.edShowTexts, str.edShowTextsHelp), "route,device"),
            only(this._toggleRow("show_status", str.edShowStatus, str.edShowStatusHelp), "route,device"),
            only(this._toggleRow("show_battery", str.edShowBattery, str.edShowBatteryHelp), "route,device"),
            only(this._toggleRow("show_details", str.edShowDetails, str.edShowDetailsHelp), "route,device"),
          ])
        );
        body.appendChild(this._pillTextsBlock(str));
      }

      if (groupKey === "look") {
        body.appendChild(this._backgroundBlock(str));
        body.appendChild(this._statusBlock(str));
      }

      if (groupKey === "fonts") {
        for (const prefix of DESIGN_ORDER) {
          body.appendChild(this._designElement(prefix, DESIGN_ELEMENTS[prefix], str));
        }
      }

      if (groupKey === "symbols") {
        body.appendChild(this._symbolBlock(str));
        body.appendChild(this._refreshBlock(str));
        for (const block of this._routeSymbolBlocks(str)) body.appendChild(block);
      }
      return body;
    }

    // Two of the integration's thresholds - the upper one first - as its
    // number entities say, for the entry this card shows; the defaults until
    // they can be read.
    _optionRange(upperKey, lowerKey, upperDefault, lowerDefault) {
      const read = (key, fallback) => {
        const hass = this._hass;
        const entryId = this._config && this._config.entry;
        for (const entity of Object.values((hass && hass.entities) || {})) {
          if (entity.platform !== DOMAIN || entity.translation_key !== key) continue;
          if (!String(entity.entity_id).startsWith("number.")) continue;
          if (entryId) {
            const device = ((hass && hass.devices) || {})[entity.device_id];
            if (!device || device.config_entry_id !== entryId && !(device.config_entries || []).includes(entryId)) continue;
          }
          const value = Number((hass.states[entity.entity_id] || {}).state);
          return Number.isFinite(value) ? value : fallback;
        }
        return fallback;
      };
      return { upper: read(upperKey, upperDefault), lower: read(lowerKey, lowerDefault) };
    }

    _render() {
      if (!this._hass || !this._config) return;
      const str = t(this._hass);

      if (!this.shadowRoot) this.attachShadow({ mode: "open" });

      if (!this.shadowRoot.querySelector(".super-panel")) {
        // What was open before, if this is a rebuild: see _toggleSuper.
        const openSuper = this._openSuper || null;
        const activeTabs = { ...(this._activeTabs || {}) };
        this.shadowRoot.innerHTML = `<style>${EDITOR_STYLE}</style>`;
        for (const superGroup of SUPER_GROUPS) {
          const panel = document.createElement("div");
          panel.className = "super-panel";
          panel.dataset.super = superGroup.key;
          panel.innerHTML = `
            <div class="super-header">
              <div class="super-icon"><ha-icon icon="${superGroup.icon}"></ha-icon></div>
              <div class="super-text">
                <span class="super-title"></span>
                <span class="super-subtitle"></span>
              </div>
              <ha-icon class="super-chevron" icon="mdi:chevron-down"></ha-icon>
            </div>
            <div class="super-body">
              <div class="tabs"></div>
              <div class="super-content"></div>
            </div>`;
          panel.querySelector(".super-title").textContent =
            superGroup.key === "settings" ? str.edPanelSettings : str.edPanelLayout;
          panel.querySelector(".super-subtitle").textContent =
            superGroup.key === "settings" ? str.edPanelSettingsDesc : str.edPanelLayoutDesc;
          panel
            .querySelector(".super-header")
            .addEventListener("click", () => this._toggleSuper(superGroup.key));

          const tabsEl = panel.querySelector(".tabs");
          const contentEl = panel.querySelector(".super-content");
          for (const groupKey of superGroup.groups) {
            const group = GROUPS.find((g) => g.key === groupKey);
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tab";
            btn.dataset.key = groupKey;
            btn.innerHTML = `<ha-icon icon="${group.icon}"></ha-icon><span></span>`;
            btn.querySelector("span").textContent = this._groupText(groupKey, str);
            btn.addEventListener("click", () => this._selectTab(superGroup.key, groupKey));
            tabsEl.appendChild(btn);
            contentEl.appendChild(this._buildGroup(groupKey, str));
          }
          this.shadowRoot.appendChild(panel);
          this._selectTab(superGroup.key, superGroup.groups[0]);
        }
        for (const [superKey, groupKey] of Object.entries(activeTabs)) this._selectTab(superKey, groupKey);
        if (openSuper) {
          const panel = this.shadowRoot.querySelector(`.super-panel[data-super="${openSuper}"]`);
          if (panel) panel.classList.add("open");
          this._openSuper = openSuper;
        }
      }

      this._prepareTooltips();
      this._syncValues();
    }

    // Every "i" carries its text in a real element, floating above the icon
    // on hover - the Annuals editor's tooltip. An element rather than a
    // ::after so that it can be measured and placed: _placeTooltip below
    // puts it where nothing cuts it.
    _prepareTooltips() {
      for (const anchor of this.shadowRoot.querySelectorAll(".tooltip-anchor")) {
        let tip = anchor.querySelector(".tip");
        if (!tip) {
          tip = document.createElement("span");
          tip.className = "tip";
          anchor.appendChild(tip);
          anchor.addEventListener("pointerenter", () => this._placeTooltip(anchor));
        }
        tip.textContent = anchor.dataset.tooltip || "";
      }
    }

    // Keeps the tooltip inside the editor's own column.
    //
    // The column, not the dialog: the dialog is twice as wide because the card
    // preview sits beside the form, so a tooltip can be well inside the dialog
    // and still lie across the preview. That is what a check against the
    // dialog missed.
    //
    // And inside everything that clips it top to bottom (see _clipRect): below
    // the icon when there is no room above it, which is where a long tooltip
    // on a row near the top of the dialog's form column used to lose its
    // first lines.
    //
    // Overlapping the rows behind it is not a fault - it is what a floating
    // tooltip does, in Annuals as here. Being cut off is.
    _placeTooltip(anchor) {
      let tip = anchor.querySelector(".tip");
      if (!tip) {
        tip = document.createElement("span");
        tip.className = "tip";
        anchor.appendChild(tip);
      }
      tip.textContent = anchor.dataset.tooltip || "";
      // Put at 0,0 first: where that lands on screen is the corner of the
      // box a fixed element is placed in - the window, or a transformed
      // ancestor - and the offsets below are measured from it.
      tip.style.left = "0px";
      tip.style.top = "0px";
      const origin = tip.getBoundingClientRect();
      const width = origin.width;
      const height = origin.height;
      const icon = anchor.getBoundingClientRect();
      const pane = this.getBoundingClientRect();
      const box = this._clipRect(anchor);
      // Inside the editor's own column - the dialog is twice as wide, with
      // the preview beside the form - and inside whatever clips a fixed box.
      const minX = Math.max(pane.left, box.left) + 4;
      const maxX = Math.min(pane.right, box.right) - 4 - width;
      let x = icon.left;
      if (x > maxX) x = icon.right - width;
      x = Math.max(minX, Math.min(x, maxX));
      // Above the icon; below it when there is no room above; and when
      // neither side has the room, the side that cuts less.
      const minY = box.top + 4;
      const maxY = box.bottom - 4 - height;
      let y = icon.top - 6 - height;
      if (y < minY) {
        y = icon.bottom + 6;
        if (y > maxY) y = Math.max(minY, Math.min(icon.top - 6 - height, maxY));
      }
      tip.style.left = `${x - origin.left}px`;
      tip.style.top = `${y - origin.top}px`;
      // Not shown while the icon itself is scrolled out of sight: a fixed
      // box would otherwise go on floating where its row used to be.
      const seen = this._clipRect(anchor, false);
      const iconSeen = icon.bottom > seen.top && icon.top < seen.bottom && icon.right > seen.left && icon.left < seen.right;
      tip.style.visibility = iconSeen ? "" : "hidden";
      this._followTooltip(anchor, icon);
    }

    // A fixed box does not move with the row it belongs to, so while the
    // pointer rests on the icon - or, on a touch screen, until the next tap
    // elsewhere, which is how long a tap keeps it hovered - it is placed
    // again on every frame the icon has moved in: scrolling the form takes
    // the tooltip along, and out of sight with the icon. One follower at a
    // time; hovering the next icon hands over to it. It ends once the icon
    // is no longer hovered - but only after it has been: iOS reports the
    // touch before the finger lifts and applies :hover only afterwards, so
    // a second is allowed for that to happen.
    _followTooltip(anchor, rect) {
      if (this._tipFollowing === anchor) return;
      this._tipFollowing = anchor;
      let last = rect;
      let hovered = false;
      const started = performance.now();
      const step = () => {
        if (this._tipFollowing !== anchor) return;
        const onIcon = anchor.isConnected && anchor.matches(":hover");
        if (onIcon) hovered = true;
        if (!anchor.isConnected || (!onIcon && (hovered || performance.now() - started > 1000))) {
          this._tipFollowing = null;
          return;
        }
        if (!onIcon) {
          requestAnimationFrame(step);
          return;
        }
        const now = anchor.getBoundingClientRect();
        if (now.top !== last.top || now.left !== last.left) {
          last = now;
          this._placeTooltip(anchor);
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    // The area a fixed tooltip can be seen in: the window, narrowed by the
    // ancestor it is fixed to and every ancestor of that one which clips
    // its content. The scrolling areas below that ancestor - the form
    // column, the dialog body - do not clip a fixed box, which is the point
    // of it (see _placeTooltip). An ancestor becomes the box a fixed
    // element is placed in when it has a transform, a filter or paint
    // containment - the edit dialog has one - and without any such
    // ancestor the window alone is the bound. The walk follows the rendered
    // tree, through the slot an element is shown in before its parent: the
    // dialog slots the form column into its own shadow DOM.
    //
    // With fixed set to false, the area the icon itself can be seen in
    // instead: every clipping ancestor counts, the scrolling ones included.
    _clipRect(from, fixed = true) {
      const nextUp = (node) =>
        node.assignedSlot || node.parentElement || (node.getRootNode() && node.getRootNode().host) || null;
      const holdsFixed = (style) =>
        style.transform !== "none" ||
        style.perspective !== "none" ||
        style.filter !== "none" ||
        (style.backdropFilter && style.backdropFilter !== "none") ||
        (style.translate && style.translate !== "none") ||
        (style.scale && style.scale !== "none") ||
        (style.rotate && style.rotate !== "none") ||
        /transform|perspective|filter/.test(style.willChange || "") ||
        /paint|layout|strict|content/.test(style.contain || "") ||
        (style.containerType && style.containerType !== "normal");
      // The layout viewport, the space getBoundingClientRect and a fixed
      // box are measured in - not innerWidth/innerHeight, which on iOS
      // shrink to the visible part of a pinch-zoomed page.
      const root = document.documentElement;
      const box = { top: 0, bottom: root.clientHeight, left: 0, right: root.clientWidth };
      // A box that sits in the viewport rather than in its parents is not
      // clipped by them, whatever their overflow: a fixed box, until an
      // ancestor holds it - and everything above a fixed ancestor, which is
      // the edit dialog. The page under the dialog can be scrolled away
      // (Bubble Card's pop-up editor does that) while the dialog stays in
      // view; <body> is then an overflow-hidden box far above the window,
      // and it must not count, or every tooltip in the dialog is hidden
      // for lying outside it.
      let loose = fixed;
      for (let node = nextUp(from || this); node && node !== root; node = nextUp(node)) {
        const style = getComputedStyle(node);
        if (loose && !holdsFixed(style)) continue;
        loose = false;
        if (style.overflowX !== "visible" || style.overflowY !== "visible") {
          const r = node.getBoundingClientRect();
          box.top = Math.max(box.top, r.top);
          box.bottom = Math.min(box.bottom, r.bottom);
          box.left = Math.max(box.left, r.left);
          box.right = Math.min(box.right, r.right);
        }
        if (style.position === "fixed") loose = true;
      }
      return box;
    }

    // Resolves a theme variable or colour name to the hex the native colour
    // square needs, by probing a span inside this shadow root.
    _resolveToHex(value) {
      if (!value) return null;
      if (/^#[0-9a-fA-F]{6}$/.test(value)) return value;
      const probe = document.createElement("span");
      probe.style.display = "none";
      probe.style.color = value;
      this.shadowRoot.appendChild(probe);
      const rgb = getComputedStyle(probe).color;
      probe.remove();
      const parts = rgb.match(/[\d.]+/g);
      if (!parts || parts.length < 3) return null;
      const hex = (n) =>
        Math.max(0, Math.min(255, Math.round(Number(n)))).toString(16).padStart(2, "0");
      return `#${hex(parts[0])}${hex(parts[1])}${hex(parts[2])}`;
    }

    _syncColorRow(key, value, fallback, str) {
      const textInput = this.shadowRoot.querySelector(`input[data-color-text="${key}"]`);
      const colorInput = this.shadowRoot.querySelector(`input[data-color="${key}"]`);
      if (!colorInput) return;
      if (!this._hasFocus(textInput)) textInput.value = value;
      // A fallback of null: the status decides the colour, so an empty
      // field previews nothing rather than one state's colour.
      colorInput.value = this._resolveToHex(value || fallback || "") || "#ffffff";
      colorInput.classList.toggle("unset", !value && fallback === null);

      const select = this.shadowRoot.querySelector(`.preset-select[data-preset-for="${key}"]`);
      const preset = PRESET_COLORS.find((p) => p.value === value);
      const swatch = select.querySelector(".preset-btn .preset-swatch");
      swatch.style.background = value || "transparent";
      swatch.style.boxShadow = value
        ? "inset 0 0 0 1px rgba(0, 0, 0, 0.15)"
        : "inset 0 0 0 2px var(--divider-color, #ccc)";
      select.querySelector(".preset-name").textContent = preset
        ? str[preset.labelKey]
        : str.presetCustom;
    }

    // Values are pushed into the already-built controls rather than the form
    // being rebuilt: rebuilding would close whichever panel is open and drop
    // the focus out of the field being typed into.
    _syncValues() {
      if (!this.shadowRoot || !this._config) return;
      const str = t(this._hass);
      const config = this._config;
      this._carryViewVars();
      this.shadowRoot.querySelectorAll("ha-selector").forEach((el) => {
        el.hass = this._hass;
        const value = config[el.dataset.key];
        if (value !== el.value) el.value = value;
      });
      this.shadowRoot.querySelectorAll("input[data-field], select[data-field]").forEach((el) => {
        const value = config[el.dataset.field];
        const next = value === undefined || value === null ? "" : String(value);
        // A value the dropdown has no entry for - one written by hand in the
        // YAML - is given one, rather than the field falling blank and the
        // next change quietly overwriting what somebody chose.
        if (el.tagName === "SELECT" && next && ![...el.options].some((o) => o.value === next)) {
          const extra = document.createElement("option");
          extra.value = next;
          extra.textContent = next;
          el.appendChild(extra);
        }
        if (el.value !== next && !this._hasFocus(el)) el.value = next;
      });
      this.shadowRoot.querySelectorAll("input[data-toggle]").forEach((el) => {
        const on = config[el.dataset.toggle] === true;
        el.checked = el.dataset.invert ? !on : on;
      });
      // Rows for elements the chosen format does not draw, and rows under a
      // switch that is off, are not shown.
      this.shadowRoot.querySelectorAll("[data-formats], [data-with-icon]").forEach((row) => {
        const formats = row.dataset.formats ? row.dataset.formats.split(",") : null;
        row.hidden =
          (formats && !formats.includes(config.layout)) ||
          (row.dataset.withIcon !== undefined && config.show_icon === false);
      });
      const symbol = this.shadowRoot.querySelector('[data-design="symbol"]');
      if (symbol) symbol.hidden = config.show_icon === false;
      const refresh = this.shadowRoot.querySelector('[data-design="refresh"]');
      if (refresh) refresh.hidden = config.show_refresh === false;
      // A route symbol's block, only while the card draws that symbol: the
      // Device format has no internet and no links.
      const routeOnly = config.layout === "device";
      const hide = {
        sym_internet: routeOnly || config.show_internet === false,
        sym_wifi: routeOnly || config.show_wifi === false,
        sym_radio: routeOnly || config.show_radio === false || config.show_pulse === false,
        sym_battery: config.show_pulse === false,
        pill_texts: config.layout !== "minimal" && config.show_pill === false,
        sym_line: !lineDrawn(config),
        sym_graph: config.layout === "minimal" || config.show_battery === false,
        sym_bridge: config.show_bridge === false,
        sym_pulse: config.show_pulse === false,
      };
      for (const [design, hidden] of Object.entries(hide)) {
        const block = this.shadowRoot.querySelector(`[data-design="${design}"]`);
        if (block) block.hidden = hidden;
      }
      // The status texts named as the Status sensor names its states, once
      // Home Assistant's translations are there.
      this.shadowRoot.querySelectorAll("[data-pill-state]").forEach((row) => {
        const key = `component.${DOMAIN}.entity.sensor.status.state.${row.dataset.pillState}`;
        const name = this._hass && this._hass.localize && this._hass.localize(key);
        if (name) row.querySelector(".label-text").textContent = name;
      });
      // Each level row with its range, from the integration's thresholds.
      const ranges = {
        wifi: this._optionRange("wifi_weak", "wifi_critical", -70, -80),
        radio: this._optionRange("radio_weak", "radio_critical", -85, -90),
        battery: this._optionRange("battery_warn", "battery_critical", 40, 20),
      };
      const fmt = (value) => numberFormat(this._hass, { maximumFractionDigits: 0 }).format(value).replace("-", "\u2212");
      this.shadowRoot.querySelectorAll("[data-range-kind]").forEach((row) => {
        const kind = row.dataset.rangeKind;
        const level = row.dataset.rangeLevel;
        const step = Number(row.dataset.rangeStep);
        const { upper, lower } = ranges[kind];
        const unit = kind === "battery" ? "%" : "dBm";
        const name = kind === "battery"
          ? { ok: str.edLevelFine, warn: str.edLevelLow, bad: str.edLevelCritical }[level]
          : { ok: str.edLevelGood, warn: str.edLevelWeak, bad: str.edLevelCritical }[level];
        let span;
        let hidden = false;
        if (level === "ok" && kind === "battery") {
          // A step of ten per cent, cut at the low threshold; one wholly
          // below it is never drawn and has no row.
          hidden = step + 10 <= upper;
          span = `${fmt(Math.max(step, upper))} \u2013 ${fmt(step === 90 ? 100 : step + 10)} ${unit}`;
        } else if (level === "ok") {
          const from = upper + (step - 1) * 10;
          span = step === 3 ? `\u2265 ${fmt(from)} ${unit}` : `${fmt(from)} \u2013 ${fmt(from + 10)} ${unit}`;
        } else {
          span = level === "warn" ? `${fmt(lower)} \u2013 ${fmt(upper)} ${unit}` : `< ${fmt(lower)} ${unit}`;
        }
        row.hidden = hidden;
        row.querySelector(".label-text").textContent = `${name} \u00b7 ${span}`;
      });
      // The card background: its own colour swatch, its preview, and the
      // rows that only mean something once it is switched on.
      this._syncColorRow(
        "card_background_color",
        config.card_background_color || "",
        "var(--ha-card-background, var(--card-background-color))",
        str
      );
      const bgPreview = this.shadowRoot.querySelector("[data-bg-preview]");
      if (bgPreview) {
        const src = config.card_background_image || "";
        bgPreview.hidden = !src;
        if (src) bgPreview.querySelector("img").src = src;
      }
      this.shadowRoot.querySelectorAll("[data-with-card-bg]").forEach((row) => {
        row.hidden = config.card_background !== true;
      });
      this._syncColorRow("color_ok", config.color_ok || "", OK_FALLBACK, str);
      this._syncColorRow("color_warn", config.color_warn || "", WARN_FALLBACK, str);
      this._syncColorRow("color_bad", config.color_bad || "", BAD_FALLBACK, str);
      this._syncColorRow("color_unknown", config.color_unknown || "", UNKNOWN_FALLBACK, str);
      this._syncColorRow("color_brand", config.color_brand || "", BRAND, str);
      this._syncColorRow("refresh_icon_color", config.refresh_icon_color || "", "var(--secondary-text-color)", str);
      // Every symbol state previews the colour it is drawn in until one is
      // set: its level's status colour, grey while unknown.
      const levelColor = {
        ok: config.color_ok || OK_FALLBACK,
        warn: config.color_warn || WARN_FALLBACK,
        bad: config.color_bad || BAD_FALLBACK,
        unknown: config.color_unknown || UNKNOWN_FALLBACK,
      };
      for (const [kind, states] of Object.entries(SYMBOL_DEFAULTS)) {
        for (const state of Object.keys(states)) {
          const key = `${kind}_icon_${state}_color`;
          this._syncColorRow(key, config[key] || "", levelColor[symbolLevel(kind, state)], str);
        }
      }
      for (const state of ["ok", "warn", "bad"]) {
        const key = `graph_color_${state}`;
        this._syncColorRow(key, config[key] || "", levelColor[state], str);
      }
      for (const state of LINE_STATES) {
        const key = `line_color_${state}`;
        this._syncColorRow(key, config[key] || "", levelColor[symbolLevel("wifi", state)], str);
      }
      for (const [prefix, el] of Object.entries(DESIGN_ELEMENTS)) {
        if (!el.noColor) {
          this._syncColorRow(`${prefix}_color`, config[`${prefix}_color`] || "", el.fallback, str);
        }
        // A block whose element the card does not draw at all has nothing to
        // offer, so it goes rather than sitting there doing nothing.
        const block = this.shadowRoot.querySelector(`[data-design="${prefix}"]`);
        if (block) block.hidden = el.hidden ? el.hidden(config) : false;
      }
    }
  }

  const EDITOR_STYLE = `
    /* Every row in this editor is given an explicit display - flex, grid -
       and any of those beats the browser's own [hidden] { display: none } on
       specificity. This one line makes .hidden mean what it says. */
    [hidden] { display: none !important; }
    .super-panel {
      border: 2px solid rgba(128, 128, 128, 0.4);
      border-radius: 12px;
      margin-bottom: 16px;
      background-color: var(--card-background-color, #1c1c1c);
      overflow: hidden;
    }
    .super-header {
      display: grid;
      grid-template-columns: 36px 1fr 16px;
      align-items: center;
      gap: 0 10px;
      padding: 14px 16px;
      background-color: rgba(255, 255, 255, 0.05);
      cursor: pointer;
    }
    .super-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background-color: rgba(74, 144, 217, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--primary-color);
      flex-shrink: 0;
    }
    .super-icon ha-icon { --mdc-icon-size: 18px; }
    .super-text { display: flex; flex-direction: column; min-width: 0; }
    .super-title {
      font-size: 15px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      color: var(--primary-text-color, #e1e1e1);
    }
    .super-subtitle {
      font-size: 11px;
      color: var(--secondary-text-color, #9b9b9b);
    }
    .super-chevron {
      --mdc-icon-size: 16px;
      color: var(--secondary-text-color);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      justify-self: end;
    }
    .super-panel.open .super-chevron { transform: rotate(180deg); }
    .super-body { display: none; padding: 0 16px 16px; }
    .super-panel.open .super-body { display: block; }
    .tabs {
      display: grid;
      /* One row whatever the count, equally wide, as in TomTom. */
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: 2px;
      padding: 4px;
      margin: 6px 0 16px;
      background: rgba(127, 127, 127, 0.1);
      border-radius: 10px;
    }
    .tab {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 8px 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      font-weight: 400;
      font-size: 11.5px;
      letter-spacing: 0.46px;
      text-transform: uppercase;
      cursor: pointer;
      transition: 0.2s;
    }
    .tab ha-icon { --mdc-icon-size: 13px; flex-shrink: 0; }
    .tab.active {
      background: var(--card-background-color, #1c1c1c);
      color: var(--primary-color);
      font-weight: 600;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
    }
    .field-row { margin-bottom: 16px; }
    .field-label {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
      margin-bottom: 6px;
      font-size: 0.9em;
      font-weight: 500;
    }
    .field-input-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      row-gap: 8px;
      gap: 8px;
    }
    .field-input-row input[type="text"],
    .field-input-row input[type="number"],
    .field-input-row select {
      flex: 1;
      min-width: 0;
      padding: 8px;
      border-radius: 4px;
      border: 1px solid var(--divider-color, #e0e0e0);
      background: var(--card-background-color, transparent);
      color: inherit;
      font: inherit;
    }
    .field-input-row select { cursor: pointer; }
    .field-input-row ha-selector { flex: 1; min-width: 0; }
    /* Home Assistant's own pickers draw themselves as a filled box with an
       underline, which sits oddly beside this editor's plain bordered fields.
       They read three inheritable variables for it, so handing them our own
       values is enough to make them match. */
    .field-input-row ha-selector {
      --ha-color-form-background: transparent;
      --ha-color-border-neutral-loud: transparent;
      --ha-border-radius-sm: 4px;
      display: block;
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 4px;
      background: var(--card-background-color, transparent);
    }
    /* flow-root keeps the last row's margin inside the block, the way
       TomTom's grid cells do: a block ends 8px below that margin, so the
       next heading sits 18px under a switch and 24px under a field. */
    .content-block { min-width: 0; display: flow-root; margin-bottom: 8px; }
    .content-block .group-label-row { margin-bottom: 8px; }
    .content-block .toggle-row { margin-bottom: 10px; }
    .toggle-row {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 12px;
      margin-bottom: 16px;
    }
    .toggle {
      position: relative;
      display: inline-block;
      width: 30px;
      height: 16px;
      flex-shrink: 0;
      cursor: pointer;
    }
    .toggle input { position: absolute; opacity: 0; width: 0; height: 0; }
    .toggle .track {
      position: absolute;
      inset: 0;
      background: var(--disabled-text-color, #ccc);
      border-radius: 20px;
      transition: 0.2s;
    }
    .toggle .track::before {
      content: "";
      position: absolute;
      width: 12px;
      height: 12px;
      left: 2px;
      top: 2px;
      background: #fff;
      border-radius: 50%;
      transition: 0.2s;
    }
    .toggle input:checked + .track { background: var(--primary-color); }
    .toggle input:checked + .track::before { transform: translateX(14px); }
    .toggle-label {
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    /* Anchored on a plain span rather than the ha-icon itself: Annuals found
       Chromium paints a tooltip generated on a shadow-hosting element in a way
       that does not reliably stack above the rows behind it. */
    .tooltip-anchor { position: relative; display: flex; cursor: help; }
    .tooltip-anchor ha-icon { --mdc-icon-size: 16px; opacity: 0.6; }
    .tip {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 20;
      width: max-content;
      max-width: 220px;
      padding: 6px 10px;
      border-radius: 6px;
      background-color: #383838;
      opacity: 1;
      color: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      font-size: 12px;
      font-weight: 400;
      text-transform: none;
      letter-spacing: normal;
      white-space: normal;
      text-align: start;
      visibility: hidden;
      pointer-events: none;
    }
    .tooltip-anchor:hover .tip { visibility: visible; }
    /* Marks a row as a dependent sub-option of the block above it -
       indented, smaller, with a left border. */
    .sub-field-row {
      margin: -8px 0 16px 20px;
      padding-left: 12px;
      border-left: 2px solid var(--divider-color, #e0e0e0);
    }
    .sub-field-row-nested { margin-left: 32px; }
    .sub-field-row .field-label { font-size: 0.8em; }
    .sub-field-row .field-label ha-icon,
    .sub-field-row .tooltip-anchor ha-icon { --mdc-icon-size: 14px; }
    .sub-field-row .field-input-row input[type="text"] {
      padding: 6px 8px;
      font-size: 0.85em;
    }
    .sub-field-row .field-input-row input[type="color"] { width: 28px; height: 28px; }
    .sub-field-row .field-input-row ha-selector { --mdc-typography-subtitle1-font-size: 0.85em; }
    .sub-field-row .preset-btn { padding: 4px 6px; font-size: 0.8em; max-width: 110px; }
    .sub-field-row .preset-btn .preset-swatch { width: 14px; height: 14px; }
    .group-label-row {
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--divider-color, #e0e0e0);
    }
    .group-label-row + .sub-field-row { margin-top: 0; }
    .group-label-row { cursor: pointer; }
    .group-label-row.plain-label-row { cursor: default; }
    .group-label-row:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .design-chevron {
      --mdc-icon-size: 16px;
      margin-left: auto;
      color: var(--secondary-text-color);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .design-element.open .design-chevron { transform: rotate(180deg); }
    /* Folded away, heading and all its rows - the heading stays, so the tab
       reads as a list of what can be styled rather than a wall of fields. */
    .design-element:not(.open) .sub-field-row { display: none; }
    .sub-toggle-row { display: flex; }
    .design-element:not(.open) .sub-toggle-row { display: none; }
    .design-element { margin-bottom: 20px; }
    .design-element:not(.open) { margin-bottom: 8px; }
    .design-element:not(.open) .group-label-row { margin-bottom: 0; }
    .toggle-label-bold { font-weight: 700; }
    .toggle-label-italic { font-style: italic; }
    .toggle-label-uppercase { text-transform: uppercase; }
    .toggle-label-underline { text-decoration: underline; }
    .field-input-row > .toggle-group { flex-basis: 100%; justify-content: flex-end; margin-top: 4px; }
    .field-input-row > .field-toggles {
      flex-basis: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      row-gap: 8px;
      gap: 16px;
      white-space: nowrap;
    }
    .toggle-group {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .upload-btn { display: flex; align-items: center; justify-content: center;
                  width: 36px; height: 36px; flex-shrink: 0; border-radius: 6px;
                  border: 1px solid var(--divider-color, #e0e0e0);
                  background: var(--card-background-color, transparent);
                  color: inherit; cursor: pointer; }
    .upload-btn:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.05)); }
    .upload-btn ha-icon { --mdc-icon-size: 18px; }
    .bg-image-preview { position: relative; display: inline-block; margin-top: 8px;
                        width: fit-content; }
    .bg-image-preview img { display: block; max-width: 100%; max-height: 120px;
                            border-radius: 6px; border: 1px solid var(--divider-color, #e0e0e0); }
    .bg-image-clear { position: absolute; top: 4px; right: 4px; width: 22px; height: 22px;
                      border-radius: 50%; border: none; background: rgba(0, 0, 0, 0.6);
                      color: #fff; display: flex; align-items: center;
                      justify-content: center; cursor: pointer; }
    .bg-image-clear ha-icon { --mdc-icon-size: 14px; }
    .unit-input-wrap { position: relative; flex: 1; min-width: 0; display: flex; }
    .unit-input-wrap input[type="number"] { width: 100%; padding-right: 32px; }
    .unit-suffix { position: absolute; top: 50%; right: 10px; transform: translateY(-50%);
                   color: var(--secondary-text-color); font-size: 0.9em;
                   pointer-events: none; }
    .field-label > .inline-toggle { margin-left: auto; font-weight: 400; }
    .field-input-row input[type="color"] {
      width: 36px;
      height: 36px;
      padding: 0;
      border: none;
      border-radius: 6px;
      background: none;
      cursor: pointer;
      flex-shrink: 0;
    }
    .field-input-row input[type="color"]::-webkit-color-swatch-wrapper { padding: 0; }
    .field-input-row input[type="color"]::-webkit-color-swatch {
      border: none;
      border-radius: 6px;
    }
    /* Empty where the status decides the colour - one rule per engine, as
       an unknown pseudo-element would void the whole list. */
    .field-input-row input[type="color"].unset::-webkit-color-swatch {
      background: transparent !important;
      box-shadow: inset 0 0 0 2px var(--divider-color, #ccc);
    }
    .field-input-row input[type="color"].unset::-moz-color-swatch {
      background: transparent !important;
      box-shadow: inset 0 0 0 2px var(--divider-color, #ccc);
    }
    .preset-select { position: relative; flex-shrink: 0; }
    .preset-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 8px;
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 4px;
      background: var(--card-background-color, transparent);
      color: inherit;
      font: inherit;
      font-size: 0.85em;
      cursor: pointer;
      max-width: 130px;
    }
    .preset-btn .preset-name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      flex: 1;
      text-align: left;
    }
    .preset-btn ha-icon { --mdc-icon-size: 16px; opacity: 0.6; flex-shrink: 0; }
    .preset-swatch {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      flex-shrink: 0;
      box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.15);
    }
    .preset-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: 10;
      box-sizing: border-box;
      max-height: 260px;
      overflow-y: auto;
      background: var(--card-background-color, #1c1c1c);
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      min-width: 170px;
      padding: 4px;
    }
    .preset-menu.menu-up {
      top: auto;
      bottom: calc(100% + 4px);
    }
    .preset-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 0.85em;
    }
    .preset-item:hover { background: var(--secondary-background-color, rgba(0, 0, 0, 0.06)); }
  `;

  // ------------------------------------------------------------------ style
  const STYLE = `
    [hidden] { display: none !important; }
    :host { display: block; height: 100%; }
    ha-card { padding: 16px 18px 14px; display: flex; flex-direction: column; gap: 14px;
              height: 100%; box-sizing: border-box; overflow: hidden;
              container-type: inline-size; position: relative;
              --tb-ok-c: var(--tb-ok, ${OK_FALLBACK});
              --tb-warn-c: var(--tb-warn, ${WARN_FALLBACK});
              --tb-bad-c: var(--tb-bad, ${BAD_FALLBACK});
              --tb-unknown-c: var(--tb-unknown, ${UNKNOWN_FALLBACK});
              --tb-brand-c: var(--tb-brand, ${BRAND});
              --tb-panel: rgba(127, 127, 127, 0.1); }
    /* The card's own background on a layer of its own, behind everything
       the card draws and in front of the one the theme gives it. Its own
       layer because of the opacity: set on the card itself it would fade
       the text with it. */
    ha-card::before {
      content: "";
      position: absolute;
      inset: 0;
      background-color: var(--tb-card-background-color, transparent);
      background-image: var(--tb-card-background-image, none);
      background-size: var(--tb-card-background-size, cover);
      background-repeat: var(--tb-card-background-repeat, no-repeat);
      background-position: center;
      opacity: var(--tb-card-background-opacity, 1);
      pointer-events: none;
      z-index: 0;
    }
    ha-card > * { position: relative; z-index: 1; }
    button { font: inherit; }
    /* A symbol as tall as its drawing: as a line box it would be the line's
       height, with the drawing 1px below the middle of the line beside it. */
    ha-icon { display: flex; }
    button:focus-visible, [tabindex]:focus-visible {
      outline: 2px solid var(--tb-brand-c); outline-offset: 2px; border-radius: 6px;
    }
    .empty { color: var(--secondary-text-color); }
    .link { cursor: pointer; }
    ha-card.tap-card { cursor: pointer; }
    ha-card.tap-card:focus-visible { outline: 2px solid var(--tb-brand-c); outline-offset: -2px; }

    .head { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .bolt { display: inline-flex; color: var(--tb-brand-c); --mdc-icon-size: 28px; line-height: 0; flex-shrink: 0; }
    .bolt.link:hover { opacity: 0.8; }
    .head-text { flex: 1 1 0; min-width: 0; }
    .head.alone { justify-content: center; flex-wrap: wrap; }
    .head.alone .head-text { flex: 0 1 auto; text-align: center; }
    /* No title to share the line with, so the pill keeps its words on one. */
    .head.alone .pill { max-width: none; }
    .title { font-size: 1.15em; font-weight: 500; color: var(--primary-text-color);
             overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    /* Wraps rather than cutting the temperature off behind the pill. */
    .subline { font-size: 0.8em; color: var(--secondary-text-color); }
    .pill { flex: 0 0 auto; max-width: 48%; padding: 3px 10px; border-radius: 999px; font-size: 0.78em; text-align: center;
            color: var(--tb-ok-c); background: color-mix(in srgb, var(--tb-ok-c) 16%, transparent); }
    .pill.warn { color: var(--tb-warn-c); background: color-mix(in srgb, var(--tb-warn-c) 18%, transparent); }
    .pill.bad { color: var(--tb-bad-c); background: color-mix(in srgb, var(--tb-bad-c) 16%, transparent); }
    .refresh { all: unset; cursor: pointer; display: inline-flex; flex-shrink: 0;
               color: var(--tb-refresh-c, var(--secondary-text-color)); --mdc-icon-size: 18px; }
    .refresh:hover { color: var(--tb-refresh-c, var(--primary-text-color)); }
    .refresh.failed { color: var(--tb-bad-c); }
    .refresh.busy ha-icon { animation: tb-turn 1s linear infinite; }
    @keyframes tb-turn { to { transform: rotate(360deg); } }

    /* The status tiles: three across, two across when the card is narrow,
       one under another when it is narrower still. */
    .scene { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    /* A card the row makes taller than its content: the drawings take the
       middle of the room between the head line and what follows. */
    .scene, .devices { margin-block: auto; }
    .scene-row { display: flex; align-items: center; gap: 4px; padding-bottom: 16px; min-width: 0; }
    .scene-net, .scene-dev { position: relative; flex: none; display: flex; align-items: center;
                             justify-content: center; line-height: 0; }
    .scene-net ha-icon { --mdc-icon-size: 32px; }
    .scene-link { position: relative; flex: 1 1 40px; min-width: 36px; height: 32px; display: flex;
                  align-items: center; justify-content: center; }
    .scene-link::before { content: ""; position: absolute; left: 2px; right: 2px; top: 50%;
                          border-top: var(--tb-line-w, 2px) solid var(--tb-line-c, currentColor);
                          transform: translateY(-50%); opacity: var(--tb-line-o, 0.5); }
    .scene-link.bad::before, .scene-link.unknown::before { border-top-style: dashed; }
    .scene-link.gap { flex-basis: 24px; min-width: 16px; }
    .scene-link ha-icon { position: relative; --mdc-icon-size: 22px; padding: 3px; border-radius: 50%;
                          background: var(--ha-card-background, var(--card-background-color, #fff)); }
    .scene-net.ok, .scene-link.ok { color: var(--tb-ok-c); }
    .scene-net.warn, .scene-link.warn { color: var(--tb-warn-c); }
    .scene-net.bad, .scene-link.bad { color: var(--tb-bad-c); }
    .scene-net.unknown, .scene-link.unknown { color: var(--tb-unknown-c); }
    .scene .cap { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); margin-top: 3px;
                  font-size: 11px; line-height: 1.2; color: var(--secondary-text-color); white-space: nowrap; }
    .scene .bridge-svg { width: 96px; height: 100px; }
    .scene .pulse-svg { width: 50px; height: 126px; margin: 0; }
    .pulse-bat { position: absolute; left: 0; right: 0; top: 52%; display: flex; flex-direction: column;
                 align-items: center; gap: 1px; line-height: 1; --mdc-icon-size: 24px; color: var(--tb-ok-c); }
    .pulse-bat > span { font-size: 10px; color: #c9ccd2; }
    .pulse-bat.warn { color: var(--tb-warn-c); }
    .pulse-bat.bad { color: var(--tb-bad-c); }
    .pulse-bat.unknown { color: var(--tb-unknown-c); }
    .devices { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; align-items: start; }
    /* Without the texts a column needs no more room than its drawing, so
       the devices stand side by side in a narrow card too, centred. */
    .devices.bare { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; }
    .devices.bare .device-col { flex: 0 0 auto; }
    .device-col { display: flex; flex-direction: column; align-items: center; gap: 12px; min-width: 0; text-align: center; }
    .device-col .scene-dev { height: 154px; }
    /* A drawing of the user's own height brings its own. */
    .device-col .scene-dev.sized { height: auto; }
    .devices .bridge-svg { width: 124px; height: 128px; }
    .devices .pulse-svg { width: 60px; height: 152px; }
    .devices .pulse-bat { --mdc-icon-size: 28px; }
    .devices .pulse-bat > span { font-size: 11px; }
    .scene-texts { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px 16px; }
    .led-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
    .led-state { font-size: 1.15em; font-weight: 500; color: var(--primary-text-color); }
    .led-signal { color: var(--secondary-text-color); font-size: 0.85em; }
    .led-meaning { color: var(--secondary-text-color); font-size: 0.85em; line-height: 1.35; }
    .pulse-svg { flex: none; overflow: visible; }
    .bridge-svg { flex: none; overflow: visible; }
    .pled { opacity: 0.08; }
    .pled.steady { opacity: 1; }
    .pled.send { animation: tbp-send 2s linear infinite; }
    .pled.scan { animation: tbp-scan 1s linear infinite; }
    .pled.three { animation: tbp-three 10s linear infinite; }
    .pled.four { animation: tbp-four 10s linear infinite; }
    @keyframes tbp-send { 0%, 7% { opacity: 1; } 8%, 100% { opacity: 0.08; } }
    @keyframes tbp-scan { 0%, 12% { opacity: 1; } 13%, 29% { opacity: 0.08; } 30%, 42% { opacity: 1; } 43%, 100% { opacity: 0.08; } }
    @keyframes tbp-three { 0%, 1.2% { opacity: 1; } 1.3%, 3.4% { opacity: 0.08; } 3.5%, 4.7% { opacity: 1; } 4.8%, 6.9% { opacity: 0.08; } 7%, 8.2% { opacity: 1; } 8.3%, 100% { opacity: 0.08; } }
    @keyframes tbp-four { 0%, 1.2% { opacity: 1; } 1.3%, 3.4% { opacity: 0.08; } 3.5%, 4.7% { opacity: 1; } 4.8%, 6.9% { opacity: 0.08; } 7%, 8.2% { opacity: 1; } 8.3%, 10.4% { opacity: 0.08; } 10.5%, 11.7% { opacity: 1; } 11.8%, 100% { opacity: 0.08; } }
    @keyframes tbb-blink { 0%, 49.9% { opacity: 1; } 50%, 100% { opacity: 0.06; } }
    @keyframes tbb-breathe { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
    .led.blink, .led.alt-a { animation: tbb-blink 1s linear infinite; }
    .led.alt-b { animation: tbb-blink 1s linear infinite; animation-delay: -0.5s; }
    .led.breathe { animation: tbb-breathe 3s ease-in-out infinite; }
    @media (prefers-reduced-motion: reduce) {
      .led, .pled { animation: none !important; }
      .pled:not(.steady) { opacity: 1; }
      .led.alt-b { opacity: 0; }
    }
    /* With one Pulse the three tiles share one row at any width; with more
       they wrap, at least 88px each. A word too long for its tile wraps
       rather than being cut off. */
    .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(88px, 1fr)); gap: 8px; }
    .tiles.one-row { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .tile { padding: 8px; border-radius: 10px; border: 1px solid var(--divider-color);
            border-left: 3px solid var(--tb-ok-c); min-width: 0; }
    .tile.bad { border-left-color: var(--tb-bad-c); }
    .tile.warn { border-left-color: var(--tb-warn-c); }
    .tile.link:hover { background: var(--tb-panel); }
    .tile-label { display: flex; align-items: center; gap: 4px; font-size: 0.78em;
                  color: var(--secondary-text-color); --mdc-icon-size: 14px; white-space: nowrap; }
    .tile-value { font-weight: 500; color: var(--primary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
    .tile.bad .tile-value { color: var(--tb-bad-c); }
    .tile.warn .tile-value { color: var(--tb-warn-c); }
    .tile-sub { font-size: 0.72em; color: var(--secondary-text-color); margin-top: 1px; overflow-wrap: anywhere; }

    .battery { border-radius: 10px; }
    .battery.link:hover { background: var(--tb-panel); margin: 0 -6px; padding: 0 6px; }
    .bat-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; min-width: 0; }
    .bat-label { font-size: 0.82em; font-weight: 500; color: var(--primary-text-color); }
    .bat-figure { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
    .bat-pct { font-size: 1.4em; font-weight: 500; color: var(--primary-text-color); }
    .bat-pct.warn, .bat-mini.warn { color: var(--tb-warn-c); }
    .bat-pct.bad, .bat-mini.bad { color: var(--tb-bad-c); }
    .bat-pct.unknown, .bat-mini.unknown { color: var(--tb-unknown-c); }
    .bat-small { font-size: 0.78em; color: var(--secondary-text-color); white-space: nowrap;
                 overflow: hidden; text-overflow: ellipsis; }
    /* The graph with its scale to the left and its dates beneath. */
    .bat-chart { display: grid; grid-template-columns: auto 1fr; column-gap: 6px; margin-top: 12px; }
    .bat-scale { position: relative; height: 60px; font-size: 0.72em; color: var(--secondary-text-color);
                 text-align: right; white-space: nowrap; }
    /* Only there for its width: the widest figure on the scale. */
    .bat-scale-size { display: block; height: 0; overflow: hidden; visibility: hidden; }
    .bat-tick { position: absolute; right: 0; line-height: 1; transform: translateY(-50%); }
    .bat-graph { position: relative; height: 60px; border-bottom: 1px solid var(--divider-color); }
    .bat-grid { position: absolute; left: 0; right: 0; border-top: 1px dashed var(--divider-color); }
    .bat-graph svg { position: relative; display: block; width: 100%; height: 100%; overflow: visible; }
    .bat-dot { position: absolute; width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; }
    .bat-axis { grid-column: 2; display: flex; justify-content: space-between; gap: 8px; margin-top: 3px;
                font-size: 0.72em; color: var(--secondary-text-color); }

    /* Two columns only where a value still fits beside its label. */
    /* A column per device, side by side where the card is wide enough. */
    .details { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px 24px;
               font-size: 0.82em; }
    .kv-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
    .kv-head { font-weight: 500; }
    .kv { display: flex; justify-content: space-between; gap: 8px; min-width: 0; }
    .kv-label { color: var(--secondary-text-color); white-space: nowrap; }
    .kv-value { text-align: right; min-width: 0; overflow-wrap: anywhere; }
    .kv.link { border-radius: 6px; }
    .scene-net.link:hover, .scene-link.link:hover, .scene-dev.link:hover, .chain-sym.link:hover, .pulse-bat.link:hover { opacity: 0.75; }
    .pill.link:hover { filter: brightness(1.15); }
    .pill .unit { text-transform: none; }
    .subline.link:hover { text-decoration: underline; }
    .kv.link:hover { background: var(--tb-panel); margin: 0 -6px; padding: 0 6px; }
    .kv.link:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }

    /* One line. */
    ha-card.layout-minimal { padding: 10px 14px; justify-content: center; }
    .min { display: flex; align-items: center; gap: 12px; min-width: 0; flex-wrap: wrap; }
    .min .bolt { --mdc-icon-size: 22px; }
    .min .title { font-size: 1em; }
    .chain { display: inline-flex; align-items: center; gap: 3px; margin-left: auto; min-width: 0; }
    /* Without the Tibber symbol and the title the line stands in the middle. */
    .min.alone { justify-content: center; }
    .min.alone .chain { margin-left: 0; }
    .chain-sym { --mdc-icon-size: 20px; color: var(--tb-ok-c); flex: none; }
    .chain-seg { display: inline-block; width: 10px; border-top: var(--tb-line-w, 2px) solid var(--tb-line-c, var(--tb-ok-c));
                 opacity: var(--tb-line-o, 0.5); flex: none; }
    .chain-sym.warn { color: var(--tb-warn-c); }
    .chain-seg.warn { border-top-color: var(--tb-line-c, var(--tb-warn-c)); }
    .chain-sym.bad { color: var(--tb-bad-c); }
    .chain-seg.bad { border-top-color: var(--tb-line-c, var(--tb-bad-c)); border-top-style: dashed; }
    .chain-sym.unknown { color: var(--tb-unknown-c); }
    .chain-seg.unknown { border-top-color: var(--tb-line-c, var(--tb-unknown-c)); border-top-style: dashed; }
    .chain .bat-mini { margin-left: 6px; }
    .bat-mini ha-icon { color: var(--tb-ok-c); }
    .bat-mini.warn ha-icon { color: var(--tb-warn-c); }
    .bat-mini.bad ha-icon { color: var(--tb-bad-c); }
    .bat-mini.unknown ha-icon { color: var(--tb-unknown-c); }
    .bat-mini { display: inline-flex; align-items: center; gap: 4px; font-weight: 500;
                --mdc-icon-size: 18px; white-space: nowrap; }

  `;

  // ---------------------------------------------------------- registration
  //
  // Home Assistant's app bundle replaces the browser's custom element
  // registry with a scoped one of its own as its very first statement, and
  // that replacement answers only for what was defined into it. So: define
  // now, remember which registry took it, and watch for that object being
  // replaced - see the Blitzer card, where this was measured.
  // Which build of this file is running: the "?v=" it was fetched under,
  // which the integration sets to the files' modification time. The loader
  // imports a newer file into a page that is already running one, and this
  // number is how the two tell which of them is newer - see defineAll.
  const BUILD = (() => {
    try {
      return Number(new URL(import.meta.url).searchParams.get("v")) || 0;
    } catch (err) {
      return 0;
    }
  })();
  const TAGS = [
    [CARD_TAG, TibberBridgeCard],
    [EDITOR_TAG, TibberBridgeCardEditor],
  ];
  const [LIVE_CARD, LIVE_EDITOR] = [TAGS[0][0], TAGS[1][0]];
  const LIVE_LATEST = "__tibberbridgeLatest";
  for (const [, cls] of TAGS) cls.build = BUILD;
  const WATCHING = "__tibberbridgeCardRegistryWatch";
  const WARNED = "__tibberbridgeCardDefineWarned";

  // A tag can be defined once per registry, and this file runs again in a
  // page that already runs it: the loader imports a newer version after
  // Home Assistant restarted, so that nobody has to reload the page. The
  // class that is registered stays - the browser will not take another -
  // but everything it does is on its prototype, and that is what is handed
  // over: every method, getter and setter of the new class, and its static
  // side (getConfigElement, getStubConfig). Neither class has a constructor
  // or a field of its own; a card holds all its state from setConfig on,
  // which is also why a redraw afterwards is a setConfig with what the
  // card has, and its hass again.
  const adopt = (into, from) => {
    for (const key of Reflect.ownKeys(from.prototype)) {
      if (key === "constructor") continue;
      Object.defineProperty(into.prototype, key, Object.getOwnPropertyDescriptor(from.prototype, key));
    }
    for (const key of Reflect.ownKeys(from)) {
      if (key === "length" || key === "name" || key === "prototype") continue;
      Object.defineProperty(into, key, Object.getOwnPropertyDescriptor(from, key));
    }
  };

  // Every card and editor on the page, in the document and in every shadow
  // root of it - the dashboard's, a dialog's, an editor's preview.
  const liveElements = (tags) => {
    const out = [];
    const walk = (node) => {
      if (!node) return;
      if (node.localName && tags.includes(node.localName)) out.push(node);
      if (node.shadowRoot) walk(node.shadowRoot);
      for (const child of node.children || []) walk(child);
    };
    walk(document.documentElement);
    return out;
  };

  const redraw = () => {
    for (const el of liveElements([LIVE_CARD, LIVE_EDITOR])) {
      try {
        if (!el._config) continue;
        // An editor's form is built once and then only has values pushed
        // into it; a new version means building it again - with the panel
        // and the tabs the person had open, so that the swap is not seen
        // as the form folding up.
        if (el.localName === LIVE_EDITOR && el.shadowRoot) {
          // An element from before these fields existed: read what it has
          // open off the DOM, so that _render puts it back.
          const open = el.shadowRoot.querySelector(".super-panel.open");
          el._openSuper = open ? open.dataset.super : null;
          el._activeTabs = {};
          for (const tab of el.shadowRoot.querySelectorAll(".super-panel .tab.active")) {
            const panel = tab.closest(".super-panel");
            if (panel) el._activeTabs[panel.dataset.super] = tab.dataset.key;
          }
          el.shadowRoot.innerHTML = "";
        }
        // A card is built anew as well: its methods are the new version's
        // from here on and must not meet the old one's markup and
        // stylesheet, and its subscription still answers into the old
        // file's code. _render replaces the card's own nodes only.
        if (el.localName === LIVE_CARD && el.shadowRoot) {
          try {
            if (typeof el._unsubscribe === "function") el._unsubscribe();
          } catch (err) {
            // Gone with the connection, then.
          }
          el._root = undefined;
        }
        // With the configuration as it was given, so that this version's
        // defaults are the ones filled in; an element from before that was
        // kept has only the filled-in one.
        el.setConfig(el._given || el._config);
        if (el._hass) el.hass = el._hass;
      } catch (err) {
        console.warn(`${LIVE_CARD}: could not redraw with the new version`, err);
      }
    }
    const entry = (window.customCards || []).find((c) => c.type === LIVE_CARD);
    if (entry && window.customCards[LIVE_LATEST]) Object.assign(entry, window.customCards[LIVE_LATEST]);
  };

  const defineAll = () => {
    const registry = window.customElements;
    let adopted = false;
    for (const [tag, cls] of TAGS) {
      const existing = registry.get(tag);
      if (existing === cls) continue;
      if (existing) {
        // Only ever forward. The build of a file from before this mechanism
        // is 0, and such a class is taken over by any versioned one.
        if ((Number(existing.build) || 0) < BUILD) {
          adopt(existing, cls);
          adopted = true;
        }
        continue;
      }
      try {
        registry.define(tag, cls);
      } catch (err) {
        if (!window[WARNED]) {
          window[WARNED] = true;
          console.warn(`${CARD_TAG}: could not define ${tag}`, err);
        }
      }
    }
    if (adopted) redraw();
    return registry;
  };

  let registry = defineAll();

  // One watcher per page: this file can be evaluated twice. Half a minute of
  // a page's life, then the page is what it is going to be.
  if (!window[WATCHING]) {
    window[WATCHING] = true;
    const deadline = performance.now() + 30000;
    const watch = setInterval(() => {
      if (window.customElements !== registry) registry = defineAll();
      if (performance.now() > deadline) {
        clearInterval(watch);
        window[WATCHING] = false;
      }
    }, 100);
  }

  window.customCards = window.customCards || [];
  // What the card picker shows. Pushed by the first version to run in the
  // page; a newer version keeps the entry and updates its words through
  // redraw() above, which is why they are kept aside here too.
  const pickerEntry = {
      type: CARD_TAG,
      name: "Tibber Bridge",
      description: "The Tibber Bridge and its Pulse: online, cloud, radio link and battery.",
      preview: true,
      documentationURL: "https://github.com/somansch/tibberbridge",
      // Offered where Home Assistant asks what to build for a picked entity,
      // and only for this integration's own. Pinned to the entry the entity
      // belongs to, so a second bridge's sensor gets that bridge's card.
      getEntitySuggestion: (hass, entityId) => {
        if (typeof entityId !== "string") return null;
        const entry = hass && hass.entities && hass.entities[entityId];
        if (!entry || entry.platform !== DOMAIN) return null;
        const config = { type: `custom:${CARD_TAG}` };
        if (entry.config_entry_id) config.entry = entry.config_entry_id;
        return { config };
      },
  };
  window.customCards["__tibberbridgeLatest"] = pickerEntry;
  const listed = window.customCards.find((c) => c.type === pickerEntry.type);
  if (listed) Object.assign(listed, pickerEntry);
  else window.customCards.push(pickerEntry);
})();
