---
title: "Eigene Automationen"
description: "Eine Automation auf Basis des Status-Sensors, von Hand gebaut, mit dem YAML."
---

Eine Benachrichtigung, wenn fünf Minuten lang etwas nicht stimmt, und eine, wenn wieder alles in Ordnung ist - der Kern dessen, was der Blueprint tut, von Hand. „Wieder in Ordnung“ wird nur gesendet, wenn der Status diese fünf Minuten lang nicht auf `ok` stand, was `problem_since` verrät; eine einzelne fehlgeschlagene Abfrage sagt nichts. Die Nachricht ist der Zustand des Status-Sensors in deiner Sprache, mit dem Ladestand des Pulse, wenn es um die Batterie geht:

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

Ersetze `notify.mobile_app_phone` durch deine eigene Benachrichtigungsaktion. Um die Warnungen wegzulassen - eine schwache Batterie, ein laufendes Update - und nur von echten Problemen zu hören, ergänze die Bedingungen um Folgendes:

```yaml
  - or:
      - condition: trigger
        id: fine
      - condition: state
        entity_id: sensor.tibber_bridge_status
        attribute: level
        state: bad
```
