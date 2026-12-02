# Penpot Chart

> Create editable native charts directly on your Penpot canvas — Donut/Pie, Bar, Line, Area, Radar, Mixed, and Scatter — from manual data, random samples, or CSV/JSON paste.

<p align="center">
  <img src="assets/cover-1390x724.png" alt="Penpot Chart Cover" width="760" />
</p>

[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.11.0-0d9488)](CHANGELOG.md)
[![Penpot](https://img.shields.io/badge/Penpot-Plugin-7efff5?labelColor=18181a)](https://penpot.app/plugins)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6)](tsconfig.json)
[![Zero Deps](https://img.shields.io/badge/runtime%20deps-0-16a34a)](package.json)

## Features

- **7 chart types** — Donut/Pie, Bar (Single, Stacked, Grouped, Stacked+Grouped, Horizontal, Floating), Line (Smooth, Stepped, Dashed), Area (Smooth, Stacked, Gradient Fill), Radar, Mixed (Bar + Line), and Scatter
- **100% native Penpot shapes** — every chart is built from real editable shapes (rectangles, text layers, SVG vector paths) organized into structured layer sub-groups (`Grid`, `Bars`/`Data`/`Segments`, `Center`, `Values`, `Labels`, `Legend`, `Title`)
- **Smart Update in place** — select an existing chart group to load its settings automatically and update it in place while preserving position, rotation, opacity, blend mode, shadows, blur, constraints, custom group name, hidden sub-groups, custom text edits, and canvas resize refits
- **Native Penpot UI** — built directly on `@penpot/plugin-styles` (`Work Sans`, Dark `#18181a` + Mint `#7efff5` and Light `#ffffff` + Violet `#6911d4`) with live `themechange` synchronization
- **Flexible data input** — manual table editing, multi-series columns (`+ Series` / `− Series`), random sample generator, and CSV/TSV/JSON paste with preview table
- **Palettes & Typography** — 8 built-in palettes (Default, Pastel, Vivid, Ocean, Sunset, Monochrome, Corporate, Neon), custom color swatches with local presets, and live Penpot font catalog with automatic weight variant resolution
- **Zero runtime dependencies** — runs 100% client-side with zero external network calls

## Screenshots

| Donut (Dark Theme) | Grouped Bar (Dark Theme) |
|:---:|:---:|
| ![Donut Dark](assets/screenshots/01-donut-dark.png) | ![Grouped Bar Dark](assets/screenshots/02-bar-dark.png) |

| Smooth Line (Dark Theme) | Multi-Series Radar (Dark Theme) |
|:---:|:---:|
| ![Smooth Line Dark](assets/screenshots/03-line-dark.png) | ![Radar Dark](assets/screenshots/04-radar-dark.png) |

| Smooth Gradient Area (Light Theme) |
|:---:|
| ![Smooth Area Light](assets/screenshots/05-area-light.png) |

## Installation

### From Penpot Plugin Hub / GitHub Pages

1. Open any file in Penpot
2. Open **Plugin Manager** (`Ctrl+Alt+P` / Plugins menu)
3. Paste the hosted manifest URL:

```text
https://pom6i4.github.io/penpot_chart/manifest.json
```

4. Click **Install** → **Allow** → **Open**

### Self-hosted Penpot

Because Penpot resolves `manifest.json` (`code`, `icon`) and `penpot.ui.open(...)` relative to the host origin, pass your subpath via `PLUGIN_BASE` at build time:

```bash
npm ci
PLUGIN_BASE=/plugins/chart/ npm run build
```

Deploy the contents of `dist/` to `/plugins/chart/` on your web server and install `https://your-penpot-domain.example/plugins/chart/manifest.json` in Plugin Manager.

> **Updating:** After deploying a new version, uninstall and reinstall the plugin in Penpot's Plugin Manager so the updated manifest and sandbox bundle are reloaded.

### Local Development

```bash
git clone https://github.com/pom6i4/penpot_chart.git
cd penpot_chart
npm install
npm run serve
```

In Penpot → **Plugin Manager** → paste `http://localhost:4401/manifest.json` → **Install** → **Allow** → **Open**.

## Quick Start

1. Open **Penpot Chart** from Plugin Manager
2. Choose a chart type (`Donut`, `Bar`, `Line`, `Area`, `Radar`, `Mixed`, `Scatter`)
3. Edit the table manually, click **Random**, or click **Paste CSV** (auto-parses CSV/TSV/JSON with a preview table)
4. Expand any inspector accordion (`Shape`, `Display`, `Color`, `Stroke`, `Grid`, `Font`) to customize styling
5. Set dimensions (`W × H`) and click **Create Chart**

### Updating an Existing Chart

1. Select any `Chart: ...` group on the canvas — the plugin automatically loads its saved spec and switches the CTA to **Update Chart**
2. Adjust data or visual settings and click **Update Chart**
3. To create a separate chart, click empty canvas to deselect and click **Create Chart**

## Data Import Formats

| Format | Example |
|---|---|
| **CSV (2 columns)** | `Alpha, 34` (comma, tab, or semicolon separated) |
| **CSV (multi-series)** | `Label, Q1, Q2, Q3` (auto-detects multi-series for Bar, Line, Area, Radar, Mixed, Scatter) |
| **JSON** | `[{"label":"A","value":10},{"label":"B","value":20}]` |
| **Direct table paste** | Paste spreadsheet cells directly into the data table |

## Output Layer Structure

```text
Chart: Quarterly Mix
├── Title
├── Legend
├── Labels
├── Values
├── Center
├── Segments / Bars / Data
├── Grid
└── Bounds
```

## Architecture & Docs

- [Architecture Overview](doc/architecture.md)
- [Penpot Plugin Hub Submission Guide](doc/store-submission.md)
- [Status & Roadmap](STATUS.md)
- [Changelog](CHANGELOG.md)

## Tech Stack

- TypeScript 5.8 (strict mode)
- Vite 6 (dual build: UI bundle + IIFE sandbox `plugin.js`)
- `@penpot/plugin-types` & `@penpot/plugin-styles`

## Author

**Roman Kuligin** — [GitHub](https://github.com/pom6i4)

## License

[MIT](LICENSE)
