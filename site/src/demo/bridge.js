// A made-up Tibber Bridge with one Pulse IR. From the fault and the figures
// the page has picked it builds what the integration sends the card, and
// the entity states that go with it - worked out the way the integration's
// Status sensor does.

// What can be wrong; the page's language files hold the words.
export const SCENARIOS = ["ok", "bridge_offline", "cloud_offline", "pulse_disconnected", "no_meter_data", "updating"];

export const DEVICE_DEFAULTS = {
  scenario: "ok",
  voltage: 3.21,
  wifi: -58,
  radio: -74,
  power: "battery",
};

// The integration's own defaults (const.py).
const LIMITS = {
  battery_warn: 40, battery_critical: 20, wifi_weak: -70, wifi_critical: -80,
  radio_weak: -85, radio_critical: -90, offline_after: 120,
};
const NUMBER_UNITS = {
  battery_warn: "%", battery_critical: "%", wifi_weak: "dBm", wifi_critical: "dBm",
  radio_weak: "dBm", radio_critical: "dBm", offline_after: "s",
};

const iso = (ms) => new Date(ms).toISOString().replace(/\.\d+Z$/, "+00:00");
const day = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// The Battery sensor's straight line: 2.5 V is empty, 3.5 V is full.
export const batteryPercent = (volts) => Math.round(Math.min(100, Math.max(0, (volts - 2.5) * 100)));

const grade = (value, weak, critical) => (value < critical ? "bad" : value < weak ? "warn" : null);

// The page keeps the moments things happened, so that "for 4 minutes"
// counts on while the page stays open.
const started = Date.now();
let scenarioSince = { scenario: "ok", at: started };

// `words`: the entities' names in Home Assistant's language.
export function buildBridge(device, drift = 0, words = {}) {
  const now = Date.now();
  const name = (key, fallback) => (words.entities && words.entities[key]) || fallback;
  if (scenarioSince.scenario !== device.scenario) scenarioSince = { scenario: device.scenario, at: now };
  const since = scenarioSince.at;

  const { scenario } = device;
  const offline = scenario === "bridge_offline";
  const cloud = !offline && scenario !== "cloud_offline";
  const silent = scenario === "pulse_disconnected";
  const noMeter = scenario === "no_meter_data";
  const updating = scenario === "updating";
  const usb = device.power === "usb";
  const volts = Number(device.voltage);
  const percent = batteryPercent(volts);
  const wifi = Math.round(device.wifi + drift * 0.6);
  const radio = Math.round(device.radio + drift);
  const polled = offline ? since : now - 20000;
  // The seconds the Pulse has been silent, as of the last poll.
  const lastPacket = silent ? 400 + (polled - since) / 1000 : 0.9;

  // The Status sensor: the first thing wrong, critical before weak.
  const levels = {};
  let status = "ok";
  let level = "ok";
  let extra = {};
  const pulse = { pulse: "Tibber Pulse IR", node_id: 1 };
  if (offline) {
    status = "bridge_offline";
    level = "bad";
  } else {
    const bad = [];
    const weak = [];
    const note = (key, found, states, more) => {
      if (!found) return;
      levels[key] = found;
      (found === "bad" ? bad : weak).push([states[found === "bad" ? 1 : 0], found === "bad" ? "bad" : "warn", more]);
    };
    if (!usb) note("battery_1", grade(percent, LIMITS.battery_warn, LIMITS.battery_critical), ["battery_low", "battery_critical"], { ...pulse, battery: percent });
    note("wifi", grade(wifi, LIMITS.wifi_weak, LIMITS.wifi_critical), ["wifi_weak", "wifi_critical"], { signal: wifi });
    note("radio_1", grade(radio, LIMITS.radio_weak, LIMITS.radio_critical), ["radio_weak", "radio_critical"], { ...pulse, signal: radio });
    if (!cloud) [status, level] = ["cloud_offline", "bad"];
    else if (silent) [status, level, extra] = ["pulse_disconnected", "bad", pulse];
    else if (noMeter) [status, level, extra] = ["no_meter_data", "bad", pulse];
    else if (bad.length) [status, level, extra] = bad[0];
    else if (weak.length) [status, level, extra] = weak[0];
    else if (updating) [status, level] = ["updating", "warn"];
  }

  const states = {};
  function entity(domain, slug, key, state, attributes, always) {
    const id = `${domain}.${slug}_${key}`;
    states[id] = {
      entity_id: id,
      state: offline && !always ? "unavailable" : String(state),
      attributes: { friendly_name: name(key, key), ...attributes },
      last_changed: iso(key === "status" || key === "online" ? since : polled),
      last_updated: iso(polled),
    };
    return id;
  }
  const number = (slug, key) =>
    entity("number", slug, key, LIMITS[key], { unit_of_measurement: NUMBER_UNITS[key], mode: "box" });

  const bridgeBoot = iso(started - 19 * 86400000 - 3 * 3600000);
  const pulseBoot = iso(started - 41 * 86400000);
  const changed = day(started - 96 * 86400000);

  const bridgeSensors = {
    status: entity("sensor", "tibber_bridge", "status", status, {
      device_class: "enum", level, levels, ...extra,
      problem_since: status === "ok" ? null : iso(since),
    }, true),
    wifi_weak: number("tibber_bridge", "wifi_weak"),
    wifi_critical: number("tibber_bridge", "wifi_critical"),
    online: entity("binary_sensor", "tibber_bridge", "online", offline ? "off" : "on", { device_class: "connectivity", host: "192.168.1.40" }, true),
    cloud: entity("binary_sensor", "tibber_bridge", "cloud", cloud ? "on" : "off", { device_class: "connectivity", pairing_status: "paired" }),
    firmware: entity("binary_sensor", "tibber_bridge", "firmware", updating ? "on" : "off", { device_class: "update", esp: "1427-56bd9fb9", efr: "1427-56bd9fb9" }),
    wifi_signal: entity("sensor", "tibber_bridge", "wifi_signal", wifi, {
      device_class: "signal_strength", unit_of_measurement: "dBm", state_class: "measurement",
      connected: true, ssid: "Home", ip: "192.168.1.40",
    }),
    last_boot: entity("sensor", "tibber_bridge", "last_boot", bridgeBoot, { device_class: "timestamp" }),
  };

  const sent = silent || noMeter ? 0 : 94;
  const nodeSensors = {
    battery: entity("sensor", "tibber_pulse", "battery", percent, {
      device_class: "battery", unit_of_measurement: "%", state_class: "measurement", voltage: volts, empty_at: 2.5, full_at: 3.5,
    }),
    battery_voltage: entity("sensor", "tibber_pulse", "battery_voltage", volts.toFixed(2), {
      device_class: "voltage", unit_of_measurement: "V", state_class: "measurement", reported_at: iso(polled - 140000), usb_power: usb,
    }),
    temperature: entity("sensor", "tibber_pulse", "temperature", 21 + Math.round(drift), {
      device_class: "temperature", unit_of_measurement: "°C", state_class: "measurement",
    }),
    signal: entity("sensor", "tibber_pulse", "signal", radio, {
      device_class: "signal_strength", unit_of_measurement: "dBm", state_class: "measurement",
      average_rssi: radio + 1, link_quality: radio < -85 ? 96 : 208, average_link_quality: radio < -85 ? 101 : 204,
      packet_delivery_ratio: radio < -85 ? 71 : 100, rssi_at_pulse: radio + 3,
    }),
    last_boot: entity("sensor", "tibber_pulse", "last_boot", pulseBoot, { device_class: "timestamp" }),
    connected: entity("binary_sensor", "tibber_pulse", "connected", silent ? "off" : "on", {
      device_class: "connectivity", seconds_since_last_packet: Number(lastPacket.toFixed(1)),
      valid_meter_readings: noMeter ? 0 : 148, invalid_meter_readings: noMeter ? 12 : 0,
      paired: true, meter_mode: 3, meter_messages_sent: sent,
    }),
    firmware: entity("binary_sensor", "tibber_pulse", "firmware", "off", { device_class: "update", version: "1427-56bd9fb9", status: "up2date" }),
    usb_power: entity("binary_sensor", "tibber_pulse", "usb_power", usb ? "on" : "off", { device_class: "plug" }),
    battery_changed: entity("date", "tibber_pulse", "battery_changed", changed, {}, true),
    offline_after: number("tibber_pulse", "offline_after"),
    battery_warn: number("tibber_pulse", "battery_warn"),
    battery_critical: number("tibber_pulse", "battery_critical"),
    radio_weak: number("tibber_pulse", "radio_weak"),
    radio_critical: number("tibber_pulse", "radio_critical"),
  };

  return {
    states,
    payload: {
      entry_id: "demo",
      name: "Tibber Bridge",
      ok: !offline,
      updated: iso(polled),
      host: "192.168.1.40",
      url: "http://192.168.1.40",
      ...LIMITS,
      bridge: {
        online: !offline, cloud, update_running: updating, pairing_status: "paired", wifi_connected: true,
        wifi_rssi: wifi, ssid: "Home", ip: "192.168.1.40", firmware_esp: "1427-56bd9fb9", firmware_efr: "1427-56bd9fb9",
        boot: bridgeBoot, sensors: bridgeSensors,
      },
      nodes: [
        {
          node_id: 1, eui: "0000000000000001", model: "Tibber Pulse IR", product_model: "TFD01", version: "1427-56bd9fb9",
          firmware_status: "up2date", connected: !silent, seconds_since_last_packet: Number(lastPacket.toFixed(1)),
          rssi: radio, average_rssi: radio + 1, lqi: radio < -85 ? 96 : 208, average_lqi: radio < -85 ? 101 : 204,
          pdr: radio < -85 ? 71 : 100, rssi_at_pulse: radio + 3, battery_voltage: volts, battery: percent, usb_power: usb,
          temperature: 21 + Math.round(drift), boot: pulseBoot, reported_at: iso(polled - 140000), paired: true, meter_mode: 3,
          meter_messages_sent: sent, valid_readings: noMeter ? 0 : 148, invalid_readings: noMeter ? 12 : 0,
          sensors: nodeSensors,
        },
      ],
    },
  };
}
