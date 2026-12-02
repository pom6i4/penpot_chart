# Changelog

All notable changes to this project will be documented in this file.

## [1.11.0] - 2026-12-03

### Added
- Native Penpot Design System UI built directly on `@penpot/plugin-styles` (`Work Sans`, Dark `#18181a` + Mint `#7efff5` and Light `#ffffff` + Violet `#6911d4`, live `themechange` support)
- Parameterized `PLUGIN_BASE` build pipeline (`vite.config.ts` + `scripts/generate-manifest.mjs` + `.github/workflows/pages.yml`) for GitHub Pages (`/penpot_chart/`), localhost (`/`), and self-hosted Penpot subpaths
- Cohesive Matte Clay 3D visual identity (`public/icon.png`, `assets/icon-400.png`, `assets/cover-1390x724.png`) and Penpot Plugin Hub submission package (`assets/screenshots/`, `doc/store-submission.md`)
- `npm run typecheck` script (`tsc --noEmit`) and project docs (`doc/architecture.md`, `STATUS.md`)

### Changed
- Replaced emoji action icons (`Random`, `Paste CSV`, `Delete preset`) with monochrome inline SVG icons matching Penpot's native inspector
- Upgraded primary CTA button contrast across Dark/Light themes and distinct amber/gold styling in Smart Update mode
- Adjusted default panel height to `760px` with full-height scrollable inspector body and sticky `W × H` + CTA footer

### Fixed
- Fixed accordion squishing inside the scrollable flex panel (`flex-shrink: 0` on `.section` and `.accordion`)
- Fixed Penpot `:fontWeight` validation errors by resolving the nearest supported weight variant from `penpot.fonts.all` before assigning `fontVariantId`/`fontWeight`
- Fixed Penpot `:opacity` validation error during Smart Update caused by non-numeric `"mixed"` group opacity
- Fixed Smart Update text position restoration overriding legend/axis positions when layout geometry changes (such as adding a Title to Donut or switching Bar to Grouped with Legend)
- Fixed direct CSV paste into the data table throwing a `ReferenceError` for block-scoped `pendingCsvData` / `renderCsvPreview`
- Fixed new chart viewport Y-centering (`offsetY + chartH / 2`) and added missing `group: "Labels"` on Stacked Bar labels

## [1.10.3] — 2026-03-23

### Fixed
- Always-present baseline (zero line) at bottom and left of all chart types (bar, line, area, mixed, scatter)
- Group Size slider CSS class fixed for proper styling
- Chart W×H inputs now work during Update — Resize→Refit only activates when the group was manually resized on canvas

## [1.10.2] — 2026-03-23

### Added
- Group Size slider for Stacked+Grouped mode — control how many series stack per group (default 2)

## [1.10.1] — 2026-03-23

### Fixed
- Fallback series names changed from "Series N" to compact "SN" across all chart types
- Context-aware series button labels: "+ Stack" / "− Stack" in Stacked mode, "+ Series" / "− Series" otherwise
- Added "− Series" button to remove the last data series
- Fixed − Series button not showing when + Series was visible

## [1.10.0] — 2026-03-23

### Added
- **Stacked+Grouped bar mode**: новый режим для Bar — серии делятся на группы по 2, группы стоят рядом (как Grouped), а внутри каждой группы серии суммируются (как Stacked)
- **CSV Table Preview**: при вставке CSV-данных показывается превью-таблица с кнопками Apply/Cancel (вместо слепой автоматической вставки)
- **Bar Gap slider**: управление расстоянием между столбцами (0–50%)

### Improved
- **Сохранение кастомных текстов при Update**: если пользователь вручную переименовал labels/values/title в Penpot, при Update Chart эти изменения теперь сохраняются
- **Resize → Refit**: при изменении размера группы чарта в Penpot, Update Chart перерисовывает содержимое под новые размеры (вместо деформации текста и элементов)
- **Chart area expansion**: когда Labels/Values/Grid Values выключены, область графика расширяется до границ группы (меньше пустого пространства)

## [1.9.4] — 2026-03-23

### Fixed
- **Легенда не скрывается при снятии чекбокса**: все типы диаграмм (Bar, Line, Area, Radar, Mixed) теперь корректно учитывают флаг `showLegend` — легенда скрывается, и область данных занимает полную высоту
- **Grid Lines = 1 рисует линию вверху**: при `gridLines ≤ 2` теперь рисуется базовая линия (baseline) внизу графика, а не только верхняя граница
- **Новый график создаётся за пределами экрана**: новые диаграммы теперь центрируются в текущем viewport (по X и Y), а не размещаются правее всего существующего контента. При обновлении — позиция сохраняется

## [1.9.3] — 2026-03-20

### Added
- **Структурированные подгруппы слоёв**: все 7 типов диаграмм теперь создают организованные подгруппы в панели Layers:
  - **Title** — заголовок диаграммы
  - **Grid** — линии сетки и подписи осей
  - **Data** / **Bars** / **Segments** — основные элементы данных (линии, точки, столбцы, секторы)
  - **Values** — числовые значения
  - **Labels** — подписи категорий
  - **Legend** — легенда серий
  - **Center** — центральный элемент (только Donut)
- **Логический порядок слоёв**: Grid → Data → Values → Labels → Legend → Title (сверху вниз в панели Layers)
- Дизайнеру проще ориентироваться: можно скрывать целые группы (например, «Grid» или «Values») одним кликом

### Changed
- **Нейтральные метки данных**: все типы диаграмм теперь используют единообразные метки `A, B, C, D...` вместо тематических:
  - Radar: ~~Speed, Power, Luck~~ → `A, B, C, D, E, F`
  - Mixed: ~~Revenue, Target~~ → `S1, S2`
  - Line/Area: ~~Jan, Feb, Mar~~ → `A, B, C, D, E, F, G`
- Кнопка **+Add** всегда добавляет следующую букву алфавита для всех типов

## [1.9.2] — 2026-03-20

### Added
- **Smart Update (расширение)**: дополнительные свойства сохраняются при Update Chart:
  - **Прозрачность (opacity)**: если группа полупрозрачная — сохраняется
  - **Режим наложения**: blend mode (multiply, overlay и т.д.) сохраняется
  - **Тень и размытие**: drop shadow и blur на группе сохраняются
  - **Имя группы**: если переименовал «Chart: donut» → своё имя — сохраняется
  - **Цвет текстов**: изменённый цвет подписей/значений сохраняется при Update
  - **Constraints**: responsive-привязки (center, scale, stretch) сохраняются
  - **Export settings**: настройки экспорта (PNG, SVG, PDF) сохраняются
  - **Grid guides**: направляющие на группе сохраняются
  - **Дефолтные метки**: A, B, C, D... вместо Alpha, Beta, Gamma
- **Smart Guard**: позиции текстов восстанавливаются только при неизменном количестве сегментов

## [1.9.1] — 2026-03-20

### Added
- **Smart Update**: при обновлении диаграммы (Update Chart) сохраняются ручные правки:
  - **Масштаб**: если пользователь увеличил/уменьшил группу — новая диаграмма будет того же размера
  - **Поворот**: rotation группы сохраняется
  - **Скрытые подгруппы**: если скрыли Legend, Grid, Title и т.д. — после Update они остаются скрытыми
  - **Позиции текстов**: сдвинутые вручную текстовые блоки (labels, values, title) сохраняют свои позиции
  - **Шрифты**: если изменили шрифт, размер или вес текстовых элементов — сохраняется при Update

## [1.9.0] — 2026-03-18

### Added
- **Scatter chart**: new chart type displaying data points as dots, supports multi-series, grid, value labels, and legend
- **Mixed chart accordion**: Line Width and Point Size controls for the Mixed chart type
- **Scatter chart accordion**: Point Size control for Scatter chart type
- **Independent H/V grid**: separate checkboxes and line count sliders for horizontal and vertical grid lines; shared color picker
- **Font family options**: added Inter, Roboto, Open Sans, Noto Sans, Montserrat alongside Source Sans Pro
- **Auto-parse CSV on paste**: data auto-parses when pasting into the textarea (no need to click Parse)

### Changed
- **Default grid color**: changed from `#EEEEEE` to `#888888` for visibility on both light and dark backgrounds
- **Series naming**: default series names now `S1`, `S2`, `S3`… instead of `Series A`, `Series B`, `Series C`…
- **Chart type buttons**: single flexible row that scales with window width
- **Accordion order**: reordered to Chart Settings → Display → Color → Stroke → Grid → Font
- **Button labels**: "Generate" → "Create Chart" / "Update Chart"
- **Display toggles filtered**: Center Total only for Donut, Grid/Grid Values only for non-Donut types
- **Slider units**: consistent `px`/`%`/`°` suffixes on all slider value labels
- **Sticky bottom bar**: Size + Create/Update bar stays visible at bottom with background and border
- **Items badge**: hidden when data table is empty (no "0 items" shown)

### Removed
- **Stroke for Scatter/Radar**: Stroke section hidden for chart types where it has no effect
- **Series count selector**: removed — series count derived dynamically from data columns

## [1.8.0] — 2026-03-18

### Added
- **Stacked & Grouped bar chart** (#33): new Bar Mode selector (Single / Stacked / Grouped) — stacked accumulates series vertically, grouped puts sub-bars side by side. Auto-legend for multi-series modes
- **Data table with CSV paste** (#34): pasting tabular data (CSV/TSV) directly into the data table auto-parses multi-column data. Dynamic column headers for multi-series
- **Center Total toggle** (#27): new Display checkbox to show/hide the center sum text in Donut charts — disabled = no "Total" / value in the center
- **Grid Values toggle** (#30): new Display checkbox to show/hide Y-axis value labels on Bar, Line, and Area charts

### Fixed
- **Bar: corner radius 0 still rounded** (#32): `Number(value) || 5` treated 0 as falsy and defaulted to 5%; also `if (op.cornerRadius)` skipped zero — both fixed to properly allow radius 0
- **Viewport shifts on chart update** (#24): viewport no longer recenters when updating an existing chart — only centers on new chart generation
- **Chart group dimensions mismatch** (#23): added transparent bounding rect (`Bounds`) to enforce exact W×H from plugin settings
- **Undo requires 10-20 Ctrl+Z** (#25): wrapped all chart operations in a single Penpot undo block (`undoBlockBegin/Finish`) — entire chart is now undone with one Ctrl+Z
- **Selection lost after update**: chart group now stays selected after update — edit mode preserved, "Update Chart" button remains active

### Changed
- **Grid Lines minimum = 1** (#31): slider min changed from 2 to 1; when gridLines=1, a single baseline is drawn at zero

### Removed
- **Bar Gap slider** (#28): removed Bar Gap control from UI, bars now render edge-to-edge by default
- **Segment Gap slider** (#26): removed Segment Gap control from Donut UI, segments now render without gaps by default

## [1.7.0] — 2026-03-12

### Added
- **Collapsible accordion groups**: replaced STYLE + DESIGN sections with 9 functional groups — Color, Display, Donut, Bar, Line, Area, Radar, Grid, Stroke, Font
- **Per-chart-type shape controls**: Line, Area, and Radar each have their own independent controls (Line Width, Point Size, Fill Opacity, Smooth Curve)
- **Chart-type-specific accordions**: Donut/Bar/Line/Area/Radar groups auto-show/hide when switching chart type

### Changed
- All accordion groups collapsed by default for cleaner UI
- Grid Lines default changed from **5 → 10**
- Shape controls moved from shared DESIGN section to individual chart type accordions
- Font labels simplified: "Font Size" → "Size", "Font Family" → "Family"
- "Stroke Width" → "Width" (inside Stroke accordion)

## [1.6.0] — 2026-03-12

### Added
- **10 data segments** (all chart types): expanded from 8 to 10 segments — palettes extended to 10 colors, labels and random data generators updated
- **Grid Color** (Radar): grid rings and axis lines now use configurable `gridColor` (was hardcoded `#E0E0E0`)
- **Grid settings visible for Radar**: Grid Lines + Grid Color controls now shown for Bar, Line, Area, and Radar

### Fixed
- **Value label alignment** (all chart types): text elements with `align: center` now use `growType: "fixed"` with explicit width, ensuring proper centering of values in donut segments, bar labels, line/area point values, and radar axis labels
- **Data table overflow**: removed `max-height: 220px` constraint — table now expands naturally with added rows, global page scroll handles overflow
- **Plugin icon not loading**: reverted to root-relative path `/plugins/chart/icon.svg` (absolute URLs broke Penpot's icon resolution)

### Changed
- Grid Lines Count range extended from 2–10 to **2–20**
- Palette preview displays **10** swatches (was 8)
- Plugin icon redesigned: rotated 135° to form letter **"C"** (Chart) from three colored arcs (blue, orange, red) with gap
- Icon SVG uses explicit hex colors instead of `currentColor` for reliable rendering

## [1.5.0] — 2026-03-12

### Added
- **Stroke settings** (all chart types): configurable stroke color and width (0–10) for all chart elements — donut segments, bars, lines, radar polygons
- **Corner Radius as percentage** (Donut, Bar): slider 0–100% of maximum geometrically possible rounding, ensures full slider range is effective
- **Smooth Curve** (Line, Area): monotone cubic interpolation (Fritsch–Carlson method) — no overshooting humps, curve stays within Y-range of adjacent data points
- **Grid Color** (Bar, Line, Area): color picker for grid line color (default `#EEEEEE`)
- **Grid Lines count** (Bar, Line, Area): configurable number of horizontal grid lines (2–10, default 5)
- **Bar Gap as %**: gap between bars as percentage of chart width (0–80%)
- **Bar Width as %**: bar width as percentage of slot width (10–100%)
- **Geometric donut corner rounding**: `arcPathRounded()` uses correct polar geometry (`arcsin` + `sqrt`) for inscribed rounding circles tangent to arcs and radial lines — no volume change
- **manifest.json `host` property**: explicitly declares plugin UI URL for Penpot plugin security model

### Fixed
- **Corner Radius volume bug** (Donut): rounding no longer adds volume or conflicts with stroke settings
- **Smooth Curve humps** (Line, Area): replaced Catmull-Rom splines with Fritsch–Carlson monotone cubic, eliminating overshooting between data points
- **Font weight not applied**: `spec.fontWeight` now correctly passed to all text elements (was hardcoded to `600`)
- **Plugin icon not showing**: icon path changed to absolute `/plugins/chart/icon.svg`

### Changed
- Corner Radius sliders changed from px (0–999) to % (0–100) for both Donut and Bar
- Line Width range extended from 1–6 to 1–128
- Point Size range extended from 0–10 to 0–128
- Default Bar Corner Radius changed from 3px to 5%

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
