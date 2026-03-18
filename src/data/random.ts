import type { DataPoint, ChartType } from "../types";

const LABELS_GENERAL = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Eta", "Theta", "Iota", "Kappa"];
const LABELS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SERIES_NAMES = ["Series A", "Series B", "Series C"];

export interface RandomDataResult {
    data: DataPoint[];
    seriesNames?: string[];
}

export function generateRandomData(type: ChartType, count?: number, multiSeries?: boolean): RandomDataResult {
    const n = count ?? (type === "radar" ? 6 : type === "donut" ? 5 : 7);

    if (type === "line" || type === "area") {
        // Time-series-like data with trend
        const labels = LABELS_MONTHS.slice(0, n);
        let value = 20 + Math.random() * 30;
        const data = labels.map((label) => {
            value += (Math.random() - 0.4) * 15;
            value = Math.max(5, value);
            return { label, value: Math.round(value) };
        });
        return { data };
    }

    if (type === "donut") {
        const labels = LABELS_GENERAL.slice(0, n);
        const data = labels.map((label) => ({
            label,
            value: Math.round(10 + Math.random() * 40),
        }));
        return { data };
    }

    if (type === "radar") {
        const axes = ["Speed", "Power", "Range", "Defense", "Health", "Luck", "Agility", "Magic"];
        const data = axes.slice(0, n).map((label) => ({
            label,
            value: Math.round(20 + Math.random() * 80),
        }));
        return { data };
    }

    // bar (default)
    const labels = LABELS_GENERAL.slice(0, n);

    if (multiSeries) {
        // Multi-series for stacked/grouped bar
        const seriesCount = 3;
        const seriesNames = SERIES_NAMES.slice(0, seriesCount);
        const data = labels.map((label) => {
            const values = Array.from({ length: seriesCount }, () =>
                Math.round(10 + Math.random() * 50)
            );
            return {
                label,
                value: values.reduce((s, v) => s + v, 0),
                values,
            };
        });
        return { data, seriesNames };
    }

    const data = labels.map((label) => ({
        label,
        value: Math.round(10 + Math.random() * 90),
    }));
    return { data };
}
