// ─── Chart Types ───────────────────────────────────────────

export type ChartType = "bar" | "donut" | "line" | "area" | "radar";

export interface DataPoint {
    label: string;
    value: number;
    color?: string;
}

export interface ChartSpec {
    type: ChartType;
    data: DataPoint[];
    palette: string[];
    width: number;
    height: number;
    title: string;
    showLabels: boolean;
    showValues: boolean;
    showLegend: boolean;
    showGrid: boolean;
    // Donut-specific
    donutThickness: number;   // 0–100, % of outer radius used for ring (100 = pie)
    segmentGap: number;       // degrees between segments
    startAngle: number;       // degrees, starting position
    // Bar-specific
    barGap: number;           // gap between bars in px (4–20)
    barCornerRadius: number;  // bar corner radius in px (0–12)
    // Line/Area/Radar shared
    lineWidth: number;        // stroke width (1–6)
    pointSize: number;        // data point dot radius (0–10, 0=hidden)
    fillOpacity: number;      // area/radar fill opacity (0–100%)
    curveSmooth: boolean;     // smooth curves for line/area
    gridLevels: number;       // radar grid rings (2–8)
    // Typography (all types)
    fontSize: number;         // base font size in px
    fontFamily: string;       // font family name
    fontWeight: string;       // font weight (400, 600, 700)
}

// ─── Messages (UI ↔ Plugin Sandbox) ────────────────────────

export interface GenerateMessage {
    kind: "generate";
    spec: ChartSpec;
}

export interface UpdateMessage {
    kind: "update";
    spec: ChartSpec;
    groupId: string;
}

export interface ResultMessage {
    kind: "result";
    success: boolean;
    elementCount: number;
    error?: string;
}

export interface ChartSelectedMessage {
    kind: "chart-selected";
    spec: ChartSpec | null;
    groupId: string;
    x: number;
    y: number;
}

export interface ChartDeselectedMessage {
    kind: "chart-deselected";
}

export type PluginMessage = GenerateMessage | UpdateMessage;
export type UIMessage = ResultMessage | ChartSelectedMessage | ChartDeselectedMessage;

// ─── Palette ───────────────────────────────────────────────

export interface PaletteEntry {
    name: string;
    colors: string[];
}
