---
title: "Blueprint: Status Alerts"
description: "The automation blueprint that comes with the integration: alerts when the status changes, and a daily report."
---

A ready-to-use automation [blueprint](https://github.com/somansch/tibberbridge/blob/main/custom_components/tibberbridge/blueprints/automation/tibberbridge/status_alerts.yaml) built on the Status sensor, without writing any YAML. Its fields are in English: Home Assistant does not translate blueprints.

**It comes with the integration.** After a restart it is waiting under **Settings → Automations & Scenes → Blueprints**, and **Create automation** is the whole of what is left to do. A release that changes the blueprint brings the new version with it, as long as your copy is unchanged. A copy you edited is left alone; delete it and restart to get the new one.

[![Open your Home Assistant instance and show the blueprint import dialog with a specific blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2Fsomansch%2Ftibberbridge%2Fmain%2Fcustom_components%2Ftibberbridge%2Fblueprints%2Fautomation%2Ftibberbridge%2Fstatus_alerts.yaml)

The button imports the blueprint straight from GitHub instead. With the integration installed you do not need it: its copy lands in `config/blueprints/automation/somansch/`, shows up a second time in the list, and is not kept up to date by the integration.

- **Live alerts, once per change.** One message when the status leaves "All fine" and stays that way for a hold time - five minutes unless set otherwise, so a short Wi-Fi hiccup or a reboot of the bridge says nothing - and one when it is fine again, only if the problem was reported - whatever states it went through on the way. Never right after a restart. A time window keeps it quiet at night; a problem still standing when the window opens is reported then, and so is a "fine again" that fell outside it.
- **"Fine again" replaces the alert** on the phone and in the notification bell, rather than standing beside it.
- **What is reported:** problems only, or warnings too - a low battery, a weak Wi-Fi or radio signal, a firmware update - and each state can be left out on its own. A weak signal and an update are left out until you add them: a signal near its threshold comes and goes. The thresholds are the integration's own, the same the Status sensor and the card go by.
- **Daily report**, off unless switched on: at a time of day, the status of every bridge and, for every Pulse, its battery, voltage, temperature and radio link - only while something is wrong that "What is reported" lets through, unless you want it every day.
- **Notify anywhere**: push via the Companion App, the notification bell and a dashboard helper, text-to-speech, and anything else with the normal action editor.
- **Customizable text.** `{{ status }}` is what the sensor says in your language; the daily report loops over `bridges` and their `pulses` itself.

![The Status Alerts blueprint: the Status sensor to pick, then sections for live alerts, what is reported, the daily report, the notification text, mobile push, notifications, text-to-speech and custom actions](../../../assets/docs/tibberbridge-blueprint.png)
