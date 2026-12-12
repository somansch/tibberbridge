// Wires the page to the card: the card's own editor writes its settings, the
// bridge tab writes what the simulated bridge reports, the card redraws,
// and the YAML shows what the dashboard would store.
import { defineElements, createBackend, setIconsUrl } from "./hass.js";
import { buildBridge, batteryPercent, DEVICE_DEFAULTS } from "./bridge.js";
import ENTITY_NAMES from "./entity-names.json";

const TAG = "tibberbridge-card";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// The page's words for this language, and the language Home Assistant
// speaks - the page's own to begin with.
const TEXT = JSON.parse($("#i18n").textContent);
let haLanguage = document.documentElement.lang || "en";

// The entities and the Status sensor's states are named in Home
// Assistant's language, from the integration's own translations.
const haWords = () => ENTITY_NAMES[haLanguage] || ENTITY_NAMES.en;
const words = () => ({ entities: haWords().names });

const device = { ...DEVICE_DEFAULTS };
let drift = 0;
let station = buildBridge(device, drift, words());
let config = { type: `custom:${TAG}` }; // as the editor hands it over: changes only
let editor = null;
const cards = [];

const backend = createBackend({ source: () => station, onMoreInfo: showMoreInfo, onRefresh: () => refresh() });

function refresh() {
  station = buildBridge(device, drift, words());
  const hass = backend.hass();
  for (const { element } of cards) element.hass = hass;
  backend.push();
}

// ------------------------------------------------------------ the settings

function applyConfig(next, fromEditor) {
  config = { type: `custom:${TAG}`, ...next };
  const playground = cards.find((card) => card.role === "playground");
  if (playground) playground.element.setConfig(config);
  // Home Assistant hands every change back to the editor; so does the page.
  if (editor && !fromEditor) editor.setConfig(config);
  $("#yaml").textContent = toYaml(config);
}

function yamlValue(value, indent) {
  if (Array.isArray(value)) {
    if (!value.length) return " []";
    return value.map((item) => `\n${indent}- ${yamlScalar(item)}`).join("");
  }
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `\n${indent}${key}:${yamlValue(item, `${indent}  `)}`)
      .join("");
  }
  return ` ${yamlScalar(value)}`;
}

function yamlScalar(value) {
  if (typeof value !== "string") return String(value);
  const plain = /^[A-Za-z_/][\w ./:-]*$/.test(value) && !/^(true|false|null|yes|no|on|off)$/i.test(value) && !/: |\s$/.test(value);
  return plain ? value : JSON.stringify(value);
}

function toYaml(value) {
  return Object.entries(value)
    .filter(([, item]) => item !== undefined)
    .map(([key, item]) => `${key}:${yamlValue(item, "  ")}`)
    .join("\n");
}

// ------------------------------------------------------------ the editor

async function mountEditor(Card) {
  const mount = $("[data-editor]");
  if (!mount || !Card.getConfigElement) return;
  // The editor writes its words once, when it is built - in Home Assistant
  // it is built anew every time the dialog opens. A new language builds a
  // new one here, open where the old one was.
  const before = editor;
  editor = await Card.getConfigElement();
  if (before) {
    editor._openSuper = before._openSuper;
    editor._activeTabs = before._activeTabs;
  }
  // In Home Assistant an upload goes to its image store. Here the picture
  // stays in the browser.
  editor._uploadBackground = (setImage) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (file) setImage(URL.createObjectURL(file));
    });
    input.click();
  };
  editor.hass = backend.hass();
  editor.setConfig(config);
  editor.addEventListener("config-changed", (event) => {
    event.stopPropagation();
    applyConfig(event.detail.config, true);
    editor.setConfig(config);
  });
  mount.replaceChildren(editor);
}

// ------------------------------------------------------------ the bridge

function syncDevice() {
  for (const input of $$("[data-device]")) {
    const key = input.dataset.device;
    if (input.type === "radio") input.checked = input.value === String(device[key]);
    else input.value = device[key];
  }
  const number = (value, digits) =>
    new Intl.NumberFormat(document.documentElement.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  const show = {
    voltage: `${number(device.voltage, 2)} V · ${batteryPercent(device.voltage)} %`,
    wifi: `${device.wifi} dBm`,
    radio: `${device.radio} dBm`,
  };
  for (const [key, text] of Object.entries(show)) {
    const output = $(`[data-device-output="${key}"]`);
    if (output) output.textContent = text;
  }
  $("#scenario-hint").textContent = TEXT.hints[device.scenario] || "";
}

// ------------------------------------------------------------ more-info

let toastTimer;
function showMoreInfo(state, text) {
  const toast = $("#toast");
  $("#toast-name").textContent = state.attributes.friendly_name || state.entity_id;
  $("#toast-value").textContent = text;
  $("#toast-id").textContent = state.entity_id;
  toast.hidden = false;
  requestAnimationFrame(() => toast.classList.add("is-open"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 5200);
}
function hideToast() {
  const toast = $("#toast");
  toast.classList.remove("is-open");
  setTimeout(() => (toast.hidden = true), 220);
}

// ------------------------------------------------------------ the page

async function start() {
  backend.setLanguage(haLanguage, haWords().status);
  const base = document.documentElement.dataset.base;
  setIconsUrl(`${base}card/mdi-all.json`);
  defineElements();
  await import(/* @vite-ignore */ `${base}card/tibberbridge-card.js`);
  await customElements.whenDefined(TAG);

  for (const mount of $$("[data-card]")) {
    const element = document.createElement(TAG);
    const role = mount.dataset.card;
    const fixed = mount.dataset.config ? JSON.parse(mount.dataset.config) : {};
    element.setConfig({ type: `custom:${TAG}`, ...fixed });
    element.hass = backend.hass();
    mount.replaceChildren(element);
    cards.push({ element, role });
  }
  await mountEditor(customElements.get(TAG));

  // What the bridge reports.
  document.addEventListener("input", (event) => {
    const input = event.target;
    if (!input.dataset || !input.dataset.device) return;
    if (input.type === "radio" && !input.checked) return;
    const key = input.dataset.device;
    device[key] = input.type === "range" ? Number(input.value) : input.value;
    syncDevice();
    refresh();
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.tab) {
      $$("[data-tab]").forEach((item) => item.setAttribute("aria-selected", String(item === button)));
      $$("[data-panel]").forEach((panel) => (panel.hidden = panel.dataset.panel !== button.dataset.tab));
    } else if (button.id === "reset") {
      applyConfig({});
    } else if (button.id === "copy") {
      const done = () => {
        button.textContent = TEXT.copied;
        setTimeout(() => (button.textContent = TEXT.copy), 1600);
      };
      navigator.clipboard.writeText($("#yaml").textContent).then(done, () => {
        const range = document.createRange();
        range.selectNodeContents($("#yaml"));
        getSelection().removeAllRanges();
        getSelection().addRange(range);
      });
    } else if (button.id === "toast-close") {
      hideToast();
    }
  });

  // The cards read light and dark from the page.
  document.addEventListener("themechange", () => {
    refresh();
    if (editor) editor.hass = backend.hass();
  });

  $("#language").addEventListener("change", (event) => {
    haLanguage = event.target.value;
    backend.setLanguage(haLanguage, haWords().status);
    refresh();
    mountEditor(customElements.get(TAG));
  });

  // The bridge is polled on: small movements of the signals now and then.
  let tick = 0;
  setInterval(() => {
    tick += 1;
    drift = Math.sin(tick / 2.3) * 1.2;
    refresh();
  }, 15000);

  syncDevice();
  applyConfig({});
  document.documentElement.classList.add("is-ready");
}

start();
