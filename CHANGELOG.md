# Changelog

All notable changes to this integration are documented here.

## v2.0.0

### Added
- **The meter's own values, read from the bridge.** Power, the meter readings for consumption and production (with tariffs 1 to 4 where the meter sends them), voltage and current per phase, the frequency and the phase angles become entities of the Pulse. They come over the bridge's live channel, which sends a reading every few seconds, and not through Tibber's cloud. The entities are named as in Home Assistant's own Tibber integration where that has the same reading. It is off by default: tick **Read meter values** when adding the bridge, or switch it on later in the options under **Meter**. Only meters that speak SML are read, and the bridge needs a firmware with the live channel - it was built and tested with firmware 2064 of December 2026.
- **How often the meter values are written.** The option **Write meter values at most every** (10 seconds by default) keeps the database small; 0 writes every reading.
- **Sign in with an API token.** The bridge firmware of December 2026 can issue API tokens on its web page. A token with the permissions `auth` and `stream` takes the place of the username and the password, in setup, in **Reconfigure** and when Home Assistant asks for the sign-in again; the integration then stores no password. Username and password work as before.
- **Battery type.** A new option for the kind of cells in the Pulse: lithium, alkaline or rechargeable NiMH. With a type chosen, the Battery sensor follows that type's curve instead of the straight line from 2.5 V to 3.5 V - lithium cells hold about 3.5 V for most of their life and then fall within weeks, which the straight line shows as a nearly full battery to the end. The curves are estimates: the lithium one is fitted to the readings of a single Pulse over two sets of cells, the NiMH one has no measurement behind it. Left at **Not set**, nothing changes.
- **Status reports a live channel that gives nothing.** With the meter values switched on, the Status sensor reads `live_channel_down` (a warning) when the bridge refuses the live channel - a token that was removed, or one without `stream` - or when the channel has given readings and then stays silent for as long as a Pulse may be silent. The card's pill, its status texts in the editor and the Status Alerts blueprint know the new state.

### Changed
- **Switching the meter values off deletes their entities.** With their history and their long-term statistics, after a question that needs a tick; closing the dialog instead keeps everything.

### Fixed
- **No warning in the log after Reconfigure.** Newer Home Assistant versions wrote "has an update listener and should use it for scheduling a reload" after the address or the sign-in was changed.

## v1.3.3

### Fixed
- **Spook no longer reports the blueprint's automation.** The attributes `pulse`, `battery` and `signal` of the bridge's Status were only there while they had something to say, such as `battery` while a battery is low. Spook took them for attributes that do not exist and reported the automation made from the blueprint. They are always there now, and empty while there is nothing to say. The alerts were never affected.

## v1.3.2

No change to the integration or the card - this version brings the new website and the shorter README to the Marketplace.

### Added
- **A website with the documentation and a live demo of the card.** At [somansch.github.io/tibberbridge](https://somansch.github.io/tibberbridge/) you can try the card and its visual editor in the browser, on a made-up bridge and Pulse, before installing anything. The documentation moved there too, in the five languages of the integration.

### Changed
- **The README is short now.** It keeps the overview, the quick start and the installation, and links to the website for everything else. A new badge in the header leads there.

## v1.3.1

### Fixed
- **No more deprecation warnings under Home Assistant 2026.12.** Home Assistant 2026.12 changed what a device's description is in its code, and reports the old way of filling it in as deprecated - four warnings per start, for the bridge and for each Pulse. The integration now builds the description the way that works in both the new and the older versions. Nothing changes for the devices or their entities.

## v1.3.0

### Changed
- **A Pulse's radio link counts as weak below -85 dBm and as critical below -90 dBm.** The defaults were -90 and -100 dBm, taken from what an 868 MHz receiver of this class can still hear. A day on which the link was bad showed that they came too late: the signal lay between -84 and -99 dBm for almost five hours, Tibber received nothing in five gaps of 17 to 118 minutes - and "below -90 dBm" was true for only 29 % of the polls inside those gaps, the first time nearly three minutes after the first gap had begun. "Below -85 dBm" was true for 85 % of them, two minutes before the first gap, and not once on five ordinary days. Critical was hardly ever reached at all. **An existing installation gets the new figures too**, wherever it still has the old ones; a threshold you set to something else stays as it is. Both can be changed as before, in the options and on each Pulse.

### Fixed
- **No false alarm after the bridge restarts.** For the first minutes after its start the bridge has no report from the Pulse yet and answers with a blank one: 0 V, 0 °C, no reading from the meter. The integration took it at its word - Status read `no_meter_data` although the Pulse was connected and Tibber got its figures, the battery read 0 %, and the zeros went into the history and the statistics of voltage, battery and temperature. That blank answer is left out now: battery, voltage and temperature read *unknown* until the Pulse's next report arrives, and Status judges by what it knows.

## v1.2.2

### Fixed
- **A card update that failed to load is tried again properly.** After Home Assistant restarts, an open page fetches the new version of the card by itself. When that fetch failed - the connection dropping at just that moment, say - the next tries asked for the same address again, and a browser does not fetch a failed module a second time under the address it failed at: the page stayed on the old card until it was reloaded. Each further try has an address of its own now.

## v1.2.1

### Fixed
- **No more deprecation warning in the log.** Since v1.2.0 the integration looks a Pulse's device up at every poll, to keep its firmware version current - with a call Home Assistant 2026.11 reports as deprecated, once per start, and will drop in 2027.8. It now uses the lookup Home Assistant names in its place, and the old one only where a Home Assistant from before does not have the new.

## v1.2.0

A review of the whole integration, and what it found.

### Added
- **Status says when the credentials are refused.** A new state, `auth_failed`: the bridge answers and refuses the username or the password. It used to read `bridge_offline`, with **Online** off, although the bridge was there. **Online** now stays on, Home Assistant asks for the credentials again, and the card's pill and the blueprint know the state.
- **Status keeps the course of a problem.** `problem_since` is the moment the status left `ok`, and `episode` lists the states it has gone through since, each with its start and end - on `ok`, those of the last problem. `levels` names what is weak or critical right now, per link and per battery. The blueprint and the card read them; your own automations can.

### Changed
- **The integration starts without the bridge.** When Home Assistant started - or the entry was reloaded - while the bridge did not answer, the entry gave up for the time being and had no entities: Status and Online read *unavailable* instead of saying that the bridge was not answering, the card stayed on "Loading…", and the blueprint said nothing. A power cut that Home Assistant comes back from before the bridge was that case. The entry now loads, with the Pulses it remembers from the last answer; Status reads `bridge_offline`, Online is off, the other entities are unavailable until the bridge is back.
- **A figure at its threshold no longer changes the status with every poll.** A battery, the Wi-Fi or a radio link that has fallen below a threshold counts as above it again only once it is a little higher - 3 dB for a signal, 2 % for a battery. One installation had read "Radio signal weak" 53 times in a week, for a minute and a half each. The card colours by the same rule.
- **A weak threshold has to lie above its critical one.** The options dialog and the number entities refuse the other way round, in which the weak state could never occur.
- **The blueprint says what its time window held back.** A problem that is still there when the window opens is reported then, and so is a "fine again" that fell outside it. It used to be dropped for good, and a "fine again" could arrive for a problem nobody had been told of.
- **Only an IP address follows the bridge.** A name you typed in - the bridge's own `.local` name, one from your router, an address with a port - used to be replaced by the announced IP. It is left alone now.
- **A Pulse paired later gets its entities with the next poll**, without a reload, and a device's firmware version follows an update.
- **The editor's tooltips are placed in the window**, as in the TomTom and Annuals cards, so that no scrolling part of the form cuts them. Three long German ones lost a few pixels on a narrow screen.

### Fixed
- **Last boot jumped without a boot.** The Pulse's wandered over half a minute from one report to the next - 645 changes in a week - and the bridge's moved by seconds at every restart of Home Assistant. Both are worked out from an uptime; they now change when that uptime starts over, and are kept across restarts.
- **The Pulse's Firmware sensor read "update" while the radio signal was weak.** The bridge says `inactive_node` for a Pulse it has not heard from for a while; that is no update.
- **The card's battery graph asked for its history without end** while no "Battery changed" date was set, and drew none of it.
- **The blueprint's "fine again" was judged on the last state alone.** Two hours of "Bridge not answering" that ended in a minute of "Pulse not connected" got no "fine again", and the alert stayed. It is now sent whenever the problem was reported, whatever states it went through.
- **The blueprint's daily report ignored "What is reported"**, wrote "None %" for a Pulse while the bridge was off and "38.0 %" otherwise, and a phone that had been removed stopped the whole run before the bell and the speaker were told.
- **A new polling interval is in force at once.** It used to wait for the next poll at the old interval, an hour at the longest.
- **An entry set up while the bridge would not give its MAC** was offered again by the discovery, and after a change of address Reconfigure refused the right bridge as a different one. Such an entry takes the MAC as soon as the bridge gives it.
- **A card pinned to a bridge that has been removed** says so instead of "Loading…".
- **After an update, an open card kept the old stylesheet** and read part of its data through the old code. It is built anew, and leaves what other extensions put into it - card-mod's styles, for one.
- **An emptied number field in the editor is the default again**, not the field's minimum - a cleared opacity made the background or the lines invisible.
- **The card reads the battery voltage in the unit the entity has** - set to mV, it showed "3,020.00 V" - and writes numbers in the profile's number format.
- **The editor offers blocks for what is drawn only**: no radio link, connection line or extra figures for a route that shows the bridge alone.
- **The tap action** asks before it runs when set to, replaces the history entry when told to, and no longer offers "toggle", which had nothing to switch.
- **Stale help texts**: the battery block draws a graph, not a bar; the warning and problem colours also stand for the Wi-Fi, the radio link and missing meter data; and the card picker no longer promises how long the battery will last.

The blueprint needs Home Assistant 2024.12, as the integration does, and now says so.

## v1.1.0

### Added
- **The bridge is found on the network.** With its web server on, the bridge announces itself as "Tibber Bridge Web Server" over mDNS. Home Assistant now lists it under **Discovered**, where only the username and the password are left to enter, and **Add Integration** fills in the address of a bridge it found - several to pick from, and either way editable.
- **Reconfigure** in the entry's ⋮ menu changes the bridge's address, the username and the password, filled in with what is stored, the password behind an eye. The bridge is asked before anything is saved, and an address that answers as a different bridge is refused.
- **A bridge that moves to another address is followed.** When the router hands the bridge a new address, its announcement is recognized by the MAC in its host name, and the entry takes the new address over and reconnects.

## v1.0.0

Initial release: the Tibber Bridge's own status read from its local web server - online, connection to Tibber, Wi-Fi, firmware - and, for every Pulse paired to it, the battery voltage and charge, the temperature, the radio link and whether it reads the meter; a Status sensor that says what is wrong, the Status Alerts blueprint, and a dashboard card of its own. Everything it does is described in the [documentation](https://somansch.github.io/tibberbridge/docs/).
