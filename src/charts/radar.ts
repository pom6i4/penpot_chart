import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { polarToCartesian, wrapSVG } from "./utils";

/**
 * Build a radar / spider chart.
 * Supports single-series (dp.value) and multi-series (dp.values) (#40).
 */
export function buildRadarChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues } = spec;
    if (data.length < 3) return ops;

    // Detect multi-series
    const isMulti = data.some(dp => dp.values && dp.values.length > 1);
    const seriesCount = isMulti ? Math.max(...data.map(dp => dp.values?.length ?? 1)) : 1;
    const seriesNames = spec.seriesNames ?? [];

    const padding = 24;
    const titleHeight = title ? 40 : 0;
    const legendHeight = (isMulti && seriesCount > 1) ? 28 : 0;

    const chartSize = Math.min(width, height - titleHeight - legendHeight) - padding * 2;
    const cx = width / 2;
    const cy = titleHeight + padding + chartSize / 2;
    const outerR = chartSize / 2 - 20;

    // Max across all series
    let maxVal: number;
    if (isMulti) {
        maxVal = Math.max(...data.flatMap(dp => dp.values ?? [dp.value]));
    } else {
        maxVal = Math.max(...data.map(d => d.value));
    }

    const baseFontSize = spec.fontSize ?? 12;
    const userFontWeight = spec.fontWeight ?? "600";
    const strokeCol = spec.strokeColor || "";
    const strokeW = spec.strokeWidth ?? 0;
    const fillOp = (spec.fillOpacity ?? 25) / 100;
    const lineW = spec.lineWidth ?? 2;
    const dotR = spec.pointSize ?? 4;

    // Title
    if (title) {
        ops.push({
            kind: "create_text",
            text: title,
            x: padding,
            y: 8,
            width: width - padding * 2,
            height: 32,
            fontSize: baseFontSize + 6,
            fontWeight: userFontWeight,
            color: "#333333",
            name: "Title",
        });
    }

    // Grid rings
    const gridLevels = spec.gridLevels ?? 3;
    const gridColor = spec.gridColor || "#EEEEEE";
    const gridPaths: string[] = [];
    for (let g = 1; g <= gridLevels; g++) {
        const r = (outerR * g) / gridLevels;
        const ringPoints = data.map((_, i) => {
            const angle = (360 / data.length) * i - 90;
            return polarToCartesian(cx, cy, r, angle + 90);
        });
        const path = ringPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";
        gridPaths.push(`<path d="${path}" fill="none" stroke="${gridColor}" stroke-width="1" />`);
    }

    // Axis lines
    const axisLines = data.map((_, i) => {
        const angle = (360 / data.length) * i - 90;
        const end = polarToCartesian(cx, cy, outerR, angle + 90);
        return `<line x1="${cx}" y1="${cy}" x2="${end.x}" y2="${end.y}" stroke="${gridColor}" stroke-width="1" />`;
    });

    // ─── Data polygons per series ────
    const allSeriesSvg: string[] = [];
    const allDotsArrays: Array<Array<{x: number; y: number}>> = [];

    for (let s = 0; s < seriesCount; s++) {
        const color = getColor(palette, s);
        const dataPoints = data.map((dp, i) => {
            const angle = (360 / data.length) * i - 90;
            const val = isMulti ? (dp.values?.[s] ?? 0) : dp.value;
            const r = (val / maxVal) * outerR;
            return polarToCartesian(cx, cy, r, angle + 90);
        });
        const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

        // Optional outline
        let outlineEl = "";
        if (strokeW > 0 && strokeCol) {
            outlineEl = `<path d="${dataPath}" fill="none" stroke="${strokeCol}" stroke-width="${lineW + strokeW * 2}" />`;
        }

        allSeriesSvg.push(
            outlineEl +
            `<path d="${dataPath}" fill="${color}" fill-opacity="${fillOp}" stroke="${color}" stroke-width="${lineW}" />`
        );

        // Dots
        if (dotR > 0) {
            allSeriesSvg.push(
                ...dataPoints.map(p =>
                    `<circle cx="${p.x}" cy="${p.y}" r="${dotR}" fill="${color}" stroke="white" stroke-width="2" />`
                )
            );
        }

        allDotsArrays.push(dataPoints);
    }

    const svgContent = [
        ...gridPaths,
        ...axisLines,
        ...allSeriesSvg,
    ].join("");

    ops.push({
        kind: "create_shape_svg",
        svg: wrapSVG(width, height, svgContent),
        x: 0, y: 0, width, height,
        name: "Radar",
    });

    // Axis labels
    if (showLabels) {
        data.forEach((dp, i) => {
            const angle = (360 / data.length) * i - 90;
            const pos = polarToCartesian(cx, cy, outerR + 16, angle + 90);
            ops.push({
                kind: "create_text",
                text: dp.label,
                x: pos.x - 30,
                y: pos.y - 7,
                width: 60,
                height: 14,
                fontSize: 10,
                color: "#666666",
                align: "center",
                name: `Axis: ${dp.label}`,
            });
        });
    }

    // Value labels (first series only to avoid clutter)
    if (showValues && allDotsArrays.length > 0) {
        allDotsArrays[0].forEach((pt, i) => {
            ops.push({
                kind: "create_text",
                text: String(isMulti ? (data[i].values?.[0] ?? 0) : data[i].value),
                x: pt.x - 14,
                y: pt.y - 18,
                width: 28,
                height: 14,
                fontSize: 10,
                fontWeight: userFontWeight,
                color: "#555555",
                align: "center",
                name: `Value: ${data[i].label}`,
            });
        });
    }

    // ─── Legend ────────────────────────────
    if (isMulti && seriesCount > 1) {
        const legendY = height - padding - legendHeight + 4;
        const legendItemW = 80;
        const axisWidth = 40;
        const chartX = padding + axisWidth;
        for (let s = 0; s < seriesCount; s++) {
            const lx = chartX + s * legendItemW;
            const color = getColor(palette, s);
            ops.push({
                kind: "create_rect",
                x: lx, y: legendY + 4, width: 10, height: 10,
                fill: color, cornerRadius: 2,
                name: `Legend dot: ${seriesNames[s] || `S${s + 1}`}`,
            });
            ops.push({
                kind: "create_text",
                text: seriesNames[s] || `Series ${s + 1}`,
                x: lx + 14, y: legendY + 2,
                width: legendItemW - 18, height: 16,
                fontSize: 10, color: "#666666",
                name: `Legend: ${seriesNames[s] || `S${s + 1}`}`,
            });
        }
    }

    return ops;
}
