import type { ChartSpec } from "../types";
import type { ChartOp } from "./donut";
import { getColor } from "../data/palettes";
import { scale, polylinePath, smoothPath, wrapSVG } from "./utils";

/** Helper: build dash attribute string */
function dashAttrStr(mode: string, lw: number): string {
    if (mode === "dashed") return ` stroke-dasharray="${lw * 4} ${lw * 2}"`;
    if (mode === "dotted") return ` stroke-dasharray="${lw} ${lw * 2}"`;
    if (mode === "dash-dot") return ` stroke-dasharray="${lw * 4} ${lw * 2} ${lw} ${lw * 2}"`;
    return "";
}

/**
 * Build an area chart (filled line).
 * Supports single-series and multi-series (#37).
 */
export function buildAreaChart(spec: ChartSpec): ChartOp[] {
    const ops: ChartOp[] = [];
    const { data, palette, width, height, title, showLabels, showValues, showGrid } = spec;
    if (data.length < 2) return ops;

    // Detect multi-series
    const isMulti = data.some(dp => dp.values && dp.values.length > 1);
    const seriesCount = isMulti ? Math.max(...data.map(dp => dp.values?.length ?? 1)) : 1;
    const seriesNames = spec.seriesNames ?? [];

    const padding = 24;
    const titleHeight = title ? 40 : 0;
    const labelHeight = showLabels ? 28 : 0;
    const legendHeight = (isMulti && seriesCount > 1) ? 28 : 0;
    const axisWidth = 40;

    const chartX = padding + axisWidth;
    const chartY = titleHeight + padding;
    const chartW = width - padding * 2 - axisWidth;
    const chartH = height - titleHeight - padding * 2 - labelHeight - legendHeight;

    // Min/max across all series
    let maxVal: number, minVal: number;
    if (isMulti) {
        const allVals = data.flatMap(dp => dp.values ?? [dp.value]);
        maxVal = Math.max(...allVals);
        minVal = Math.min(0, ...allVals);
    } else {
        maxVal = Math.max(...data.map(d => d.value));
        minVal = Math.min(0, ...data.map(d => d.value));
    }

    const baseFontSize = spec.fontSize ?? 12;
    const userFontWeight = spec.fontWeight ?? "600";
    const lineW = spec.lineWidth ?? 2.5;
    const strokeCol = spec.strokeColor || "";
    const strokeW = spec.strokeWidth ?? 0;
    const dashMode = spec.lineDash ?? "solid";
    const dashAttr = dashAttrStr(dashMode, lineW);
    const opacity = (spec.fillOpacity ?? 20) / 100;
    const baseline = chartY + chartH;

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

    // ─── Render series (back to front for proper layering) ────
    for (let s = seriesCount - 1; s >= 0; s--) {
        const color = getColor(palette, s);
        const sName = seriesNames[s] || (seriesCount > 1 ? `Series ${s + 1}` : "");

        // Points for this series
        const points = data.map((dp, i) => ({
            x: chartX + (i / (data.length - 1)) * chartW,
            y: chartY + chartH - scale(
                isMulti ? (dp.values?.[s] ?? 0) : dp.value,
                minVal, maxVal, 0, chartH
            ),
        }));

        // Line path — smooth or linear
        const linePath = spec.curveSmooth ? smoothPath(points) : polylinePath(points);

        // Area fill path — close to baseline
        let areaPath: string;
        if (spec.curveSmooth) {
            areaPath = linePath +
                ` L ${points[points.length - 1].x} ${baseline}` +
                ` L ${points[0].x} ${baseline} Z`;
        } else {
            areaPath = [
                `M ${points[0].x} ${baseline}`,
                ...points.map((p) => `L ${p.x} ${p.y}`),
                `L ${points[points.length - 1].x} ${baseline}`,
                "Z",
            ].join(" ");
        }

        // Outline
        let outlineEl = "";
        if (strokeW > 0 && strokeCol) {
            outlineEl = `<path d="${linePath}" fill="none" stroke="${strokeCol}" stroke-width="${lineW + strokeW * 2}" stroke-linecap="round" stroke-linejoin="round" />`;
        }

        const areaSvg = wrapSVG(
            width, height,
            `<path d="${areaPath}" fill="${color}" fill-opacity="${opacity}" />` +
            outlineEl +
            `<path d="${linePath}" fill="none" stroke="${color}" stroke-width="${lineW}" stroke-linecap="round" stroke-linejoin="round"${dashAttr} />`
        );
        ops.push({
            kind: "create_shape_svg",
            svg: areaSvg,
            x: 0, y: 0, width, height,
            name: sName ? `Area: ${sName}` : "Area",
        });
    }

    // Values + Labels (once)
    const primaryPoints = data.map((dp, i) => ({
        x: chartX + (i / (data.length - 1)) * chartW,
        y: chartY + chartH - scale(
            isMulti ? (dp.values?.[0] ?? 0) : dp.value,
            minVal, maxVal, 0, chartH
        ),
    }));

    primaryPoints.forEach((pt, i) => {
        if (showValues) {
            ops.push({
                kind: "create_text",
                text: String(isMulti ? (data[i].values?.[0] ?? 0) : data[i].value),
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

    // ─── Legend ────────────────────────────
    if (isMulti && seriesCount > 1) {
        const legendY = height - padding - legendHeight + 4;
        const legendItemW = 80;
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
