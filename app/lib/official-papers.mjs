const HOSTS = ['cambridgeinternational.org','collegeboard.org','ielts.org','britishcouncil.org','ielts.idp.com'];
export function officialResourceURL(value) {
    try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password && HOSTS.some(host => url.hostname === host || url.hostname.endsWith('.' + host)) ? url.href : null; }
    catch { return null; }
}
export function nativeSubjectKey(id) { return typeof id === 'string' && id.startsWith('focused-international-v1-subject-') ? id.slice('focused-international-v1-subject-'.length) : null; }
export function papersForScope(catalog, { examType, subjectId, unitId } = {}) {
    const subject = nativeSubjectKey(subjectId);
    const unitPrefix = subject ? 'focused-international-v1-unit-' + subject + '-' : '';
    const unit = unitPrefix && unitId?.startsWith(unitPrefix) ? unitId.slice(unitPrefix.length) : null;
    return catalog.filter(row => {
        if (!officialResourceURL(row.url)) return false;
        const qualification = row.qualification;
        if (examType === 'A-level' ? qualification !== 'a-level' : examType === 'IELTS' ? qualification !== 'ielts' : examType === 'AP' ? !['ap-calculus-ab','ap-calculus-bc'].includes(qualification) : true) return false;
        const subjects = row.subjectKeys || (row.subjectKey ? [row.subjectKey] : []);
        if (subjectId && (!subject || !subjects.includes(subject))) return false;
        const units = row.unitKeys || (row.unitKey ? [row.unitKey] : []);
        return !unit || !units.length || units.includes(unit);
    });
}
const searchText = value => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
export function discoverOfficialPapers(papers, selection = {}) {
    const unique = values => [...new Set(values.filter(value => typeof value === 'string' && value.trim()))];
    const facets = {
        years: [...new Set(papers.map(row => row.year).filter(Number.isInteger))].sort((left, right) => right - left),
        sessions: unique(papers.map(row => row.session)).sort(),
        paperCodes: unique(papers.map(row => row.paperCode)).sort((left, right) => left.localeCompare(right, 'en', { numeric: true })),
    };
    const filters = {
        kind: ['past', 'sample'].includes(selection.kind) ? selection.kind : 'all',
        query: typeof selection.query === 'string' ? selection.query.slice(0, 120) : '',
        year: facets.years.some(year => String(year) === selection.year) ? selection.year : '',
        session: facets.sessions.includes(selection.session) ? selection.session : '',
        paperCode: facets.paperCodes.includes(selection.paperCode) ? selection.paperCode : '',
    };
    const terms = searchText(filters.query).split(' ').filter(Boolean);
    const rows = papers.filter(row =>
        (filters.kind === 'all' || (filters.kind === 'past' ? row.kind === 'official-past-paper' : row.kind !== 'official-past-paper')) &&
        (!filters.year || String(row.year) === filters.year) &&
        (!filters.session || row.session === filters.session) &&
        (!filters.paperCode || row.paperCode === filters.paperCode) &&
        terms.every(term => searchText([row.title, row.paperCode, row.session, row.publisher].filter(Boolean).join(' ')).includes(term))
    );
    const grouped = new Map();
    for (const row of rows) {
        const key = JSON.stringify([row.year ?? null, row.session || '', row.kind]);
        if (!grouped.has(key)) grouped.set(key, { key, year: row.year, session: row.session || '', kind: row.kind, rows: [] });
        grouped.get(key).rows.push(row);
    }
    const groups = [...grouped.values()].sort((left, right) => (right.year || 0) - (left.year || 0) || left.session.localeCompare(right.session, 'en') || left.kind.localeCompare(right.kind, 'en'));
    return { rows, facets, filters, groups };
}
export function practiceProvenance(id) {
    return typeof id === 'string' && (id.startsWith('focused-international-v1-question-') || id.startsWith('focused-depth-v1-') || id.startsWith('focused-mastery-v1-question-')) ? 'original' : 'practice';
}
