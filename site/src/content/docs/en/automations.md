---
title: "Your own automations"
description: "An automation built on the Status sensor by hand, with the YAML."
---

A notification when something is wrong for five minutes, and one when it is fine again - the core of what the blueprint does, by hand. "Fine again" is only sent when the status had been off `ok` for those five minutes, which `problem_since` tells; a single failed poll says nothing. The message is the Status sensor's state in your language, with the Pulse's charge where the battery is the matter:

```yaml
alias: Tibber Bridge status
triggers:
  - trigger: state
    entity_id: sensor.tibber_bridge_status
    not_to:
      - ok
      - unavailable
      - unknown
    for:
      minutes: 5
    id: problem
  - trigger: state
    entity_id: sensor.tibber_bridge_status
    to: ok
    not_from:
      - unavailable
      - unknown
    id: fine
conditions:
  - condition: template
    value_template: >-
      {{ trigger.id == 'problem' or
         as_timestamp(now()) - as_timestamp(trigger.from_state.attributes.problem_since, as_timestamp(now())) >= 300 }}
actions:
  - action: notify.mobile_app_phone
    data:
      title: Tibber Bridge
      message: >-
        {{ state_translated('sensor.tibber_bridge_status') }}
        {%- if state_attr('sensor.tibber_bridge_status', 'battery') is not none %}
        ({{ state_attr('sensor.tibber_bridge_status', 'battery') }} %)
        {%- endif %}
mode: queued
```

Replace `notify.mobile_app_phone` with your own notify action. To leave out the warnings - a low battery, an update running - and hear only of real problems, add this to the conditions:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```
