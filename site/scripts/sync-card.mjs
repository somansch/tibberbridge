// Copies the card the integration ships into the site, so the demo always
// runs the real file, and collects the MDI symbols it can draw.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const integration = join(site, "..", "custom_components", "tibberbridge");
const out = join(site, "public", "card");
mkdirSync(out, { recursive: true });

const source = readFileSync(join(integration, "frontend", "tibberbridge-card.js"), "utf8");
writeFileSync(join(out, "tibberbridge-card.js"), source);
copyFileSync(join(integration, "brand", "icon.png"), join(out, "logo.png"));

// Every symbol the card names.
const names = new Set((source.match(/mdi:[a-z0-9-]+/g) || []).map((n) => n.slice(4)));
const icons = {};
for (const name of [...names].sort()) {
  const file = join(site, "node_modules", "@mdi", "svg", "svg", `${name}.svg`);
  if (!existsSync(file)) continue;
  const path = readFileSync(file, "utf8").match(/ d="([^"]+)"/);
  if (path) icons[name] = path[1];
}
writeFileSync(join(site, "src", "demo", "mdi.json"), JSON.stringify(icons));

// The entities' names and the Status sensor's states as the integration
// translates them.
const entityNames = {};
const translations = join(integration, "translations");
for (const file of readdirSync(translations).sort()) {
  if (!file.endsWith(".json")) continue;
  const entity = JSON.parse(readFileSync(join(translations, file), "utf8")).entity || {};
  const names = {};
  for (const platform of Object.values(entity)) {
    for (const [key, value] of Object.entries(platform)) if (value.name) names[key] = value.name;
  }
  entityNames[file.slice(0, -5)] = { names, status: ((entity.sensor || {}).status || {}).state || {} };
}
writeFileSync(join(site, "src", "demo", "entity-names.json"), JSON.stringify(entityNames));

// The pictures the documentation shows: the repository's own. Animated
// ones are served as they are, the others go through Astro.
const pictures = join(site, "src", "assets", "docs");
const animated = join(site, "public", "docs");
mkdirSync(pictures, { recursive: true });
mkdirSync(animated, { recursive: true });
for (const file of readdirSync(join(site, "..", "docs"))) {
  if (/\.(jpe?g|png|webp|svg)$/i.test(file)) copyFileSync(join(site, "..", "docs", file), join(pictures, file));
  if (/\.gif$/i.test(file)) copyFileSync(join(site, "..", "docs", file), join(animated, file));
}

// The whole set, for the editor's symbol picker. The page fetches it only
// when a picker is opened or a symbol outside the small set is asked for.
const all = {};
const folder = join(site, "node_modules", "@mdi", "svg", "svg");
for (const file of readdirSync(folder).sort()) {
  if (!file.endsWith(".svg")) continue;
  const path = readFileSync(join(folder, file), "utf8").match(/ d="([^"]+)"/);
  if (path) all[file.slice(0, -4)] = path[1];
}
writeFileSync(join(out, "mdi-all.json"), JSON.stringify(all));
console.log(`card copied, ${Object.keys(icons).length} symbols bundled, ${Object.keys(all).length} for the picker`);
