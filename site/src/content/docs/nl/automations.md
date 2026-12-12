---
title: "Je eigen automatiseringen"
description: "Een automatisering op de Status-sensor, met de hand gebouwd, met de YAML."
---

Een melding wanneer er vijf minuten lang iets mis is, en een wanneer het weer in orde is - de kern van wat de blueprint doet, met de hand. "Weer in orde" wordt alleen verstuurd als de status die vijf minuten lang niet `ok` was, wat `problem_since` vertelt; één mislukte opvraging zegt niets. Het bericht is de toestand van de Status-sensor in jouw taal, met de lading van de Pulse wanneer het om de batterij gaat:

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

Vervang `notify.mobile_app_phone` door je eigen notify-actie. Wil je de waarschuwingen - een lage batterij, een lopende update - weglaten en alleen van echte problemen horen, voeg dan dit toe aan de voorwaarden:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```
