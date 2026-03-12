import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { scale } from "./utils";

/**
 * Build a vertical bar chart as Penpot operations.
 */
export function buildBarChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues, showGrid } = spec;
    if (data.length === 0) return ops;

    const padding = 24;
    const titleHeight = title ? 40 : 0;
    const labelHeight = showLabels ? 28 : 0;
    const axisWidth = 40;

    const chartX = padding + axisWidth;
    const chartY = titleHeight + padding;
    const chartW = width - padding * 2 - axisWidth;
    const chartH = height - titleHeight - padding * 2 - labelHeight;

    const maxVal = Math.max(...data.map((d) => d.value));

    // Bar gap as percentage of chart width (0% = no gap at all)
    const gapPercent = spec.barGap ?? 20;
    const totalGapWidth = chartW * (gapPercent / 100);
    const gapPerSlot = data.length > 1 ? totalGapWidth / (data.length + 1) : totalGapWidth / 2;
    const slotWidth = data.length > 1
        ? (chartW - totalGapWidth) / data.length
        : chartW - totalGapWidth;

    // Bar width as percentage of slot width
    const barWidthPct = spec.barWidthPercent ?? 80;
    const barWidth = Math.max(1, slotWidth * (barWidthPct / 100));
    const barInsetX = (slotWidth - barWidth) / 2;

    const baseFontSize = spec.fontSize ?? 12;
    const userFontWeight = spec.fontWeight ?? "600";
    const strokeCol = spec.strokeColor || "";
    const strokeW = spec.strokeWidth ?? 0;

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

    // Grid lines
    if (showGrid) {
        const gridLines = spec.gridLines ?? 5;
        const gridColor = spec.gridColor || "#EEEEEE";
        for (let i = 0; i <= gridLines; i++) {
            const y = chartY + chartH - (i / gridLines) * chartH;
            const val = Math.round((maxVal * i) / gridLines);

            // Y-axis label
            ops.push({
                kind: "create_text",
                text: String(val),
                x: padding,
                y: y - 7,
                width: axisWidth - 6,
                height: 14,
                fontSize: 10,
                color: "#999999",
                align: "right",
                name: `Y-axis: ${val}`,
            });

            // Grid line (thin rect)
            if (i > 0) {
                ops.push({
                    kind: "create_rect",
                    x: chartX,
                    y: y,
                    width: chartW,
                    height: 1,
                    fill: gridColor,
                    name: `Grid ${i}`,
                });
            }
        }
    }

    // Bars + labels
    data.forEach((dp, i) => {
        const color = dp.color || getColor(palette, i);
        const barH = scale(dp.value, 0, maxVal, 0, chartH);
        const barX = chartX + gapPerSlot + i * (slotWidth + gapPerSlot) + barInsetX;
        const barY = chartY + chartH - barH;

        // Corner radius: percentage of max possible (min(width,height)/2)
        const barCornerPct = spec.barCornerRadius ?? 5;
        const maxBarCorner = Math.min(barWidth, barH) / 2;
        const barCorner = Math.round(maxBarCorner * (barCornerPct / 100));

        // Bar
        ops.push({
            kind: "create_rect",
            x: barX,
            y: barY,
            width: barWidth,
            height: barH,
            fill: color,
            cornerRadius: barCorner,
            strokeColor: strokeW > 0 ? strokeCol : undefined,
            strokeWidth: strokeW > 0 ? strokeW : undefined,
            name: `Bar: ${dp.label}`,
        });

        // Value on top
        if (showValues) {
            ops.push({
                kind: "create_text",
                text: String(dp.value),
                x: barX,
                y: barY - 18,
                width: barWidth,
                height: 16,
                fontSize: 11,
                fontWeight: userFontWeight,
                color: "#555555",
                align: "center",
                name: `Value: ${dp.label}`,
            });
        }

        // Bottom label
        if (showLabels) {
            ops.push({
                kind: "create_text",
                text: dp.label,
                x: barX - 4,
                y: chartY + chartH + 6,
                width: barWidth + 8,
                height: 20,
                fontSize: 10,
                color: "#777777",
                align: "center",
                name: `Label: ${dp.label}`,
            });
        }
    });

    return ops;
}
