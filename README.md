# Penpot Chart

> Create beautiful, fully editable charts directly on your Penpot canvas.

![License](https://img.shields.io/badge/license-MIT-blue)
![Version](https://img.shields.io/badge/version-1.10.3-green)
![Penpot](https://img.shields.io/badge/Penpot-plugin-teal)

## Features

- **7 chart types** — Donut/Pie, Bar, Line, Area, Radar, Mixed, Scatter
- **Native Penpot elements** — charts are real shapes (rectangles, texts, SVG paths), not images
- **Update in place** — select an existing chart, tweak settings, click Update
- **Organized settings panels** — 6 accordion groups in logical order: Chart Shape → Display → Color → Stroke → Grid → Font
- **Per-type design controls** — each chart type has its own accordion with relevant sliders
- **Up to 10 data segments** — palettes, labels, and random generators all support 10 segments
- **Independent H/V grid** — separate horizontal and vertical grid toggles with individual line counts and shared color picker
- **Stroke settings** — configurable stroke color and width for Bar, Line, Area, Mixed
- **Corner radius as %** — percentage-based rounding (0–100% of max possible)
- **Smooth curves** — monotone cubic interpolation (Fritsch–Carlson), no overshooting
- **Flexible data input** — manual editing, random data, CSV / JSON paste with auto-parse on paste
- **Custom palettes** — pick any color with a color picker, save presets
- **8 built-in palettes** — Default, Pastel, Vivid, Ocean, Sunset, Monochrome, Corporate, Neon
- **6 font families** — Source Sans Pro, Inter, Roboto, Open Sans, Noto Sans, Montserrat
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
2. Pick a chart type (Donut, Bar, Line, Area, Radar, Mixed, Scatter)
3. Enter data manually, click **Random** for sample data, or paste CSV/JSON (auto-parsed on paste)
4. Customize palette, toggle labels/values/legend/grid
5. Adjust design controls (Ring Thickness, Bar Width, Line Width, etc.)
6. Click **Create Chart** — chart appears on canvas as grouped native shapes

### Update an existing chart

1. Select a chart group on canvas
2. Plugin loads its settings automatically
3. Modify anything → click **Update Chart**
4. Selection stays — keep editing and updating as needed
5. To create a **new** chart — click empty canvas to deselect, then Generate

**Smart Update** preserves manual edits:
- **Scale** — if you resized the chart group, the new chart keeps those dimensions
- **Rotation** — any rotation applied to the group is preserved
- **Hidden sub-groups** — if you hid Legend, Grid, or Title, they stay hidden after Update
- **Text positions** — manually moved labels, values, and title keep their positions (when data count unchanged)
- **Fonts** — custom font family, weight, and size on text elements are preserved
- **Text color** — custom fill color on text elements is preserved
- **Opacity** — group opacity is preserved
- **Blend mode** — non-normal blend modes are preserved
- **Shadow & blur** — drop shadows and blur effects on the group are preserved
- **Group name** — if you renamed the chart group, the custom name is kept
- **Constraints** — responsive constraints (center, scale, stretch) are preserved
- **Export settings** — configured PNG/SVG/PDF exports are preserved
- **Grid guides** — grid/layout guides on the group are preserved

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
| Mode | Single / Stacked / Grouped / Stacked+Grouped | Bar chart sub-type |
| Group Size | 2–10 | Series per stacked group (Stacked+Grouped only) |
| Bar Width | 10–100% | Bar width (% of slot width) |
| Bar Gap | 0–50% | Gap between bars |
| Corner Radius | 0–100% | Bar corner rounding. 100% = pill shape |
| Horizontal | on/off | Flip bars to horizontal orientation |
| Floating | on/off | Floating bar mode |

### Line

Line chart with data points and optional curve smoothing.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Point Size | 0–128 | Data point radius (0 = hidden) |
| Smooth Curve | on/off | Monotone cubic interpolation (no overshooting) |
| Stepped | Off / Before / After / Middle | Stepped line mode |
| Dash | Solid / Dashed / Dotted / Dash-Dot | Line dash style |

### Area

Filled area chart — like Line, but with a colored fill under the curve.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Fill Opacity | 0–100% | Fill transparency |
| Smooth Curve | on/off | Monotone cubic interpolation |
| Stacked | on/off | Stack multiple area series |
| Gradient Fill | on/off | Gradient from solid to transparent |
| Dash | Solid / Dashed / Dotted / Dash-Dot | Line dash style |

### Radar

Spider/radar chart for multi-axis data comparison.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Stroke thickness |
| Point Size | 0–128 | Data point radius |
| Fill Opacity | 0–100% | Fill transparency |
| Grid Levels | 2–8 | Number of concentric rings |

### Mixed

Combines bar and line series on the same chart.

| Control | Range | Description |
|---------|-------|-------------|
| Line Width | 1–128 | Line series stroke thickness |
| Point Size | 0–128 | Data point radius |

### Scatter

Displays data as individual points (dots). No connecting lines.

| Control | Range | Description |
|---------|-------|-------------|
| Point Size | 1–128 | Dot radius |

### Common controls

**Display** (all types): Title, Labels, Values, Legend toggles. Grid / Grid Values / Center Total filtered per chart type.

**Grid** (Bar, Line, Area, Radar, Mixed, Scatter):

| Control | Description |
|---------|-------------|
| Horizontal | Toggle + line count (1–20) |
| Vertical | Toggle + line count (1–20) |
| Grid Color | Shared color picker (default `#888888`) |

**Stroke** (Bar, Line, Area, Mixed):

| Control | Description |
|---------|-------------|
| Stroke Width | Outline width (0–10, 0 = no stroke) |
| Stroke Color | Outline color |

**Font** (all types):

| Control | Description |
|---------|-------------|
| Font Size | Base font size (8–24px) |
| Weight | Regular, Semi-Bold, Bold |
| Family | Source Sans Pro, Inter, Roboto, Open Sans, Noto Sans, Montserrat |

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
