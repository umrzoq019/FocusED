const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;

// Keep the complete calculator panel inside the visible exam viewport.
export function clampCalculatorPosition(position, size, viewport, margin = 8) {
    const gap = Math.max(0, finite(margin, 8));
    const width = Math.max(0, finite(viewport?.width));
    const height = Math.max(0, finite(viewport?.height));
    const minX = Math.min(gap, width / 2), minY = Math.min(gap, height / 2);
    const maxX = Math.max(minX, width - Math.max(0, finite(size?.width)) - gap);
    const maxY = Math.max(minY, height - Math.max(0, finite(size?.height)) - gap);
    return {
        x: Math.min(maxX, Math.max(minX, finite(position?.x, maxX))),
        y: Math.min(maxY, Math.max(minY, finite(position?.y, minY))),
    };
}

export function defaultCalculatorPosition(size, viewport) {
    return clampCalculatorPosition({
        x: finite(viewport?.width) - finite(size?.width) - 24,
        y: Math.max(16, (finite(viewport?.height) - finite(size?.height)) / 2),
    }, size, viewport);
}
