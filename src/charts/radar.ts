import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { polarToCartesian, wrapSVG } from "./utils";

/**
 * Build a radar / spider chart.
 */
export function buildRadarChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues } = spec;
    if (data.length < 3) return ops;

    const padding = 24;
    const titleHeight = title ? 40 : 0;

    const chartSize = Math.min(width, height - titleHeight) - padding * 2;
    const cx = width / 2;
    const cy = titleHeight + padding + chartSize / 2;
    const outerR = chartSize / 2 - 20; // leave room for labels
    const maxVal = Math.max(...data.map((d) => d.value));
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

    // Data polygon
    const dataPoints = data.map((dp, i) => {
        const angle = (360 / data.length) * i - 90;
        const r = (dp.value / maxVal) * outerR;
        return polarToCartesian(cx, cy, r, angle + 90);
    });
    const dataPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

    const fillOp = (spec.fillOpacity ?? 25) / 100;
    const lineW = spec.lineWidth ?? 2;
    const dotR = spec.pointSize ?? 4;

    // Build stroke for data polygon
    let dataStrokeAttr = `stroke="${color}" stroke-width="${lineW}"`;
    // Optional extra outline behind the data polygon
    let outlineEl = "";
    if (strokeW > 0 && strokeCol) {
        outlineEl = `<path d="${dataPath}" fill="none" stroke="${strokeCol}" stroke-width="${lineW + strokeW * 2}" />`;
    }

    const svgContent = [
        ...gridPaths,
        ...axisLines,
        outlineEl,
        `<path d="${dataPath}" fill="${color}" fill-opacity="${fillOp}" ${dataStrokeAttr} />`,
        ...(dotR > 0 ? dataPoints.map(
            (p) => `<circle cx="${p.x}" cy="${p.y}" r="${dotR}" fill="${color}" stroke="white" stroke-width="2" />`
        ) : []),
    ].join("");

    ops.push({
        kind: "create_shape_svg",
        svg: wrapSVG(width, height, svgContent),
        x: 0,
        y: 0,
        width,
        height,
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

    // Value labels on data points
    if (showValues) {
        dataPoints.forEach((pt, i) => {
            ops.push({
                kind: "create_text",
                text: String(data[i].value),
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

    return ops;
}
