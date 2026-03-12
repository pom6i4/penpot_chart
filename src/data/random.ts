import type { DataPoint, ChartType } from "../types";

const LABELS_GENERAL = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa"];
const LABELS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function generateRandomData(type: ChartType, count?: number): DataPoint[] {
    const n = count ?? (type === "radar" ? 6 : type === "donut" ? 5 : 7);

    if (type === "line" || type === "area") {
        // Time-series-like data with trend
        const labels = LABELS_MONTHS.slice(0, n);
        let value = 20 + Math.random() * 30;
        return labels.map((label) => {
            value += (Math.random() - 0.4) * 15;
            value = Math.max(5, value);
            return { label, value: Math.round(value) };
        });
    }

    if (type === "donut") {
        const labels = LABELS_GENERAL.slice(0, n);
        return labels.map((label) => ({
            label,
            value: Math.round(10 + Math.random() * 40),
        }));
    }

    if (type === "radar") {
        const axes = ["Speed", "Power", "Range", "Defense", "Health", "Luck", "Agility", "Magic"];
        return axes.slice(0, n).map((label) => ({
            label,
            value: Math.round(20 + Math.random() * 80),
        }));
    }

    // bar (default)
    const labels = LABELS_GENERAL.slice(0, n);
    return labels.map((label) => ({
        label,
        value: Math.round(10 + Math.random() * 90),
    }));
}
