// Match a literal selection back to authored text. Rendered formula annotations
// may alter DOM text lengths; ambiguous selections are refused rather than
// highlighting the wrong words.
export function examSelectionRange(source, quote, prefixLength) {
    if (typeof source !== 'string' || typeof quote !== 'string' || !quote.trim() || quote.length > 10000) return null;
    if (Number.isInteger(prefixLength) && prefixLength >= 0 && source.slice(prefixLength, prefixLength + quote.length) === quote) return [prefixLength, prefixLength + quote.length];
    const start = source.indexOf(quote);
    return start >= 0 && source.indexOf(quote, start + 1) < 0 ? [start, start + quote.length] : null;
}

export function examSelectionPosition(rect, width, height) {
    const popupWidth = 180, popupHeight = 48, gap = 8;
    const left = Math.max(8, Math.min(Math.max(8, width - popupWidth - 8), rect.left + rect.width / 2 - popupWidth / 2));
    const top = rect.top >= popupHeight + gap + 8 ? rect.top - popupHeight - gap : Math.min(Math.max(8, height - popupHeight - 8), rect.bottom + gap);
    return { left, top: Math.max(8, top) };
}
