# Status — Penpot Chart

## Current Version

- **Version**: `1.11.0`
- **Status**: Active — Ready for Penpot Plugin Hub submission
- **Typecheck**: Passing (`tsc --noEmit`, 0 errors)
- **Live QA**: Passing on Penpot Dark & Light themes (`0` console errors)

## Completed Milestones

- 7 native editable chart types (`Donut/Pie`, `Bar`, `Line`, `Area`, `Radar`, `Mixed`, `Scatter`)
- Multi-series data table with CSV/TSV/JSON paste preview and random data generator
- Smart Update in place with layout-aware preservation of manual edits
- Native Penpot Design System UI (`@penpot/plugin-styles`, Dark/Light live `themechange`)
- Parameterized `PLUGIN_BASE` build + GitHub Pages CI/CD workflow (`.github/workflows/pages.yml`)
- Matte Clay 3D Hub icon (`400×400`), cover (`1390×724`), and 3 live QA screenshots

## Roadmap / Backlog

- Submit plugin manifest (`https://pom6i4.github.io/penpot_chart/manifest.json`) to Penpot Plugin Hub
- Optional interactive live SVG preview inside the plugin panel before committing to canvas
- Optional number formatting presets (currency, compact `1.2K`, percentage)
