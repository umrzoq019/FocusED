import { PREP_EXAM_TYPES, prepHref } from '../lib/prep-navigation.mjs';

export const DISCOVERY_DEFAULTS = Object.freeze({ query: '', availability: 'all', sort: 'recommended' });
const SORTS = ['recommended', 'name', 'topics'];
const AVAILABILITY = ['all', 'topics', 'resources', 'papers'];
const ROUTE_ORDER = ['a-level', 'ielts', 'ap', 'sat', 'igcse', 'ib', 'duolingo', 'dtm', 'presidential'];

export function searchText(value) {
    return String(value || '').normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export function matchesSearch(value, query) {
    const text = searchText(value);
    return searchText(query).split(/\s+/).filter(Boolean).every(word => text.includes(word));
}

export function readDiscovery(search = '') {
    const params = new URLSearchParams(search);
    return {
        query: (params.get('q') || '').slice(0, 160),
        availability: AVAILABILITY.includes(params.get('available')) ? params.get('available') : 'all',
        sort: SORTS.includes(params.get('sort')) ? params.get('sort') : 'recommended',
    };
}

/** Keep unrelated tracking parameters while editing only discovery state. */
export function discoverySearch(search, value) {
    const params = new URLSearchParams(search);
    for (const key of ['q', 'available', 'sort']) params.delete(key);
    if (value.query?.trim()) params.set('q', value.query.slice(0, 160));
    if (AVAILABILITY.includes(value.availability) && value.availability !== 'all') params.set('available', value.availability);
    if (SORTS.includes(value.sort) && value.sort !== 'recommended') params.set('sort', value.sort);
    return params.toString();
}

/** Join metadata once. Full lessons and question bodies are never needed to search. */
export function buildDiscoveryIndex({ subjects = [], units = [], materials = [], labels = {}, englishLabels = {}, paperCounts = {}, topicPaperCount = () => 0 } = {}) {
    const routes = ROUTE_ORDER.map(slug => [slug, PREP_EXAM_TYPES[slug]]).map(([slug, type]) => ({
        slug, type, name: labels[type] || type, subjects: [], units: [], resourceCount: 0,
        paperCount: paperCounts[type] || 0, search: [type, labels[type], englishLabels[type]].filter(Boolean).join(' '),
    }));
    const byType = new Map(routes.map(route => [route.type, route]));
    const bySubject = new Map();
    const byUnit = new Map();
    for (const subject of subjects) {
        const route = byType.get(subject.examType);
        if (!route) continue;
        route.subjects.push(subject);
        route.search += ' ' + (subject.name || '');
        bySubject.set(subject.id, { subject, route });
    }
    for (const unit of units) {
        const parent = bySubject.get(unit.subjectId);
        if (!parent) continue;
        const { subject, route } = parent;
        const row = { ...unit, subjectName: subject.name, type: route.type, slug: route.slug, resourceCount: 0, paperCount: topicPaperCount(route.type, subject.id, unit.id),
            href: prepHref(route.slug, subject.id, unit.id), search: [route.type, route.name, englishLabels[route.type], subject.name, unit.name].join(' ') };
        route.units.push(row);
        route.search += ' ' + (unit.name || '');
        byUnit.set(unit.id, { row, route });
    }
    for (const material of materials) {
        const parent = byUnit.get(material.unitId);
        if (!parent) continue;
        parent.row.resourceCount++;
        parent.route.resourceCount++;
        parent.row.search += ' ' + (material.title || '');
        parent.route.search += ' ' + (material.title || '');
    }
    return routes;
}

export function discover(index, state = DISCOVERY_DEFAULTS, locale = 'en') {
    const eligible = index.filter(route => state.availability === 'topics' ? route.units.length > 0 : state.availability === 'resources' ? route.resourceCount > 0 : state.availability === 'papers' ? route.paperCount > 0 : true);
    const routes = eligible.filter(route => matchesSearch(route.search, state.query));
    if (state.sort === 'name') routes.sort((a, b) => a.name.localeCompare(b.name, locale, { numeric: true }));
    if (state.sort === 'topics') routes.sort((a, b) => b.units.length - a.units.length || a.name.localeCompare(b.name, locale, { numeric: true }));
    const topics = state.query.trim() ? eligible.flatMap(route => route.units).filter(unit => (state.availability !== 'resources' || unit.resourceCount > 0) && (state.availability !== 'papers' || unit.paperCount > 0) && matchesSearch(unit.search, state.query)) : [];
    const words = searchText(state.query).split(/\s+/).filter(Boolean);
    const topicMatches = row => words.filter(word => searchText(row.name).includes(word)).length;
    topics.sort((a, b) => state.sort === 'name'
        ? a.name.localeCompare(b.name, locale, { numeric: true }) || a.subjectName.localeCompare(b.subjectName, locale, { numeric: true })
        : Number(b.resourceCount > 0) - Number(a.resourceCount > 0) || topicMatches(b) - topicMatches(a) || a.subjectName.localeCompare(b.subjectName, locale, { numeric: true }) || Number(a.ord || 0) - Number(b.ord || 0) || a.name.localeCompare(b.name, locale, { numeric: true }));
    return { routes, topics };
}

export function sortedTopics(units, query = '', sort = 'recommended', locale = 'en') {
    return units.filter(unit => matchesSearch(unit.name, query)).sort((a, b) =>
        (sort === 'name' ? 0 : Number(a.ord || 0) - Number(b.ord || 0)) || String(a.name).localeCompare(String(b.name), locale, { numeric: true }));
}
