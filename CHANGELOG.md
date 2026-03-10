# Changelog

All notable changes to this project will be documented in this file.

## [1.4.1] — 2026-03-10

### Added
- **Production deployment**: plugin deployed to self-hosted Penpot instance
- **Screenshots in USER_GUIDE**: production screenshots for all 5 chart types
- **Deployment documentation**: installation instructions for self-hosted Penpot
- **Bilingual documentation**: English README + Russian USER_GUIDE

### Fixed
- Duplicate plugin title (window title + internal header) — removed internal header
- Plugin window height increased from 760px to 900px for full UI visibility
- Plugin `ui.open` path resolution on same-domain deployment
- Nginx `manifest.json` serving via dedicated override (bypass Penpot 301 redirect)

### Changed
- USER_GUIDE restructured by chart type (each type has its own block with screenshot, parameters, and layer structure)
- `manifest.json` uses absolute paths for same-domain compatibility

## [1.4.0] — 2026-03-10

### Added
- **Per-chart-type design controls**: each chart type now shows only its relevant sliders in the Design section
  - **Donut**: Ring Thickness, Segment Gap, Start Angle
  - **Bar**: Bar Gap, Corner Radius
  - **Line**: Line Width, Point Size, Smooth Curve toggle
  - **Area**: Line Width, Fill Opacity, Smooth Curve toggle
  - **Radar**: Line Width, Point Size, Fill Opacity, Grid Levels
- All 5 chart builders updated to use slider values instead of hardcoded defaults

### Changed
- Design section dynamically shows/hides controls via `data-charts` attribute when chart type switches
- Typography controls (Font Size, Weight, Font Family) remain visible for all chart types

## [1.3.0] — 2026-03-10

### Added
- **Chart update-in-place**: select an existing chart on the canvas — plugin reads its state, populates UI, and allows updating instead of regenerating
- **pluginData storage**: full `ChartSpec` saved as JSON on each chart group via Penpot `setPluginData` API — persists across sessions and file saves
- **Edit mode indicator**: orange "Update Chart" button + "✎ Editing: …" status when a chart is selected
- **Auto-open accordions**: Style and Design sections auto-expand when loading a chart for editing

### Changed
- `executeOps` returns group reference for pluginData storage
- `selectType` accepts `skipDataRegen` flag to preserve data when populating from spec
- Button dynamically switches between "Generate" (blue) and "Update Chart" (orange)

## [1.2.0] — 2026-03-10

### Added
- **Font selector**: choose font family (all Penpot fonts incl. custom uploaded) and weight from the plugin UI
- **Collapsible accordion sections**: Style (open by default) and Design (collapsed by default) reduce visual noise
- **Compact generate row**: Size inputs (W × H) and Generate button on one line
- **Sub-group layer nesting**: chart elements now create real sub-groups (Legend, Center, Values, Segments) in the Penpot layers panel

### Changed
- UX redesign: cleaner interface prioritizing core workflow (type → data → generate)
- Font Size and Weight controls placed side-by-side to save space
- Plugin sandbox sends available fonts to UI on load via `penpot.fonts.all`

## [1.1.0] — 2026-03-10

### Added
- **Custom color palettes**: click any swatch to pick a color. Auto-switches to Custom mode
- **Save/delete presets**: save custom palettes with a name, stored in localStorage
- **Design controls**: Ring Thickness, Segment Gap, Start Angle, Font Size sliders
- **Logical layer nesting**: generated chart elements grouped into sub-groups

### Changed
- Removed white board background — charts render on transparent alpha channel
- Plugin window height increased to 720px
- Theme switches in real-time when Penpot theme changes

## [1.0.0] — 2026-03-10

### Added
- Initial release
- 5 chart types: Donut/Pie, Bar, Line, Area, Radar
- Data input: manual editing, random data generation, CSV/JSON paste
- 8 color palettes: Default, Pastel, Vivid, Ocean, Sunset, Monochrome, Corporate, Neon
- Penpot-native light/dark theme support
- Native Penpot elements — charts are fully editable shapes
- Customizable options: title, labels, values, legend, grid, dimensions
- MIT license, open-source distribution
