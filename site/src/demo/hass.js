// A stand-in for the part of Home Assistant the card talks to: the two
// elements it draws with, and a `hass` object that formats states and
// answers the card's subscription from the simulated bridge.
import bundled from "./mdi.json";
import HA_WORDS from "../i18n/ha-words.json";

// The symbols the card itself names come with the page; the whole set is
// fetched the first time something else is asked for.
const icons = { ...bundled };
const waiting = new Set();
let allIcons = null;
let iconsUrl = "";

export function setIconsUrl(url) {
  iconsUrl = url;
}

export function loadAllIcons() {
  if (!allIcons) {
    allIcons = fetch(iconsUrl)
      .then((response) => response.json())
      .then((set) => {
        Object.assign(icons, set);
        for (const element of waiting) element._draw();
        waiting.clear();
        return icons;
      })
      .catch(() => icons);
  }
  return allIcons;
}

const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// Home Assistant's own words for its action picker, read from its frontend.
let pickerLanguage = "en";
const haWords = () => HA_WORDS[pickerLanguage] || HA_WORDS.en;
const ACTION_FIELDS = {
  navigate: ["navigation_path", "navigation_path", "/lovelace/energy"],
  url: ["url_path", "url_path", "http://192.168.1.40"],
  "perform-action": ["perform_action", "action", "light.turn_on"],
};

const SELECTOR_STYLE = `
  :host { display: block; position: relative; font: inherit; }
  .box {
    display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 12px; box-sizing: border-box;
    border-radius: 6px 6px 0 0; border-bottom: 1px solid var(--secondary-text-color, #727272);
    background: var(--input-fill-color, rgb(127 127 127 / 0.12)); color: var(--primary-text-color);
  }
  .box:focus-within { border-bottom: 2px solid var(--primary-color, #03a9f4); }
  .box + .box { margin-top: 8px; }
  input, select {
    flex: 1; min-width: 0; height: 46px; border: 0; outline: 0; background: none; color: inherit; font: inherit;
  }
  select option { color: #212121; background: #fff; }
  button.clear { border: 0; background: none; color: var(--secondary-text-color); cursor: pointer; font-size: 18px; line-height: 1; padding: 4px; }
  ha-icon { flex: none; color: var(--secondary-text-color); }
  .list {
    position: absolute; z-index: 50; left: 0; right: 0; top: 100%; max-height: 264px; overflow-y: auto; margin: 2px 0 0; padding: 4px 0;
    list-style: none; border-radius: 8px; background: var(--card-background-color, #fff); color: var(--primary-text-color);
    box-shadow: 0 4px 18px rgb(0 0 0 / 0.3);
  }
  .list li { display: flex; align-items: center; gap: 12px; padding: 7px 12px; cursor: pointer; font-size: 0.92em; }
  .list li:hover, .list li.is-active { background: rgb(127 127 127 / 0.16); }
  .list .none { cursor: default; color: var(--secondary-text-color); }
`;

// ---------------------------------------------------------------- elements

export function defineElements() {
  defineSelector();
  if (!customElements.get("ha-card")) {
    customElements.define(
      "ha-card",
      class extends HTMLElement {
        constructor() {
          super();
          this.attachShadow({ mode: "open" }).innerHTML = `<style>
            :host {
              display: block;
              box-sizing: border-box;
              position: relative;
              background: var(--ha-card-background, var(--card-background-color, #fff));
              border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
              border-radius: var(--ha-card-border-radius, 12px);
              color: var(--primary-text-color);
              transition: background-color .25s, border-color .25s;
            }
          </style><slot></slot>`;
        }
      },
    );
  }
  if (!customElements.get("ha-icon")) {
    customElements.define(
      "ha-icon",
      class extends HTMLElement {
        static get observedAttributes() {
          return ["icon"];
        }
        constructor() {
          super();
          this.attachShadow({ mode: "open" });
        }
        set icon(value) {
          this._icon = value;
          this._draw();
        }
        get icon() {
          return this._icon;
        }
        attributeChangedCallback(_name, _old, value) {
          this._icon = value;
          this._draw();
        }
        connectedCallback() {
          this._draw();
        }
        disconnectedCallback() {
          waiting.delete(this);
        }
        _draw() {
          const name = String(this._icon || "").replace(/^mdi:/, "");
          const path = icons[name] || "";
          if (name && !path && this.isConnected) {
            // Not in the small set: wait for the whole one.
            waiting.add(this);
            loadAllIcons();
          }
          this.shadowRoot.innerHTML = `<style>
            :host { display: inline-flex; align-items: center; justify-content: center;
              width: var(--mdc-icon-size, 24px); height: var(--mdc-icon-size, 24px); vertical-align: middle; }
            svg { width: 100%; height: 100%; fill: currentColor; display: block; }
          </style><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
        }
      },
    );
  }
}

// Home Assistant's own picker, as far as the card's editor uses it: a symbol
// and a tap action. It takes `selector` and `value` and answers with a
// "value-changed" event, as the real one does.
function defineSelector() {
  if (customElements.get("ha-selector")) return;
  customElements.define(
    "ha-selector",
    class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this._value = undefined;
        this._selector = {};
      }
      set selector(selector) {
        this._selector = selector || {};
        this._build();
      }
      get selector() {
        return this._selector;
      }
      set value(value) {
        this._value = value;
        this._sync();
      }
      get value() {
        return this._value;
      }
      set hass(_hass) {}
      connectedCallback() {
        this._build();
      }
      _emit(value) {
        this._value = value;
        this.dispatchEvent(new CustomEvent("value-changed", { detail: { value }, bubbles: true, composed: true }));
      }
      _build() {
        if (!this.isConnected) return;
        if ("icon" in this._selector) this._buildIcon();
        else if ("ui_action" in this._selector) this._buildAction();
        else this.shadowRoot.innerHTML = "";
        this._sync();
      }
      _sync() {
        const root = this.shadowRoot;
        if ("icon" in this._selector) {
          const input = root.querySelector("input");
          if (!input) return;
          if (!input.matches(":focus")) input.value = this._value || "";
          root.querySelector("ha-icon").icon = this._value || "";
          root.querySelector(".clear").hidden = !this._value;
        } else if ("ui_action" in this._selector) {
          const select = root.querySelector("select");
          if (!select) return;
          const action = (this._value && this._value.action) || "";
          select.value = action;
          const field = ACTION_FIELDS[action];
          const row = root.querySelector(".extra");
          row.hidden = !field;
          if (field) {
            const input = row.querySelector("input");
            input.placeholder = field[2];
            input.setAttribute("aria-label", haWords()[field[1]]);
            if (!input.matches(":focus")) input.value = (this._value && this._value[field[0]]) || "";
          }
        }
      }
      _buildIcon() {
        const root = this.shadowRoot;
        root.innerHTML = `<style>${SELECTOR_STYLE}</style>
          <div class="box">
            <ha-icon></ha-icon>
            <input type="text" autocomplete="off" spellcheck="false" placeholder="mdi:" aria-label="Icon">
            <button class="clear" type="button" aria-label="Clear" hidden>&times;</button>
          </div>
          <ul class="list" hidden></ul>`;
        const input = root.querySelector("input");
        const list = root.querySelector(".list");
        let open = false;
        const show = async () => {
          open = true;
          const set = await loadAllIcons();
          if (!open) return;
          const words = input.value.replace(/^mdi:/, "").toLowerCase().split(/[\s-]+/).filter(Boolean);
          const hits = [];
          for (const name of Object.keys(set)) {
            if (words.every((word) => name.includes(word))) hits.push(name);
            if (hits.length >= 80) break;
          }
          list.innerHTML = hits.length
            ? hits.map((name) => `<li data-name="${name}"><ha-icon icon="mdi:${name}"></ha-icon>mdi:${escapeHtml(name)}</li>`).join("")
            : '<li class="none">No matching icon</li>';
          list.hidden = false;
        };
        const close = () => {
          open = false;
          list.hidden = true;
        };
        input.addEventListener("focus", show);
        input.addEventListener("input", show);
        input.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            close();
            input.blur();
          } else if (event.key === "Enter") {
            const first = list.querySelector("li[data-name]");
            if (first && !list.hidden) pick(first.dataset.name);
          }
        });
        input.addEventListener("blur", () => setTimeout(close, 150));
        const pick = (name) => {
          input.value = `mdi:${name}`;
          close();
          input.blur();
          this._emit(`mdi:${name}`);
          this._sync();
        };
        // mousedown, so the pick lands before the field loses the focus.
        list.addEventListener("mousedown", (event) => {
          const item = event.target.closest("li[data-name]");
          if (!item) return;
          event.preventDefault();
          pick(item.dataset.name);
        });
        root.querySelector(".clear").addEventListener("click", () => {
          input.value = "";
          this._emit(undefined);
          this._sync();
        });
      }
      _buildAction() {
        const root = this.shadowRoot;
        const words = haWords();
        const actions = (this._selector.ui_action && this._selector.ui_action.actions) || Object.keys(words.actions);
        root.innerHTML = `<style>${SELECTOR_STYLE}</style>
          <div class="box">
            <select aria-label="${escapeHtml(words.action)}">
              <option value="">${escapeHtml(words.actions.default)}</option>
              ${actions.map((action) => `<option value="${action}">${escapeHtml(words.actions[action] || action)}</option>`).join("")}
            </select>
          </div>
          <div class="box extra" hidden><input type="text" autocomplete="off" spellcheck="false"></div>`;
        const select = root.querySelector("select");
        const input = root.querySelector(".extra input");
        select.addEventListener("change", () => {
          this._emit(select.value ? { action: select.value } : undefined);
          this._sync();
        });
        input.addEventListener("change", () => {
          const field = ACTION_FIELDS[select.value];
          if (!field) return;
          const value = { action: select.value };
          if (input.value) value[field[0]] = input.value;
          this._emit(value);
        });
      }
    },
  );
}

// ---------------------------------------------------------------- the words

// Home Assistant's own words for the states of a binary sensor, by device
// class: on, off. Read from its translations.
const BINARY = {
  en: { connectivity: ["Connected", "Disconnected"], update: ["Update available", "Up-to-date"], plug: ["Plugged in", "Unplugged"] },
  de: { connectivity: ["Verbunden", "Getrennt"], update: ["Update verfügbar", "Aktuell"], plug: ["Eingesteckt", "Ausgesteckt"] },
  nb: { connectivity: ["Tilkoblet", "Frakoblet"], update: ["Oppdatering tilgjengelig", "Oppdatert"], plug: ["Plugget inn", "Koblet fra"] },
  sv: { connectivity: ["Ansluten", "Frånkopplad"], update: ["Uppdatering tillgänglig", "Uppdaterad"], plug: ["Inkopplad", "Urkopplad"] },
  nl: { connectivity: ["Verbonden", "Verbroken"], update: ["Update beschikbaar", "Up-to-date"], plug: ["Ingeplugd", "Losgekoppeld"] },
};

// How many decimals Home Assistant shows for a class of sensor by default.
const DECIMALS = { temperature: 0, battery: 0, voltage: 2, signal_strength: 0 };

// The Status sensor's states in Home Assistant's language: the
// integration's own translations, set by the page.
let statusWords = {};

function formatState(language, state) {
  if (!state) return "";
  const { device_class: cls, unit_of_measurement: unit } = state.attributes;
  if (state.state === "unavailable" || state.state === "unknown") return "–";
  const binary = (BINARY[language] || BINARY.en)[cls];
  if (binary && state.entity_id.startsWith("binary_sensor.")) return binary[state.state === "on" ? 0 : 1];
  if (cls === "enum") return statusWords[state.state] || state.state;
  if (cls === "timestamp") {
    return new Date(state.state).toLocaleString(language, { dateStyle: "medium", timeStyle: "short" });
  }
  if (state.entity_id.startsWith("date.")) {
    return new Date(`${state.state}T00:00:00`).toLocaleDateString(language, { dateStyle: "medium" });
  }
  const number = Number(state.state);
  if (state.state === "" || Number.isNaN(number)) return String(state.state);
  const digits = DECIMALS[cls] ?? 0;
  const text = new Intl.NumberFormat(language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(number);
  return unit ? `${text} ${unit}` : text;
}

// ---------------------------------------------------------------- hass

// `source()` returns what the bridge looks like right now:
// { payload, states }. `calls` hears what the card asks for.
export function createBackend({ source, onMoreInfo, onRefresh }) {
  const listeners = new Set();
  let language = "en";

  // A battery that has been draining since the day the card asks back to:
  // lithium cells, which hold their voltage and fall off near the end.
  function batteryHistory(message) {
    const result = {};
    const start = new Date(message.start_time).getTime();
    const step = message.period === "day" ? 86400000 : 3600000;
    const { states } = source();
    for (const id of message.statistic_ids || []) {
      const now = Number(states[id] && states[id].state);
      if (Number.isNaN(now)) continue;
      const rows = [];
      const count = Math.max(2, Math.floor((Date.now() - start) / step));
      for (let i = 0; i <= count; i++) {
        const age = (count - i) / count;
        const wobble = Math.sin(i * 1.7) * 0.5;
        const mean = now + (100 - now) * Math.pow(age, 0.45) + wobble;
        rows.push({ start: start + i * step, mean: Math.max(0, Math.min(100, mean)) });
      }
      result[id] = rows;
    }
    return result;
  }

  function hass() {
    const { states } = source();
    return {
      states,
      entities: {},
      devices: {},
      areas: {},
      language,
      selectedLanguage: language,
      locale: { language, number_format: "language", time_format: "language", date_format: "language" },
      config: { language, time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      themes: { darkMode: document.documentElement.dataset.theme === "dark" },
      user: { id: "demo", name: "Demo", is_admin: true },
      localize: () => "",
      formatEntityState: (state) => formatState(language, state),
      formatEntityAttributeValue: (state, key) => String((state && state.attributes[key]) ?? ""),
      callService: async () => ({}),
      callApi: async () => {
        throw new Error("demo");
      },
      callWS: async (message) => {
        if (message.type === "recorder/statistics_during_period") return batteryHistory(message);
        if (message.type === "tibberbridge/entries") {
          const { payload } = source();
          return [{ entry_id: payload.entry_id, name: payload.name }];
        }
        if (message.type === "tibberbridge/refresh") {
          if (!source().payload.ok) throw { code: "bridge_error", message: "The bridge does not answer" };
          if (onRefresh) onRefresh();
          return null;
        }
        throw { code: "unknown_command", message: "demo" };
      },
      connection: {
        connected: true,
        subscribeMessage: async (callback) => {
          listeners.add(callback);
          queueMicrotask(() => callback(source().payload));
          return () => listeners.delete(callback);
        },
        subscribeEvents: async () => () => {},
        sendMessagePromise: async () => {
          throw { code: "unknown_command", message: "demo" };
        },
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    };
  }

  // A click on a value asks Home Assistant for that entity's dialog.
  window.addEventListener("hass-more-info", (event) => {
    const id = event.detail && event.detail.entityId;
    const state = id && source().states[id];
    if (state && onMoreInfo) onMoreInfo(state, formatState(language, state));
  });

  return {
    hass,
    setLanguage(code, words) {
      language = code;
      pickerLanguage = code;
      statusWords = words || {};
    },
    // New measurements: the card hears them the way it does in Home Assistant.
    push() {
      const { payload } = source();
      for (const callback of listeners) callback(payload);
    },
  };
}
