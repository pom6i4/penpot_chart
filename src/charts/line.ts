import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { scale, polylinePath, smoothPath, steppedPath, wrapSVG } from "./utils";

/**
 * Build a line chart as Penpot operations.
 */
export function buildLineChart(spec: ChartSpec): ChartOp[] {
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

    // Grid
    if (showGrid) {
        const gridLines = spec.gridLines ?? 5;
        const gridColor = spec.gridColor || "#EEEEEE";
        const showGridValues = spec.showGridValues ?? true;
        for (let i = 0; i <= gridLines; i++) {
            const y = chartY + chartH - (i / gridLines) * chartH;
            const val = Math.round(minVal + ((maxVal - minVal) * i) / gridLines);
            if (showGridValues) {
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
            }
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

    // Calculate points
    const points = data.map((dp, i) => ({
        x: chartX + (i / (data.length - 1)) * chartW,
        y: chartY + chartH - scale(dp.value, minVal, maxVal, 0, chartH),
    }));

    // Line as SVG path — stepped, smooth, or linear
    const stepped = spec.steppedLine ?? "off";
    let pathD: string;
    if (stepped !== "off") {
        pathD = steppedPath(points, stepped);
    } else {
        pathD = spec.curveSmooth ? smoothPath(points) : polylinePath(points);
    }
    const lineW = spec.lineWidth ?? 2.5;

    // Build optional outline stroke for the line
    let outlineEl = "";
    if (strokeW > 0 && strokeCol) {
        outlineEl = `<path d="${pathD}" fill="none" stroke="${strokeCol}" stroke-width="${lineW + strokeW * 2}" stroke-linecap="round" stroke-linejoin="round" />`;
    }

    // Dash pattern (#44)
    const dashMode = spec.lineDash ?? "solid";
    let dashAttr = "";
    if (dashMode === "dashed") dashAttr = ` stroke-dasharray="${lineW * 4} ${lineW * 2}"`;
    else if (dashMode === "dotted") dashAttr = ` stroke-dasharray="${lineW} ${lineW * 2}"`;
    else if (dashMode === "dash-dot") dashAttr = ` stroke-dasharray="${lineW * 4} ${lineW * 2} ${lineW} ${lineW * 2}"`;

    const lineSvg = wrapSVG(
        width,
        height,
        outlineEl +
        `<path d="${pathD}" fill="none" stroke="${color}" stroke-width="${lineW}" stroke-linecap="round" stroke-linejoin="round"${dashAttr} />`
    );
    ops.push({
        kind: "create_shape_svg",
        svg: lineSvg,
        x: 0,
        y: 0,
        width,
        height,
        name: "Line",
    });

    const dotR = spec.pointSize ?? 4;
    points.forEach((pt, i) => {
        // Data point dot
        if (dotR > 0) {
            const dotSvg = wrapSVG(
                dotR * 3, dotR * 3,
                `<circle cx="${dotR * 1.5}" cy="${dotR * 1.5}" r="${dotR}" fill="${color}" stroke="white" stroke-width="2" />`
            );
            ops.push({
                kind: "create_shape_svg",
                svg: dotSvg,
                x: pt.x - dotR * 1.5,
                y: pt.y - dotR * 1.5,
                width: dotR * 3,
                height: dotR * 3,
                name: `Point: ${data[i].label}`,
            });
        }

        // Value
        if (showValues) {
            ops.push({
                kind: "create_text",
                text: String(data[i].value),
                x: pt.x - 18,
                y: pt.y - 20,
                width: 36,
                height: 14,
                fontSize: 10,
                fontWeight: userFontWeight,
                color: "#555555",
                align: "center",
                name: `Value: ${data[i].label}`,
            });
        }

        // Label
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
