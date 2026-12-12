---
title: "Egna automationer"
description: "En automation som bygger på Status-sensorn, gjord för hand, med YAML-koden."
---

En avisering när något har varit fel i fem minuter, och en när allt är bra igen - kärnan i det som blueprinten gör, för hand. ”Bra igen” skickas bara när statusen hade varit borta från `ok` under de fem minuterna, vilket `problem_since` talar om; en enstaka misslyckad avfrågning säger ingenting. Meddelandet är Status-sensorns tillstånd på ditt språk, med laddningen i Pulse när det är batteriet det gäller:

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

Byt ut `notify.mobile_app_phone` mot din egen aviseringsåtgärd. Om du vill hoppa över varningarna - ett lågt batteri, en pågående uppdatering - och bara höra om verkliga problem lägger du till detta bland villkoren:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```
