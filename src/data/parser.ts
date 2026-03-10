import type { DataPoint } from "../types";

/**
 * Parse CSV/TSV text into DataPoint[].
 * Expects two columns: label, value.
 * Auto-detects delimiter (tab > semicolon > comma).
 */
export function parseCSV(text: string): DataPoint[] {
    const lines = text.trim().split(/\r?\n/).filter((l) => l.trim());
    if (lines.length === 0) return [];

    // Auto-detect delimiter
    const firstLine = lines[0];
    let delimiter = ",";
    if (firstLine.includes("\t")) delimiter = "\t";
    else if (firstLine.includes(";")) delimiter = ";";

    // Check if first line is a header (non-numeric second column)
    const firstCols = firstLine.split(delimiter).map((c) => c.trim());
    const hasHeader = firstCols.length >= 2 && isNaN(Number(firstCols[1]));
    const dataLines = hasHeader ? lines.slice(1) : lines;

    const result: DataPoint[] = [];
    for (const line of dataLines) {
        const cols = line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ""));
        if (cols.length < 2) continue;
        const label = cols[0];
        const value = Number(cols[1]);
        if (label && !isNaN(value)) {
            result.push({ label, value });
        }
    }
    return result;
}

/**
 * Parse JSON array into DataPoint[].
 * Supports: [{label, value}], [{name, count}], [[label, value]], etc.
 */
export function parseJSON(text: string): DataPoint[] {
    try {
        const data = JSON.parse(text);
        if (!Array.isArray(data)) return [];

        return data
            .map((item: unknown) => {
                if (Array.isArray(item) && item.length >= 2) {
                    return { label: String(item[0]), value: Number(item[1]) };
                }
                if (typeof item === "object" && item !== null) {
                    const obj = item as Record<string, unknown>;
                    const label = String(obj.label ?? obj.name ?? obj.category ?? obj.key ?? "");
                    const value = Number(obj.value ?? obj.count ?? obj.amount ?? obj.total ?? 0);
                    if (label && !isNaN(value)) return { label, value };
                }
                return null;
            })
            .filter((d): d is DataPoint => d !== null);
    } catch {
        return [];
    }
}

/**
 * Auto-detect format and parse.
 */
export function parseData(text: string): DataPoint[] {
    const trimmed = text.trim();
    if (trimmed.startsWith("[")) {
        const result = parseJSON(trimmed);
        if (result.length > 0) return result;
    }
    return parseCSV(trimmed);
}
