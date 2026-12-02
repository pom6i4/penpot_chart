import fs from "node:fs";
import path from "node:path";

function normalizeBase(raw) {
  const trimmed = (raw || "/").trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLead = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLead.endsWith("/") ? withLead : `${withLead}/`;
}

const base = normalizeBase(process.env.PLUGIN_BASE);
const manifest = {
  name: "Penpot Chart",
  description:
    "Create editable native charts (Donut, Bar, Line, Area, Radar, Mixed, Scatter) from manual, random, or CSV/JSON data.",
  code: `${base}plugin.js`,
  icon: `${base}icon.png`,
  permissions: ["content:read", "content:write"],
};

const outPath = path.resolve("dist/manifest.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
console.log(`[penpot-chart] Generated dist/manifest.json with base="${base}"`);
