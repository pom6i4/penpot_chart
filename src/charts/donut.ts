import type { ChartSpec } from "../types";
import { arcPath, wrapSVG, polarToCartesian } from "./utils";
import { getColor } from "../data/palettes";

/**
 * Generate a Donut or Pie chart as native Penpot elements.
 * Returns an array of operations for the sandbox to execute.
 */
export interface DonutOp {
    kind: "create_shape_svg";
    svg: string;
    x: number;
    y: number;
    width: number;
    height: number;
    name: string;
    group?: string;
}

export interface TextOp {
    kind: "create_text";
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize: number;
    fontWeight?: string;
    color: string;
    align?: string;
    name: string;
    group?: string;
}

export interface RectOp {
    kind: "create_rect";
    x: number;
    y: number;
    width: number;
    height: number;
    fill: string;
    name: string;
    cornerRadius?: number;
    group?: string;
}

export type ChartOp = DonutOp | TextOp | RectOp;

export function buildDonutChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues, showLegend } = spec;

    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0 || data.length === 0) return ops;

    // Layout constants
    const padding = 24;
    const legendWidth = showLegend ? 160 : 0;
    const titleHeight = title ? 40 : 0;
    const chartAreaWidth = width - legendWidth - padding * 2;
    const chartAreaHeight = height - titleHeight - padding * 2;
    const chartSize = Math.min(chartAreaWidth, chartAreaHeight);
    const cx = padding + chartSize / 2;
    const cy = titleHeight + padding + chartSize / 2;
    const outerR = chartSize / 2 - 4;
    // donutThickness: 0 = thin ring, 100 = full pie
    const thickness = spec.donutThickness ?? 45;
    const innerR = spec.type === "donut" ? outerR * (1 - thickness / 100) : 0;
    const gapAngle = spec.segmentGap ?? (data.length > 1 ? 2 : 0);
    const baseFontSize = spec.fontSize ?? 12;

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
            fontWeight: "600",
            color: "#333333",
            name: "Title",
            group: "Title",
        });
    }

    // Segments
    let currentAngle = spec.startAngle ?? 0;
    data.forEach((dp, i) => {
        const sweepAngle = (dp.value / total) * (360 - gapAngle * data.length);
        const startAngle = currentAngle + gapAngle / 2;
        const endAngle = startAngle + sweepAngle;
        const color = dp.color || getColor(palette, i);

        // Create SVG segment
        const svgSize = chartSize;
        const svgCx = svgSize / 2;
        const svgCy = svgSize / 2;
        const d = arcPath(svgCx, svgCy, outerR, innerR, startAngle, endAngle);
        const svg = wrapSVG(svgSize, svgSize, `<path d="${d}" fill="${color}" />`);

        ops.push({
            kind: "create_shape_svg",
            svg,
            x: cx - chartSize / 2,
            y: cy - chartSize / 2,
            width: chartSize,
            height: chartSize,
            name: `Segment: ${dp.label}`,
            group: "Segments",
        });

        // Value label on segment (if showValues)
        if (showValues) {
            const midAngle = startAngle + sweepAngle / 2;
            const labelR = innerR > 0 ? (outerR + innerR) / 2 : outerR * 0.65;
            const pos = polarToCartesian(cx, cy, labelR, midAngle);
            const pct = Math.round((dp.value / total) * 100);
            ops.push({
                kind: "create_text",
                text: `${pct}%`,
                x: pos.x - 20,
                y: pos.y - 8,
                width: 40,
                height: 16,
                fontSize: Math.max(9, baseFontSize - 1),
                fontWeight: "600",
                color: "#FFFFFF",
                align: "center",
                name: `Value: ${dp.label}`,
                group: "Values",
            });
        }

        currentAngle += sweepAngle + gapAngle;
    });

    // Center label (donut only)
    if (innerR > 0) {
        ops.push({
            kind: "create_text",
            text: String(total),
            x: cx - 30,
            y: cy - 14,
            width: 60,
            height: 20,
            fontSize: baseFontSize + 8,
            fontWeight: "700",
            color: "#333333",
            align: "center",
            name: "Center Value",
            group: "Center",
        });
        ops.push({
            kind: "create_text",
            text: "Total",
            x: cx - 30,
            y: cy + 6,
            width: 60,
            height: 14,
            fontSize: Math.max(9, baseFontSize - 1),
            color: "#888888",
            align: "center",
            name: "Center Label",
            group: "Center",
        });
    }

    // Legend
    if (showLegend) {
        const legendX = padding + chartSize + 24;
        const legendStartY = cy - (data.length * 24) / 2;

        data.forEach((dp, i) => {
            const y = legendStartY + i * 24;
            const color = dp.color || getColor(palette, i);

            // Color dot
            ops.push({
                kind: "create_rect",
                x: legendX,
                y: y + 3,
                width: 10,
                height: 10,
                fill: color,
                cornerRadius: 5,
                name: `Legend dot: ${dp.label}`,
                group: "Legend",
            });

            // Label
            const labelText = showLabels
                ? `${dp.label} — ${dp.value}`
                : dp.label;
            ops.push({
                kind: "create_text",
                text: labelText,
                x: legendX + 16,
                y: y,
                width: legendWidth - 20,
                height: 16,
                fontSize: baseFontSize,
                color: "#555555",
                name: `Legend: ${dp.label}`,
                group: "Legend",
            });
        });
    }

    return ops;
}
