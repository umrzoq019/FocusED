export const cambridgeStatuses = ['unattempted', 'wrong', 'mastered'];

const tokenize = text => String(text ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
const stopWords = new Set(['a', 'an', 'for', 'in', 'on', 'of', 'the']);
const concepts = [
    ['round', 'rounding', 'accuracy', 'significant'],
    ['equation', 'equations', 'roots', 'solutions'],
    ['projectile', 'kinematics', 'trajectory', 'acceleration'],
    ['sequence', 'sequences', 'series', 'progression', 'progressions', 'patterns'],
    ['indices', 'powers', 'exponents'],
    ['velocity', 'speed'],
    ['polarised', 'polarized', 'polarisation', 'polarization', 'polariser', 'polarizer'],
];
const synonyms = new Map(concepts.flatMap(group => group.map(word => [word, group])));

export function searchCambridgeQuestions(rows, filters, progress = {}) {
    const terms = tokenize(filters.query).filter(word => !stopWords.has(word));
    return rows.flatMap(row => {
        if (['level', 'code', 'year', 'difficulty'].some(field => filters[field] && String(row[field]) !== filters[field])) return [];
        if (filters.status && (progress[row.id] || 'unattempted') !== filters.status) return [];
        const title = tokenize([row.topic, row.title, row.code, row.paper, row.year, 'q' + row.number, row.session].join(' '));
        const indexed = [...title, ...tokenize(row.aliases)];
        if (terms.some(term => !(synonyms.get(term) || [term]).some(word => indexed.some(value => value === word || word.length >= 4 && value.startsWith(word))))) return [];
        return [{ row, score: terms.filter(term => title.includes(term)).length }];
    }).sort((a, b) => b.score - a.score || b.row.year - a.row.year || a.row.code.localeCompare(b.row.code) ||
        a.row.number - b.row.number).map(item => item.row);
}

export function readCambridgeProgress(storage, key, rows) {
    try {
        const value = JSON.parse(storage.getItem(key));
        if (!value || Array.isArray(value) || typeof value !== 'object') return {};
        return Object.fromEntries(rows.flatMap(({ id }) => ['wrong', 'mastered'].includes(value[id]) ? [[id, value[id]]] : []));
    } catch { return {}; }
}
