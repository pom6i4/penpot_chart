/**
 * plugin.ts — Penpot sandbox executor for penpot-chart.
 *
 * Runs inside Penpot's SES sandbox. Receives chart specs from the UI,
 * calls Penpot API to create native shapes on the canvas.
 */

import type { ChartSpec, PluginMessage } from "./types";
import type { ChartOp } from "./charts/donut";
import { buildDonutChart } from "./charts/donut";
import { buildBarChart, buildHorizontalBarChart } from "./charts/bar";
import { buildLineChart } from "./charts/line";
import { buildAreaChart } from "./charts/area";
import { buildRadarChart } from "./charts/radar";
import { buildMixedChart } from "./charts/mixed";
import { buildScatterChart } from "./charts/scatter";

declare const __PLUGIN_BASE__: string;

// Open the plugin UI panel
// Base path is injected at build time via PLUGIN_BASE (default "/", "/penpot_chart/" on GitHub Pages)
const pluginBase = typeof __PLUGIN_BASE__ !== "undefined" ? __PLUGIN_BASE__ : "/";
penpot.ui.open("Penpot Chart", `${pluginBase}index.html?theme=${penpot.theme}`, {
    width: 360,
    height: 760,
});

// Sync theme when Penpot switches light/dark
penpot.on("themechange", (newTheme: string) => {
    penpot.ui.sendMessage({ kind: "themechange", theme: newTheme });
});

// Send available fonts to UI (after a small delay to ensure UI is loaded)
setTimeout(() => {
    try {
        const fonts = penpot.fonts.all.map((f: any) => ({
            name: f.name,
            fontId: f.fontId,
            fontFamily: f.fontFamily,
            variants: (f.variants || []).map((v: any) => ({
                fontWeight: v.fontWeight,
                fontStyle: v.fontStyle,
            })),
        }));
        penpot.ui.sendMessage({ kind: "fonts", fonts });
    } catch (err) {
        console.warn("[penpot-chart] Could not load fonts:", err);
    }
}, 500);

// ─── Selection change listener ────────────────────────────

penpot.on("selectionchange", () => {
    const sel = penpot.selection;
    if (sel.length === 1 && sel[0].name?.startsWith("Chart: ")) {
        const group = sel[0];
        const specJson = group.getPluginData("chart-spec");
        let spec: ChartSpec | null = null;
        try {
            if (specJson) spec = JSON.parse(specJson);
        } catch (e) {
            console.warn("[penpot-chart] Bad pluginData:", e);
        }
        penpot.ui.sendMessage({
            kind: "chart-selected",
            spec,
            groupId: group.id,
            x: group.x,
            y: group.y,
        });
    } else {
        penpot.ui.sendMessage({ kind: "chart-deselected" });
    }
});

// ─── Build chart from spec ────────────────────────────────

function buildFromSpec(spec: ChartSpec): ChartOp[] {
    switch (spec.type) {
        case "donut": return buildDonutChart(spec);
        case "bar": return spec.horizontalBar ? buildHorizontalBarChart(spec) : buildBarChart(spec);
        case "line": return buildLineChart(spec);
        case "area": return buildAreaChart(spec);
        case "radar": return buildRadarChart(spec);
        case "mixed": return buildMixedChart(spec);
        case "scatter": return buildScatterChart(spec);
        default: return buildDonutChart(spec);
    }
}

// ─── Listen for messages from the UI ──────────────────────

penpot.ui.onMessage<PluginMessage>((message) => {
    if (message.kind === "generate" || message.kind === "update") {
        // Wrap entire chart operation in a single undo block (#25)
        let undoBlockId: ReturnType<typeof penpot.history.undoBlockBegin> | undefined;
        try {
            undoBlockId = penpot.history.undoBlockBegin();
        } catch (_) {
            // API may not be available in older Penpot versions
        }
        try {
            const spec = message.spec;
            let overrideX: number | undefined;
            let overrideY: number | undefined;

            // Preserved state from old group (safe manual edits)
            let oldRotation: number | undefined;
            let oldOpacity: number | undefined;
            let oldBlendMode: string | undefined;
            let oldShadows: any[] | undefined;
            let oldBlur: any | undefined;
            let oldGroupName: string | undefined;
            let oldConstraintsH: string | undefined;
            let oldConstraintsV: string | undefined;
            let oldExports: any[] | undefined;
            let oldGrids: any[] | undefined;
            const hiddenSubGroups: Set<string> = new Set();
            // Text element overrides: name → {dx, dy, fontId, fontFamily, fontWeight, fontSize, fillColor, text}
            const textOverrides: Map<string, { dx: number; dy: number; fontId?: string; fontFamily?: string; fontWeight?: string; fontSize?: number; fillColor?: string; text?: string }> = new Map();
            let oldDataCount = -1; // number of data points in old chart
            let oldSpecData: any = null; // old spec for text comparison

            // If updating, capture state from old group before deleting
            if (message.kind === "update" && message.groupId) {
                const page = penpot.currentPage;
                if (page) {
                    const oldGroup = page.findShapes().find((s: any) => s.id === message.groupId);
                    if (oldGroup) {
                        overrideX = oldGroup.x;
                        overrideY = oldGroup.y;

                        // Capture rotation
                        try {
                            if (typeof oldGroup.rotation === "number" && oldGroup.rotation !== 0) {
                                oldRotation = oldGroup.rotation;
                            }
                        } catch (_) {}

                        // Capture opacity (default is 1; ignore "mixed"/null returned by groups with Bounds rect)
                        try {
                            if (typeof oldGroup.opacity === "number" && oldGroup.opacity >= 0 && oldGroup.opacity < 1) {
                                oldOpacity = oldGroup.opacity;
                            }
                        } catch (_) {}

                        // Capture blend mode (default is "normal")
                        try {
                            if (oldGroup.blendMode && oldGroup.blendMode !== "normal") {
                                oldBlendMode = oldGroup.blendMode;
                            }
                        } catch (_) {}

                        // Capture shadows and blur
                        try {
                            if (oldGroup.shadows?.length > 0) oldShadows = oldGroup.shadows;
                            if (oldGroup.blur) oldBlur = oldGroup.blur;
                        } catch (_) {}

                        // Capture custom group name (if user renamed it)
                        try {
                            const defaultName = `Chart: ${spec.type}`;
                            if (oldGroup.name && oldGroup.name !== defaultName) {
                                oldGroupName = oldGroup.name;
                            }
                        } catch (_) {}

                        // Capture constraints (responsive layout)
                        try {
                            if (oldGroup.constraintsHorizontal && oldGroup.constraintsHorizontal !== "left") {
                                oldConstraintsH = oldGroup.constraintsHorizontal;
                            }
                            if (oldGroup.constraintsVertical && oldGroup.constraintsVertical !== "top") {
                                oldConstraintsV = oldGroup.constraintsVertical;
                            }
                        } catch (_) {}

                        // Capture export settings
                        try {
                            if (oldGroup.exports?.length > 0) oldExports = oldGroup.exports;
                        } catch (_) {}

                        // Capture grid guides
                        try {
                            if ((oldGroup as any).grids?.length > 0) oldGrids = (oldGroup as any).grids;
                        } catch (_) {}

                        // Read old spec (for data count, text comparison, and saved dimensions)
                        try {
                            const oldSpec = JSON.parse(oldGroup.getPluginData("chart-spec") || "{}");
                            if (oldSpec.data?.length) oldDataCount = oldSpec.data.length;
                            oldSpecData = oldSpec;
                        } catch (_) {}

                        // Capture scale: compare actual canvas size vs SAVED spec size
                        // If user manually resized the group in Penpot canvas → adopt canvas size (refit)
                        // If user only changed W/H in plugin UI → honour the new UI values
                        try {
                            const savedW = oldSpecData?.width || spec.width;
                            const savedH = oldSpecData?.height || spec.height;
                            if (oldGroup.width && oldGroup.height && savedW && savedH) {
                                const sx = oldGroup.width / savedW;
                                const sy = oldGroup.height / savedH;
                                // Only override if user physically resized on canvas (>2% diff from saved spec)
                                if (Math.abs(sx - 1) > 0.02 || Math.abs(sy - 1) > 0.02) {
                                    spec.width = Math.round(oldGroup.width);
                                    spec.height = Math.round(oldGroup.height);
                                }
                            }
                        } catch (_) {}

                        // Capture hidden sub-groups and text element positions/fonts
                        try {
                            const groupX = oldGroup.x || 0;
                            const groupY = oldGroup.y || 0;

                            // Recursive function to capture text elements from nested groups
                            function captureTexts(parent: any, prefix: string) {
                                const kids = parent.children;
                                if (!kids) return;
                                for (const child of kids) {
                                    // Hidden sub-groups
                                    if (child.hidden === true && child.name) {
                                        hiddenSubGroups.add(child.name);
                                    }
                                    // Text elements — capture position offset + font
                                    if (child.type === "text" && child.name) {
                                        const key = prefix ? `${prefix}/${child.name}` : child.name;
                                        const dx = (child.x || 0) - groupX;
                                        const dy = (child.y || 0) - groupY;
                                        const override: any = { dx, dy };
                                        // Capture text content
                                        try {
                                            const txt = child.characters ?? child.plainText ?? "";
                                            if (txt) override.text = txt;
                                        } catch (_) {}
                                        try {
                                            const range = child.getRange(0, 1);
                                            if (range) {
                                                if ((range as any).fontId) override.fontId = (range as any).fontId;
                                                if ((range as any).fontFamily) override.fontFamily = (range as any).fontFamily;
                                                if ((range as any).fontWeight) override.fontWeight = String((range as any).fontWeight);
                                                if ((range as any).fontSize) override.fontSize = (range as any).fontSize;
                                                if ((range as any).fills?.[0]?.color) override.fillColor = (range as any).fills[0].color;
                                            }
                                        } catch (_) {}
                                        textOverrides.set(key, override);
                                    }
                                    // Recurse into sub-groups
                                    if (child.children) {
                                        captureTexts(child, child.name || prefix);
                                    }
                                }
                            }
                            captureTexts(oldGroup, "");
                        } catch (_) {}

                        try { oldGroup.remove(); } catch (e) {
                            console.warn("[penpot-chart] Could not remove old group:", e);
                        }
                    }
                }
            }

            const ops = buildFromSpec(spec);
            const isUpdate = message.kind === "update";
            const result = executeOps(ops, spec.width, spec.height, spec.title || spec.type, spec.fontFamily, spec.fontWeight, overrideX, overrideY, isUpdate);

            // Store spec on the created group for future editing
            if (result.group) {
                result.group.setPluginData("chart-spec", JSON.stringify(spec));
                result.group.setPluginData("chart-version", "1.11.0");


                // Restore rotation
                if (oldRotation !== undefined) {
                    try { result.group.rotation = oldRotation; } catch (_) {}
                }

                // Restore opacity
                if (oldOpacity !== undefined) {
                    try { result.group.opacity = oldOpacity; } catch (_) {}
                }

                // Restore blend mode
                if (oldBlendMode) {
                    try { result.group.blendMode = oldBlendMode; } catch (_) {}
                }

                // Restore shadows and blur
                if (oldShadows) {
                    try { result.group.shadows = oldShadows; } catch (_) {}
                }
                if (oldBlur) {
                    try { result.group.blur = oldBlur; } catch (_) {}
                }

                // Restore custom group name
                if (oldGroupName) {
                    try { result.group.name = oldGroupName; } catch (_) {}
                }

                // Restore constraints
                if (oldConstraintsH) {
                    try { result.group.constraintsHorizontal = oldConstraintsH; } catch (_) {}
                }
                if (oldConstraintsV) {
                    try { result.group.constraintsVertical = oldConstraintsV; } catch (_) {}
                }

                // Restore export settings
                if (oldExports) {
                    try { result.group.exports = oldExports; } catch (_) {}
                }

                // Restore grid guides
                if (oldGrids) {
                    try { result.group.grids = oldGrids; } catch (_) {}
                }

                // Restore hidden sub-groups and text element positions/fonts
                try {
                    const newGroupX = result.group.x || 0;
                    const newGroupY = result.group.y || 0;

                    // Only restore saved text (dx, dy) offsets when the chart's layout geometry is unchanged
                    // so adding/removing a title, legend, labels, or switching chart/bar modes never causes overlaps.
                    const layoutUnchanged = Boolean(
                        oldSpecData &&
                        oldSpecData.type === spec.type &&
                        oldSpecData.width === spec.width &&
                        oldSpecData.height === spec.height &&
                        Boolean(oldSpecData.title) === Boolean(spec.title) &&
                        Boolean(oldSpecData.showLegend) === Boolean(spec.showLegend) &&
                        Boolean(oldSpecData.showLabels) === Boolean(spec.showLabels) &&
                        Boolean(oldSpecData.showGridValues) === Boolean(spec.showGridValues) &&
                        oldSpecData.barMode === spec.barMode &&
                        Boolean(oldSpecData.horizontalBar) === Boolean(spec.horizontalBar) &&
                        oldSpecData.donutThickness === spec.donutThickness &&
                        oldSpecData.startAngle === spec.startAngle
                    );

                    function restoreTexts(parent: any, prefix: string) {
                        const kids = parent.children;
                        if (!kids) return;
                        for (const child of kids) {
                            // Restore hidden state
                            if (child.name && hiddenSubGroups.has(child.name)) {
                                child.hidden = true;
                            }
                            // Restore text position, font, and content (ONLY if data count unchanged)
                            if (child.type === "text" && child.name && oldDataCount === spec.data.length) {
                                const key = prefix ? `${prefix}/${child.name}` : child.name;
                                const saved = textOverrides.get(key);
                                if (saved) {
                                    // Restore position only if chart layout geometry did not change
                                    if (layoutUnchanged) {
                                        child.x = newGroupX + saved.dx;
                                        child.y = newGroupY + saved.dy;
                                    }

                                    // Restore custom text content if user edited it in Penpot
                                    try {
                                        if (saved.text) {
                                            const autoText = child.characters || child.plainText || "";
                                            // Determine expected text from old spec
                                            let expectedOldText = autoText; // fallback: assume unchanged
                                            if (oldSpecData) {
                                                // Extract expected text based on element name pattern
                                                const name = child.name || "";
                                                const labelMatch = name.match(/^Label: (.+)$/);
                                                const valueMatch = name.match(/^Value: (.+)$/);
                                                const titleMatch = name === "Title";
                                                if (labelMatch) {
                                                    const dpName = labelMatch[1];
                                                    const oldDp = oldSpecData.data?.find((d: any) => d.label === dpName);
                                                    if (oldDp) expectedOldText = oldDp.label;
                                                } else if (valueMatch) {
                                                    const dpName = valueMatch[1].split("/")[0]; // handle "A/S1" format
                                                    const oldDp = oldSpecData.data?.find((d: any) => d.label === dpName);
                                                    if (oldDp) expectedOldText = String(oldDp.value);
                                                } else if (titleMatch) {
                                                    expectedOldText = oldSpecData.title || "";
                                                }
                                            }
                                            // If user changed text (saved != expected from old spec), preserve user's text
                                            if (saved.text !== expectedOldText && saved.text !== autoText) {
                                                child.characters = saved.text;
                                            }
                                        }
                                    } catch (_) {}

                                    // Restore font if changed by user
                                    try {
                                        const text = child.characters || child.plainText || "";
                                        if (text.length > 0) {
                                            const range = child.getRange(0, text.length);
                                            if (range && saved.fontId) {
                                                applyFontVariant(range, saved.fontId, saved.fontWeight || "400");
                                            }
                                            if (range && saved.fontSize) (range as any).fontSize = saved.fontSize;
                                            if (range && saved.fillColor) {
                                                try { (range as any).fills = [{ fillColor: saved.fillColor, fillOpacity: 1 }]; } catch (_) {}
                                            }
                                        }
                                    } catch (_) {}
                                }
                            }
                            // Recurse into sub-groups
                            if (child.children) {
                                restoreTexts(child, child.name || prefix);
                            }
                        }
                    }
                    restoreTexts(result.group, "");
                } catch (_) {}

                // Re-select the new group so selection is preserved after update
                try {
                    penpot.selection = [result.group];
                } catch (_) { /* selection API may not be available */ }
            }

            penpot.ui.sendMessage({
                kind: "result",
                success: true,
                elementCount: result.count,
                groupId: result.group?.id,
            });
        } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            console.error("[penpot-chart] Generation error:", msg);
            penpot.ui.sendMessage({
                kind: "result",
                success: false,
                elementCount: 0,
                error: msg,
            });
        } finally {
            // Close undo block so all operations are undone as one step
            if (undoBlockId) {
                try {
                    penpot.history.undoBlockFinish(undoBlockId);
                } catch (_) { }
            }
        }
    }
});

/**
 * Resolve and apply a valid font + weight variant supported by Penpot's loaded font catalog.
 * Prevents Penpot validation errors when a requested weight (e.g. 600) is unavailable for the font.
 */
function applyFontVariant(range: any, requestedFontId: string | undefined, requestedWeight: string) {
    const allFonts: any[] = penpot.fonts?.all || [];
    let font = requestedFontId ? allFonts.find((f: any) => f.fontId === requestedFontId) : undefined;
    if (!font) {
        font = allFonts.find((f: any) => String(f.name || "").toLowerCase().includes("source sans")) || allFonts[0];
    }
    if (!font) return;

    const variants: any[] = Array.isArray(font.variants) ? font.variants : [];
    const targetNum = parseInt(requestedWeight, 10) || 400;
    const normalVariants = variants.filter((v: any) => !v.fontStyle || v.fontStyle === "normal");
    const pool = normalVariants.length > 0 ? normalVariants : variants;

    let chosen = pool.find((v: any) => String(v.fontWeight) === String(requestedWeight));
    if (!chosen && pool.length > 0) {
        chosen = pool.reduce((best: any, v: any) => {
            const bestDiff = Math.abs((parseInt(String(best.fontWeight), 10) || 400) - targetNum);
            const curDiff = Math.abs((parseInt(String(v.fontWeight), 10) || 400) - targetNum);
            return curDiff < bestDiff ? v : best;
        }, pool[0]);
    }

    try { range.fontId = font.fontId; } catch (_) {}
    try { if (font.fontFamily) range.fontFamily = font.fontFamily; } catch (_) {}
    if (chosen) {
        try {
            const vid = chosen.fontVariantId || chosen.id;
            if (vid) range.fontVariantId = vid;
        } catch (_) {}
        try { range.fontWeight = String(chosen.fontWeight); } catch (_) {}
    }
}

/**
 * Execute chart operations against the Penpot API.
 * Creates a board (frame) containing all chart elements.
 */
function executeOps(ops: ChartOp[], chartW: number, chartH: number, chartName: string, fontId?: string, specFontWeight?: string, overrideX?: number, overrideY?: number, isUpdate?: boolean): { count: number; group: any } {
    const page = penpot.currentPage;
    if (!page) return { count: 0, group: null };

    // Find position for the new chart — center in current viewport
    let offsetX = 0;
    let offsetY = 0;
    try {
        const vc = penpot.viewport.center;
        offsetX = vc.x - chartW / 2;
        offsetY = vc.y - chartH / 2;
    } catch (_) {
        // Fallback: offset to right of existing content
        try {
            const boards = page.findShapes({ type: "board" });
            for (const b of boards) {
                const right = (b.x || 0) + (b.width || 0);
                if (right > offsetX) offsetX = right;
            }
            const groups = page.findShapes({ type: "group" });
            for (const g of groups) {
                const right = (g.x || 0) + (g.width || 0);
                if (right > offsetX) offsetX = right;
            }
            if (offsetX > 0) offsetX += 100;
        } catch (_) {}
    }
    if (overrideX !== undefined) offsetX = overrideX;
    if (overrideY !== undefined) offsetY = overrideY;

    // Create chart elements, bucket by group
    const groupBuckets: Map<string, any[]> = new Map();
    const ungrouped: any[] = [];

    // Add transparent bounding rect to enforce exact chart dimensions (#23)
    try {
        const boundingRect = penpot.createRectangle();
        if (boundingRect) {
            boundingRect.name = "Bounds";
            boundingRect.x = offsetX;
            boundingRect.y = offsetY;
            boundingRect.resize(chartW, chartH);
            boundingRect.fills = [{ fillColor: "#000000", fillOpacity: 0 }];
            boundingRect.opacity = 0;
            ungrouped.unshift(boundingRect);
        }
    } catch (_) { }

    for (const op of ops) {
        try {
            let shape: any = null;
            switch (op.kind) {
                case "create_shape_svg": {
                    shape = penpot.createShapeFromSvg(op.svg);
                    if (shape) {
                        shape.name = op.name;
                        shape.x = offsetX + op.x;
                        shape.y = offsetY + op.y;
                    }
                    break;
                }

                case "create_text": {
                    shape = penpot.createText(op.text);
                    if (shape) {
                        shape.name = op.name;
                        shape.x = offsetX + op.x;
                        shape.y = offsetY + op.y;
                        // Use fixed width for center/right aligned text so alignment works
                        if (op.align && op.align !== "left") {
                            shape.growType = "fixed";
                            shape.resize(op.width, op.height);
                        } else {
                            shape.growType = "auto-width";
                        }
                        try {
                            const range = shape.getRange(0, op.text.length);
                            if (range) {
                                if (op.fontSize) (range as any).fontSize = op.fontSize;
                                // Apply text alignment
                                if (op.align) {
                                    try { (range as any).textAlign = op.align; } catch (_) {}
                                }
                                // Resolve font + nearest supported weight variant (avoids invalid :fontWeight errors)
                                const weight = op.fontWeight || specFontWeight || "400";
                                applyFontVariant(range, fontId, weight);
                                if (op.color) {
                                    range.fills = [{ fillColor: op.color, fillOpacity: 1 }];
                                }
                            }
                        } catch (_) {
                            if (op.color) {
                                try { shape.fills = [{ fillColor: op.color, fillOpacity: 1 }]; } catch (__) { }
                            }
                        }
                    }
                    break;
                }

                case "create_rect": {
                    shape = penpot.createRectangle();
                    if (shape) {
                        shape.name = op.name;
                        shape.x = offsetX + op.x;
                        shape.y = offsetY + op.y;
                        shape.resize(op.width, op.height);
                        shape.fills = [{ fillColor: op.fill, fillOpacity: 1 }];
                        if (op.cornerRadius != null) shape.borderRadius = op.cornerRadius;
                        // Per-corner radii override uniform borderRadius
                        if (op.borderRadiusTopLeft != null) shape.borderRadiusTopLeft = op.borderRadiusTopLeft;
                        if (op.borderRadiusTopRight != null) shape.borderRadiusTopRight = op.borderRadiusTopRight;
                        if (op.borderRadiusBottomLeft != null) shape.borderRadiusBottomLeft = op.borderRadiusBottomLeft;
                        if (op.borderRadiusBottomRight != null) shape.borderRadiusBottomRight = op.borderRadiusBottomRight;
                        // Apply stroke if specified
                        if (op.strokeColor && op.strokeWidth && op.strokeWidth > 0) {
                            try {
                                shape.strokes = [{
                                    strokeColor: op.strokeColor,
                                    strokeOpacity: 1,
                                    strokeWidth: op.strokeWidth,
                                    strokeAlignment: "center" as any,
                                }];
                            } catch (strokeErr) {
                                console.warn("[penpot-chart] Stroke failed:", strokeErr);
                            }
                        }
                    }
                    break;
                }
            }

            if (shape) {
                const groupName = (op as any).group;
                if (groupName) {
                    if (!groupBuckets.has(groupName)) groupBuckets.set(groupName, []);
                    groupBuckets.get(groupName)!.push(shape);
                } else {
                    ungrouped.push(shape);
                }
            }
        } catch (opErr) {
            console.warn("[penpot-chart] Op failed:", op.kind, opErr);
        }
    }

    // Create sub-groups, then wrap all in a chart group
    const allSubGroupsAndShapes: any[] = [];

    // Desired sub-group order for a clean layer panel (first = bottom, last = top in Penpot)
    const groupOrder = ["Grid", "Data", "Bars", "Segments", "Center", "Values", "Labels", "Legend", "Title"];
    const orderedKeys = groupOrder.filter(k => groupBuckets.has(k));
    for (const k of groupBuckets.keys()) {
        if (!orderedKeys.includes(k)) orderedKeys.push(k);
    }

    // Group emoji prefixes for fallback naming
    const groupIcons: Record<string, string> = {
        Title: "📌", Segments: "🍩", Values: "🔢", Bars: "📊", Data: "📈",
        Center: "⊙", Grid: "▦", Axes: "📐", Legend: "◻", Labels: "🏷",
    };

    for (const key of orderedKeys) {
        const shapes = groupBuckets.get(key)!;
        if (shapes.length === 0) continue;

        let grouped = false;
        if (shapes.length > 1) {
            try {
                const subGroup = penpot.group(shapes);
                if (subGroup) {
                    subGroup.name = key;
                    allSubGroupsAndShapes.push(subGroup);
                    grouped = true;
                    console.log(`[penpot-chart] Sub-group "${key}" created with ${shapes.length} elements`);
                }
            } catch (err) {
                console.warn(`[penpot-chart] Sub-group "${key}" failed:`, err);
            }
        }

        if (!grouped) {
            // Fallback: prefix element names so they're visually grouped in layers
            const icon = groupIcons[key] || "▸";
            for (const s of shapes) {
                try {
                    if (!s.name.startsWith(key)) {
                        s.name = `${icon} ${s.name}`;
                    }
                } catch (_) { }
                allSubGroupsAndShapes.push(s);
            }
        }
    }

    allSubGroupsAndShapes.push(...ungrouped);

    // Main chart group
    let mainGroup: any = null;
    if (allSubGroupsAndShapes.length > 0) {
        try {
            const chartGroup = penpot.group(allSubGroupsAndShapes);
            if (chartGroup) {
                chartGroup.name = `Chart: ${chartName}`;
                mainGroup = chartGroup;
            }
        } catch (err) {
            console.warn("[penpot-chart] Main group failed:", err);
        }
    }

    // Center viewport only for new charts, not updates (#24)
    if (!isUpdate) {
        try {
            penpot.viewport.center = { x: offsetX + chartW / 2, y: offsetY + chartH / 2 };
        } catch (_) { }
    }

    const total = [...groupBuckets.values()].reduce((s, a) => s + a.length, 0) + ungrouped.length;
    console.log(`[penpot-chart] Created ${total} elements "${chartName}"`);
    return { count: total, group: mainGroup };
}
