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
    const barGap = spec.barGap ?? Math.max(4, chartW * 0.08 / data.length);
    const barWidth = (chartW - barGap * (data.length + 1)) / data.length;

    // Title
    if (title) {
        ops.push({
            kind: "create_text",
            text: title,
            x: padding,
            y: 8,
            width: width - padding * 2,
            height: 32,
            fontSize: 18,
            fontWeight: "600",
            color: "#333333",
            name: "Title",
        });
    }

    // Grid lines
    if (showGrid) {
        const gridLines = 5;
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
                    fill: "#EEEEEE",
                    name: `Grid ${i}`,
                });
            }
        }
    }

    // Bars + labels
    data.forEach((dp, i) => {
        const color = dp.color || getColor(palette, i);
        const barH = scale(dp.value, 0, maxVal, 0, chartH);
        const barX = chartX + barGap + i * (barWidth + barGap);
        const barY = chartY + chartH - barH;

        // Bar
        ops.push({
            kind: "create_rect",
            x: barX,
            y: barY,
            width: barWidth,
            height: barH,
            fill: color,
            cornerRadius: spec.barCornerRadius ?? 3,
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
                fontWeight: "600",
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
