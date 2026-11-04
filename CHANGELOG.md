# Changelog

All notable changes to this integration are documented here.

## v1.1.0

### Added
- **The bridge is found on the network.** With its web server on, the bridge announces itself as "Tibber Bridge Web Server" over mDNS. Home Assistant now lists it under **Discovered**, where only the username and the password are left to enter, and **Add Integration** fills in the address of a bridge it found - several to pick from, and either way editable.
- **Reconfigure** in the entry's ⋮ menu changes the bridge's address, the username and the password, filled in with what is stored, the password behind an eye. The bridge is asked before anything is saved, and an address that answers as a different bridge is refused.
- **A bridge that moves to another address is followed.** When the router hands the bridge a new address, its announcement is recognized by the MAC in its host name, and the entry takes the new address over and reconnects.

## v1.0.0

Initial release: the Tibber Bridge's own status read from its local web server - online, connection to Tibber, Wi-Fi, firmware - and, for every Pulse paired to it, the battery voltage and charge, the temperature, the radio link and whether it reads the meter; a Status sensor that says what is wrong, the Status Alerts blueprint, and a dashboard card of its own. Everything it does is described in the [README](README.md).
