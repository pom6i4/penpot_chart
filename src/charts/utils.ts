// ─── SVG & Geometry Utilities ──────────────────────────────

/** Polar → Cartesian */
export function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** SVG arc path for a sector (pie slice) */
export function arcPath(
    cx: number,
    cy: number,
    outerR: number,
    innerR: number,
    startAngle: number,
    endAngle: number
): string {
    const sweep = endAngle - startAngle;
    const largeArc = sweep > 180 ? 1 : 0;

    const outerStart = polarToCartesian(cx, cy, outerR, startAngle);
    const outerEnd = polarToCartesian(cx, cy, outerR, endAngle);

    if (innerR <= 0) {
        // Pie slice (no hole)
        return [
            `M ${cx} ${cy}`,
            `L ${outerStart.x} ${outerStart.y}`,
            `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
            "Z",
        ].join(" ");
    }

    // Donut arc
    const innerStart = polarToCartesian(cx, cy, innerR, startAngle);
    const innerEnd = polarToCartesian(cx, cy, innerR, endAngle);

    return [
        `M ${outerStart.x} ${outerStart.y}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
        `L ${innerEnd.x} ${innerEnd.y}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
        "Z",
    ].join(" ");
}

/** Full SVG donut/pie segment as a standalone SVG string */
export function segmentSVG(
    size: number,
    outerR: number,
    innerR: number,
    startAngle: number,
    endAngle: number,
    color: string
): string {
    const cx = size / 2;
    const cy = size / 2;
    const d = arcPath(cx, cy, outerR, innerR, startAngle, endAngle);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><path d="${d}" fill="${color}" /></svg>`;
}

/** Scale a value into a pixel range */
export function scale(
    value: number,
    minVal: number,
    maxVal: number,
    minPx: number,
    maxPx: number
): number {
    if (maxVal === minVal) return (minPx + maxPx) / 2;
    return minPx + ((value - minVal) / (maxVal - minVal)) * (maxPx - minPx);
}

/** SVG polyline path from points */
export function polylinePath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return "";
    return points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
}

/** SVG closed polygon path from points */
export function polygonPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return "";
    return polylinePath(points) + " Z";
}

/** Generate a full SVG string wrapping inner content */
export function wrapSVG(width: number, height: number, content: string): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${content}</svg>`;
}

/** Hex color to Penpot fill format */
export function hexToFill(hex: string): string {
    return hex.replace("#", "").toUpperCase();
}
