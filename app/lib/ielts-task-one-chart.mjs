// Bounded, declarative data only. Charts never accept markup, assets or SVG paths.
const label = (value, limit) => typeof value === 'string' && value.trim().length > 0 && value.length <= limit;
export function parseTaskOneChart(value, common) {
    if (!value || !['grouped-bars', 'line'].includes(value.kind) || !label(value.unit, 48)
        || !label(value.categoryLabel, 48) || !Number.isFinite(value.maximum) || value.maximum <= 0 || value.maximum > 1e9
        || !Array.isArray(value.categories) || value.categories.length < 2 || value.categories.length > 8
        || value.categories.some(category => !label(category, 32))
        || new Set(value.categories.map(category => category.trim())).size !== value.categories.length
        || !Array.isArray(value.series) || value.series.length < 1 || value.series.length > 3) return null;
    const names = new Set();
    for (const series of value.series) {
        if (!series || !label(series.name, 40) || names.has(series.name.trim()) || !Array.isArray(series.values)
            || series.values.length !== value.categories.length
            || series.values.some(number => !Number.isFinite(number) || number < 0 || number > value.maximum)) return null;
        names.add(series.name.trim());
    }
    return { ...common, type: 'data-chart', kind: value.kind, unit: value.unit.trim(), categoryLabel: value.categoryLabel.trim(),
        maximum: value.maximum, categories: value.categories.map(category => category.trim()),
        series: value.series.map(series => ({ name: series.name.trim(), values: [...series.values] })) };
}

export const taskOneNumber = value => new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 }).format(value);

/** Values are already checked by parseTaskOneChart. Every coordinate is computed. */
export function taskOneChartLayout(diagram) {
    const width = 760, height = 350, left = 78, top = 34, right = 22, bottom = 72;
    const plotWidth = width - left - right, plotHeight = height - top - bottom;
    const step = plotWidth / diagram.categories.length;
    const y = value => top + plotHeight * (1 - value / diagram.maximum);
    const ticks = Array.from({ length: 6 }, (_, index) => ({ value: diagram.maximum * index / 5, y: y(diagram.maximum * index / 5) }));
    const categories = diagram.categories.map((label, index) => ({ label, x: left + step * (index + .5) }));
    const barWidth = Math.min(40, step * .72 / diagram.series.length);
    const series = diagram.series.map((series, seriesIndex) => ({ name: series.name,
        points: series.values.map((value, index) => ({ value, x: categories[index].x, y: y(value),
            barX: categories[index].x + (seriesIndex - diagram.series.length / 2) * barWidth,
            barWidth, barHeight: top + plotHeight - y(value) })) }));
    return { width, height, left, top, plotWidth, plotHeight, ticks, categories, series };
}
