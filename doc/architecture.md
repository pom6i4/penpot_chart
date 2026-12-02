# Architecture — Penpot Chart

## Overview

Penpot Chart uses Penpot's standard two-context plugin architecture with zero runtime dependencies:

1. **UI iframe (`index.html` + `src/main.ts` + `src/ui.css`)** — renders the native Penpot inspector UI (`@penpot/plugin-styles`), manages chart data, CSV/JSON parsing, palettes/presets (`localStorage`), and live `themechange` sync.
2. **SES Sandbox (`src/plugin.ts` + `src/charts/*` + `src/data/*`)** — receives `ChartSpec` via `penpot.ui.onMessage`, builds platform-agnostic `ChartOp[]` geometry operations, and executes them against the Penpot Plugin API inside a single `penpot.history.undoBlockBegin/Finish` transaction.

## Build & Origin Resolution (`PLUGIN_BASE`)

Penpot resolves `manifest.json` paths (`code`, `icon`) and `penpot.ui.open(...)` URLs against the **host origin**, not relative to the manifest directory.

- `vite.config.ts` performs a dual build:
  - UI build → `dist/index.html`, `dist/index.js`, `dist/assets/*.css`
  - Plugin sandbox build (`BUILD_TARGET=plugin`) → single IIFE `dist/plugin.js` with `__PLUGIN_BASE__` injected from `process.env.PLUGIN_BASE` (default `"/"`).
- `scripts/generate-manifest.mjs` generates `dist/manifest.json` using the same `PLUGIN_BASE`:
  - Local dev: `/`
  - GitHub Pages (`.github/workflows/pages.yml`): `/penpot_chart/`
  - Self-hosted subpath: e.g. `/plugins/chart/`

## Chart Geometry Pipeline

All 7 chart generators (`donut.ts`, `bar.ts`, `line.ts`, `area.ts`, `radar.ts`, `mixed.ts`, `scatter.ts`) are pure functions returning `ChartOp[]`:

- `create_shape_svg` — SVG paths for arcs (rounded or crisp), curves (Fritsch–Carlson monotone cubic interpolation), stepped lines, gradient areas, radar polygons, and scatter dots
- `create_rect` — crisp rectangles for bars (including per-corner radii), grid lines, baselines, and legend dots
- `create_text` — native editable Penpot text layers with resolved font variants

`executeOps()` groups shapes into deterministic sub-groups (`Grid`, `Data`/`Bars`/`Segments`, `Center`, `Values`, `Labels`, `Legend`, `Title`) wrapped inside a top-level `Chart: <title>` group with an invisible `Bounds` rectangle enforcing exact `W × H` dimensions.

## Smart Update Lifecycle

1. Every created chart group stores its serialized `ChartSpec` via `group.setPluginData("chart-spec", JSON.stringify(spec))`.
2. `penpot.on("selectionchange")` inspects single selection; if a chart group is selected, its spec is sent to the UI (`chart-selected`), switching the CTA to **Update Chart**.
3. On `update`, the sandbox captures transform/visual state (position, canvas resize refit >2%, rotation, numeric opacity, blend mode, shadows, blur, custom name, constraints, exports, hidden sub-groups, custom text edits/fonts/colors), rebuilds the chart, and selectively restores text `(dx, dy)` offsets **only when layout-affecting parameters are unchanged**.
