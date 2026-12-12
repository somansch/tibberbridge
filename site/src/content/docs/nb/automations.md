---
title: "Egne automasjoner"
description: "En automasjon bygget for hånd på Status-sensoren, med YAML-en."
---

Et varsel når noe har vært galt i fem minutter, og ett når det er i orden igjen - kjernen i det blueprinten gjør, for hånd. «I orden igjen» sendes bare når statusen hadde vært borte fra `ok` i de fem minuttene, noe `problem_since` forteller; en enkelt mislykket spørring sier ingenting. Meldingen er Status-sensorens tilstand på språket ditt, med Pulsens batterinivå når det er batteriet det gjelder:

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

Bytt ut `notify.mobile_app_phone` med din egen notify-handling. For å utelate advarslene - et lavt batteri, en oppdatering som pågår - og bare høre om virkelige problemer, legger du dette til i betingelsene:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```
