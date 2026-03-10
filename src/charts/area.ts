import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { scale, wrapSVG } from "./utils";

/**
 * Build an area chart (filled line).
 */
export function buildAreaChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues, showGrid } = spec;
    if (data.length < 2) return ops;

    const padding = 24;
    const titleHeight = title ? 40 : 0;
    const labelHeight = showLabels ? 28 : 0;
    const axisWidth = 40;

    const chartX = padding + axisWidth;
    const chartY = titleHeight + padding;
    const chartW = width - padding * 2 - axisWidth;
    const chartH = height - titleHeight - padding * 2 - labelHeight;

    const maxVal = Math.max(...data.map((d) => d.value));
    const minVal = Math.min(0, ...data.map((d) => d.value));
    const color = getColor(palette, 0);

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

    // Grid
    if (showGrid) {
        const gridLines = 5;
        for (let i = 0; i <= gridLines; i++) {
            const y = chartY + chartH - (i / gridLines) * chartH;
            const val = Math.round(minVal + ((maxVal - minVal) * i) / gridLines);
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

    // Calculate points
    const points = data.map((dp, i) => ({
        x: chartX + (i / (data.length - 1)) * chartW,
        y: chartY + chartH - scale(dp.value, minVal, maxVal, 0, chartH),
    }));

    // Area fill (polygon from baseline to line back to baseline)
    const baseline = chartY + chartH;
    const areaPath = [
        `M ${points[0].x} ${baseline}`,
        ...points.map((p) => `L ${p.x} ${p.y}`),
        `L ${points[points.length - 1].x} ${baseline}`,
        "Z",
    ].join(" ");

    const opacity = (spec.fillOpacity ?? 20) / 100;
    const areaSvg = wrapSVG(
        width,
        height,
        `<path d="${areaPath}" fill="${color}" fill-opacity="${opacity}" />` +
        `<path d="${points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ")}" fill="none" stroke="${color}" stroke-width="${spec.lineWidth ?? 2.5}" stroke-linecap="round" stroke-linejoin="round" />`
    );
    ops.push({
        kind: "create_shape_svg",
        svg: areaSvg,
        x: 0,
        y: 0,
        width,
        height,
        name: "Area",
    });

    // Data points + labels
    points.forEach((pt, i) => {
        if (showValues) {
            ops.push({
                kind: "create_text",
                text: String(data[i].value),
                x: pt.x - 18,
                y: pt.y - 20,
                width: 36,
                height: 14,
                fontSize: 10,
                fontWeight: "600",
                color: "#555555",
                align: "center",
                name: `Value: ${data[i].label}`,
            });
        }
        if (showLabels) {
            ops.push({
                kind: "create_text",
                text: data[i].label,
                x: pt.x - 24,
                y: chartY + chartH + 6,
                width: 48,
                height: 20,
                fontSize: 10,
                color: "#777777",
                align: "center",
                name: `Label: ${data[i].label}`,
            });
        }
    });

    return ops;
}
