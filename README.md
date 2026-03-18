# Penpot Chart

> Create beautiful, fully editable charts directly on your Penpot canvas.

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-1.8.0-green)
![Penpot](https://img.shields.io/badge/Penpot-plugin-teal)

## Features

- **5 chart types** — Donut/Pie, Bar, Line, Area, Radar
- **Native Penpot elements** — charts are real shapes (rectangles, texts, SVG paths), not images
- **Update in place** — select an existing chart, tweak settings, click Update
- **Collapsible settings panels** — 9 functional groups (Color, Display, Donut, Bar, Line, Area, Radar, Grid, Stroke, Font), all collapsed by default
- **Per-type design controls** — each chart type has its own accordion with relevant sliders
- **Up to 10 data segments** — palettes, labels, and random generators all support 10 segments
- **Stroke settings** — configurable stroke color and width for all chart elements
- **Corner radius as %** — percentage-based rounding (0–100% of max possible)
- **Smooth curves** — monotone cubic interpolation (Fritsch–Carlson), no overshooting
- **Grid customization** — configurable grid line count (2–20) and color for Bar/Line/Area/Radar
- **Flexible data input** — manual editing, random data, CSV / JSON paste
- **Custom palettes** — pick any color with a color picker, save presets
- **8 built-in palettes** — Default, Pastel, Vivid, Ocean, Sunset, Monochrome, Corporate, Neon
- **Any Penpot font** — including custom uploaded fonts, with weight selector
- **Light / Dark theme** — follows Penpot theme in real time
- **Zero runtime dependencies**

## Screenshots

| Donut | Bar | Line |
|:---:|:---:|:---:|
| ![Donut](doc/images/donut.png) | ![Bar](doc/images/bar.png) | ![Line](doc/images/line.png) |

| Area | Radar |
|:---:|:---:|
| ![Area](doc/images/area.png) | ![Radar](doc/images/radar.png) |

## Installation

### From Penpot Plugin Hub

*(Coming soon — pending submission to the [Penpot Plugin Hub](https://penpot.app/penpothub))*

Once published, you'll be able to install it directly from **Plugin Manager** inside Penpot.

### Self-hosted Penpot

If you run your own Penpot instance, you can host the plugin on the same server:

1. Build the plugin: `npm run build`
2. Copy the contents of `dist/` to a directory served by your web server (e.g. `/var/www/app/plugins/chart/`)
3. Make sure `manifest.json` is accessible at a public URL
4. In Penpot → **Plugin Manager** (🧩) → paste your manifest URL (e.g. `https://your-penpot-server.com/plugins/chart/manifest.json`)
5. Click **Install** → **Allow** → **Open**

> **Updating:** After deploying a new version, users must uninstall the plugin (🗑️) in Plugin Manager and reinstall it. The manifest and sandbox code are cached at install time.

> **Note:** Penpot's internal nginx may redirect `.json` files with a 301. If `manifest.json` returns a redirect, add a dedicated nginx location block for it. See [deployment notes](doc/DEPLOYMENT.md) for details.

### Local development

```bash
git clone https://github.com/pom6i4/penpot_chart.git
cd penpot_chart
npm install
npm run serve
```

In Penpot → **Plugin Manager** → paste `http://localhost:4401/manifest.json` → **Install** → **Allow** → **Open**

## Quick Start

1. Open the plugin from Penpot's Plugin Manager
2. Pick a chart type (Donut, Bar, Line, Area, Radar)
3. Enter data manually, click **Random** for sample data, or paste CSV/JSON
4. Customize palette, toggle labels/values/legend/grid
5. Adjust design controls (Ring Thickness, Bar Width, Line Width, etc.)
6. Click **Generate** — chart appears on canvas as grouped native shapes

### Update an existing chart

1. Select a chart group on canvas
2. Plugin loads its settings automatically
3. Modify anything → click **Update Chart**
4. Selection stays — keep editing and updating as needed
5. To create a **new** chart — click empty canvas to deselect, then Generate

## Chart Types

### Donut / Pie

Ring chart with customizable thickness (100% = solid pie) and start angle.

| Control | Range | Description |
|---------|-------|-------------|
| Ring Thickness | 10–100% | Ring width. 100% = solid pie |

| Corner Radius | 0–100% | Segment corner rounding (% of max possible) |
| Start Angle | 0–360° | Rotation offset (15° steps) |

### Bar

Vertical bar chart with labels, values, and optional grid. Supports single, stacked, and grouped modes for multi-series data.

| Control | Range | Description |
|---------|-------|-------------|
| Mode | Single / Stacked / Grouped | Bar chart sub-type (stacked = accumulated, grouped = side-by-side) |
| Bar Width | 10–100% | Bar width (% of slot width) |
| Corner Radius | 0–100% | Bar corner rounding. 100% = pill shape |
| Grid Lines | 1–10 | Number of horizontal grid lines |
| Grid Color | picker | Grid line color (default `#EEEEEE`) |

### Line

Line chart with data points and optional curve smoothing.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Point Size | 0–128 | Data point radius (0 = hidden) |
| Smooth Curve | on/off | Monotone cubic interpolation (no overshooting) |
| Grid Lines | 2–10 | Number of horizontal grid lines |
| Grid Color | picker | Grid line color |

### Area

Filled area chart — like Line, but with a colored fill under the curve.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Fill Opacity | 0–100% | Fill transparency |
| Smooth Curve | on/off | Monotone cubic interpolation |
| Grid Lines | 2–10 | Number of horizontal grid lines |
| Grid Color | picker | Grid line color |

### Radar

Spider/radar chart for multi-axis data comparison.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Point Size | 0–128 | Data point radius |
| Fill Opacity | 0–100% | Fill transparency |
| Grid Levels | 2–8 | Number of concentric rings |

### Common controls (all types)

| Control | Description |
|---------|-------------|
| Stroke Width | Outline width (0–10, 0 = no stroke) |
| Stroke Color | Outline color |
| Font Size | Base font size (8–24px) |
| Weight | Regular, Semi-Bold, Bold |
| Font Family | Any Penpot font, including uploaded |

## Data Import

| Format | Example |
|--------|---------|
| **CSV (2-col)** | `Alpha, 34` (comma / tab / semicolon separated) |
| **CSV (multi)** | `Label, 2024, 2025, 2026` (auto-detects multi-series for stacked/grouped) |
| **JSON** | `[{"label":"A","value":10},{"label":"B","value":20}]` |
| **Direct paste** | Ctrl+V tabular data directly into the data table |
| **Manual** | Add/edit/delete rows in the data table |

## Output Structure

Charts are created as **grouped native Penpot shapes**:

```
Chart: donut
├── Title
├── Segments
│   ├── Segment: Alpha
│   ├── Segment: Beta
│   └── ...
├── Values
├── Center
└── Legend
```

All elements are standard Penpot objects — change colors, edit text, move, scale, export to PNG/SVG.

## Tech Stack

- TypeScript
- Vite (dual build: UI bundle + IIFE sandbox plugin)
- Penpot Plugin API

## Contributing

Pull requests and issues are welcome! Please open an issue first to discuss what you'd like to change.

## Author

**Roman Kuligin** — [GitHub](https://github.com/pom6i4)

## License

[MIT](LICENSE) — free to use, modify, and distribute.
