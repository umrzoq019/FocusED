import { assessUniversityFit, latestUniversityFacts, universityCountry } from './university-workspace.mjs';
import { MATCH_BANDS, admissionRate, matchBand, parseSat } from './university-match.mjs';

export const MAX_COMPARE = 4;

const orderName = (a, b) => String(a.name).localeCompare(String(b.name), 'en') || a.id.localeCompare(b.id);
export const rankingKey = fact => JSON.stringify([fact.provider, fact.period]);
export function catalogParameters(search) {
    const value = (key, max = 200) => { const text = (search.get(key) || '').trim(); if (text.length > max) throw Error('Search parameter is too long.'); return text; };
    const integer = (key, fallback, max) => { const raw = search.get(key); if (raw == null) return fallback; if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > max) throw Error('Invalid page size or page number.'); return Number(raw); };
    const ids = value('ids', 400).split(',').filter(Boolean);
    if (ids.length > MAX_COMPARE || ids.some(id => !/^[a-zA-Z0-9_-]{1,120}$/.test(id))) throw Error('Choose up to four valid university IDs.');
    const satText = value('sat', 4), sat = satText ? parseSat(satText) : null;
    if (satText && sat === null) throw Error('Enter an SAT total between 400 and 1600.');
    const band = value('band', 10); if (band && (!sat || !MATCH_BANDS.includes(band))) throw Error('Choose a valid score band.');
    const sort = value('sort', 20) || 'ranking';
    if (!['name', 'ranking', 'fit'].includes(sort)) throw Error('Choose a valid catalog order.');
    const ranked = value('rankedOnly', 1); if (ranked && !['0', '1'].includes(ranked)) throw Error('Choose a valid ranking filter.');
    return { ids: [...new Set(ids)], query: value('query', 100).toLocaleLowerCase('en'), country: value('country'), topic: value('topic'), rankedOnly: ranked === '1', sort, page: integer('page', 1, 10000), pageSize: integer('pageSize', 12, 24), rankingTable: value('rankingTable', 400), sat, band, preferences: { countries: value('preferredCountries', 500), subject: value('preferredSubject') } };
}
export function selectCatalog(catalog, facts, options, satRanges = new Map()) {
    const sources = new Map();
    for (const fact of facts) { const rows = sources.get(fact.university_id) || []; rows.push(fact); sources.set(fact.university_id, rows); }
    const countriesById = new Map(catalog.map(row => [row.id, universityCountry(sources.get(row.id)?.find(fact => fact.metric === 'country')?.value_text || row.country || String(row.location || '').split(',').at(-1))]));
    const rankingTables = [...new Map(facts.filter(row => row.metric === 'ranking').sort((a,b) => String(b.period).localeCompare(String(a.period)) || a.provider.localeCompare(b.provider)).map(row => [rankingKey(row), { key: rankingKey(row), provider: row.provider, period: row.period, count: new Set(facts.filter(fact => fact.metric === 'ranking' && rankingKey(fact) === rankingKey(row)).map(fact => fact.university_id)).size }])).values()];
    const table = rankingTables.some(row => row.key === options.rankingTable) ? options.rankingTable : rankingTables.find(row => row.provider === 'QS World University Rankings')?.key || rankingTables[0]?.key || '';
    const ranks = new Map(facts.filter(row => row.metric === 'ranking' && rankingKey(row) === table).sort((a,b) => String(a.verified_at).localeCompare(String(b.verified_at))).map(row => [row.university_id, row.numeric_value ?? Infinity]));
    const facets = { countries: [...new Set(countriesById.values())].filter(Boolean).sort().map(country => country.replace(/\b\w/g, letter => letter.toUpperCase())), topics: [...new Set(catalog.flatMap(row => Array.isArray(row.tags) ? row.tags : []))].sort(), rankingTables };
    let rows = catalog.filter(row => (!options.ids.length || options.ids.includes(row.id)) && (!options.rankedOnly || ranks.has(row.id)) && (!options.query || `${row.name} ${row.location || ''} ${typeof row.description === 'string' ? row.description : ''} ${(row.tags || []).join(' ')}`.toLocaleLowerCase('en').includes(options.query)) && (!options.country || countriesById.get(row.id) === universityCountry(options.country)) && (!options.topic || row.tags?.includes(options.topic)));
    let bandCounts = null;
    if (options.sat) {
        const rates = new Map();
        for (const [id, rows] of sources) { const rate = admissionRate(rows); if (rate !== null) rates.set(id, rate); }
        const bands = new Map(rows.map(row => [row.id, matchBand(options.sat, satRanges.get(row.id), rates.get(row.id) ?? null)?.band || 'unknown']));
        bandCounts = { reach: 0, target: 0, safety: 0, unknown: 0 };
        for (const value of bands.values()) bandCounts[value]++;
        if (options.band) rows = rows.filter(row => bands.get(row.id) === options.band);
    }
    const fits = options.sort === 'fit' ? new Map(rows.map(row => [row.id, assessUniversityFit(row, options.preferences, latestUniversityFacts(facts, row.id))])) : null;
    rows.sort((a,b) => options.sort === 'ranking' ? (ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity) || orderName(a,b) : options.sort === 'fit' ? fits.get(a.id).conflicts - fits.get(b.id).conflicts || fits.get(b.id).matches.length - fits.get(a.id).matches.length || fits.get(a.id).unknowns - fits.get(b.id).unknowns || orderName(a,b) : orderName(a,b));
    const total = rows.length, page = Math.min(options.page, Math.max(1, Math.ceil(total / options.pageSize)));
    return { ids: options.ids.length ? options.ids.filter(id => rows.some(row => row.id === id)) : rows.slice((page - 1) * options.pageSize, page * options.pageSize).map(row => row.id), total, page, pageSize: options.pageSize, facets, rankingTable: table, catalogTotal: catalog.length, bandCounts };
}
