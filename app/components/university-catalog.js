'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { assessUniversityFit, latestUniversityFacts, officialLink } from '../lib/university-workspace.mjs';
import MajorDiscovery from './university-major-discovery';
import UniversitySourceDetails from './UniversitySourceDetails';
import styles from '../university/university.module.css';
const names = { ranking: 'Global ranking', acceptance_rate: 'Admission rate', applications: 'Applications', offers: 'Offers', enrolled: 'Enrolled', tuition: 'Tuition', total_cost: 'Total cost', international_share: 'International students', student_faculty_ratio: 'Student / faculty', country: 'Country' };
const safeUrl = value => { try { return officialLink(value); } catch { return ''; } };
const tableKey = row => JSON.stringify([row.provider, row.period]);
const catalogText = value => typeof value === 'string' || typeof value === 'number' ? String(value) : '';
export default function UniversityCatalog({ applicant, signedIn = true }) {
    const [query, setQuery] = useState(''), [country, setCountry] = useState('all'), [topic, setTopic] = useState('all');
    const [result, setResult] = useState(null), [entities, setEntities] = useState({}), [loadError, setLoadError] = useState(''), [loading, setLoading] = useState(true);
    const [compare, setCompare] = useState([]), [selected, setSelected] = useState(null), [sort, setSort] = useState('ranking'), [rankingTable, setRankingTable] = useState('');
    const [page, setPage] = useState(1), [debouncedQuery, setDebouncedQuery] = useState(''), [refresh, setRefresh] = useState(0);
    const [rankedOnly, setRankedOnly] = useState(false);
    const dialog = useRef(null), grid = useRef(null);
    useEffect(() => { const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250); return () => clearTimeout(timer); }, [query]);
    const preferences = applicant.draft.preferences;
    const countryPreference = sort === 'fit' ? preferences.countries : '', subjectPreference = sort === 'fit' ? preferences.subject : '';
    const [sortPreferences, setSortPreferences] = useState({ countries: '', subject: '' });
    useEffect(() => { const timer = setTimeout(() => setSortPreferences({ countries: countryPreference || '', subject: subjectPreference || '' }), 250); return () => clearTimeout(timer); }, [countryPreference, subjectPreference]);
    useEffect(() => {
        const controller = new AbortController(); let active = true;
        setLoading(true); setLoadError('');
        const search = new URLSearchParams({ query: debouncedQuery, country: country === 'all' ? '' : country, topic: topic === 'all' ? '' : topic, sort, rankingTable, rankedOnly: rankedOnly ? '1' : '0', page: String(page), pageSize: '12', preferredCountries: sortPreferences.countries, preferredSubject: sortPreferences.subject });
        (async () => {
            try {
                const response = await fetch('/api/universities?' + search, { signal: controller.signal, cache: 'no-store' });
                const data = await response.json();
                if (!response.ok || !data.success) throw Error(data.error || 'The university catalog could not be loaded.');
                if (!active) return;
                setResult(data);
                setEntities(previous => ({ ...previous, ...Object.fromEntries(data.universities.map(university => [university.id, { university, facts: data.facts.filter(fact => fact.university_id === university.id) }])) }));
            } catch (error) { if (active && error.name !== 'AbortError') setLoadError(error.message || 'The university catalog could not be loaded.'); }
            finally { if (active) setLoading(false); }
        })();
        return () => { active = false; controller.abort(); };
    }, [debouncedQuery, country, topic, sort, rankingTable, rankedOnly, page, sortPreferences.countries, sortPreferences.subject, refresh]);
    const universities = useMemo(() => result?.universities || [], [result]);
    const facts = useMemo(() => Object.values(entities).flatMap(entry => entry.facts), [entities]);
    const getUniversity = id => entities[id]?.university;
    const changeFilter = setter => event => { setter(event.target.value); setPage(1); };
    const movePage = next => { setPage(next); grid.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); grid.current?.focus({ preventScroll: true }); };
    useEffect(() => {
        if (!selected) return;
        const previous = document.activeElement;
        const root = dialog.current;
        root?.querySelector('button')?.focus();
        const keys = event => {
            if (event.key === 'Escape') { setSelected(null); return; }
            if (event.key !== 'Tab' || !root) return;
            const controls = [...root.querySelectorAll('button,a[href],input,select,textarea')].filter(node => !node.disabled);
            const first = controls[0], last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        };
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown',keys);
        return () => { document.removeEventListener('keydown',keys); document.body.style.overflow = overflow; previous?.focus?.(); };
    },[selected]);
    const publishedFacts = facts;
    const rankingTables = (result?.facets.rankingTables || []).map(row => ({ ...row, label: `${row.provider} · ${row.period} · ${row.count} profiles` }));
    const selectedTable = result?.rankingTable || rankingTable;
    const countries = result?.facets.countries || [], topics = result?.facets.topics || [];
    const list = universities.map(university => ({ university, facts: latestUniversityFacts(publishedFacts, university.id), ranking: publishedFacts.find(row => row.university_id === university.id && row.metric === 'ranking' && tableKey(row) === selectedTable), fit: assessUniversityFit(university, preferences, latestUniversityFacts(publishedFacts, university.id)) }));
    const shortlistIds = new Set(applicant.draft.shortlist.map(row => row.universityId));
    const add = university => {
        if (shortlistIds.has(university.id)) return;
        applicant.change('shortlist', previous => [...previous, { id: crypto.randomUUID(), universityId: university.id, name: university.name, programme: '', status: 'researching', deadline: '', sourceUrl: safeUrl(latestUniversityFacts(publishedFacts, university.id).find(row => row.metric === 'admissions_url')?.source_url), notes: '' }]);
    };
    const toggle = id => setCompare(previous => previous.includes(id) ? previous.filter(value => value !== id) : previous.length < 3 ? [...previous, id] : previous);
    const renderFact = fact => <div className={styles.fact} key={fact.id}><span>{names[fact.metric] || fact.metric.replaceAll('_', ' ')}</span><strong>{fact.value_text}</strong><small>{fact.provider} · {fact.period}</small>{safeUrl(fact.source_url) && <a href={safeUrl(fact.source_url)} target="_blank" rel="noopener noreferrer">View source ↗</a>}</div>;
    return <section>
        <div className={styles.sectionHeading}><div><h2>Find a university that fits you</h2><p>Search by university, location or subject. Compare up to three and open the sources behind their details.</p></div><button className="btn btn-secondary" disabled={loading} onClick={() => setRefresh(value => value + 1)}>Refresh catalog</button></div>
        <div className={styles.filterBar}><label>Search<input className="form-input" maxLength={100} value={query} onChange={changeFilter(setQuery)} placeholder="University, place or subject" /></label><label>Country<select className="form-input" value={country} onChange={changeFilter(setCountry)}><option value="all">All countries</option>{countries.map(value => <option key={value}>{value}</option>)}</select></label><label>Catalog topic<select className="form-input" value={topic} onChange={changeFilter(setTopic)}><option value="all">All topics</option>{topics.map(value => <option key={value}>{value}</option>)}</select></label></div>
        <details className={styles.catalogNote}>
            <summary>Ranking and matching options</summary>
        <div className={styles.catalogSorting}><label className={styles.field}>Sort by<select className="form-input" value={sort} onChange={changeFilter(setSort)}><option value="ranking">Published ranking</option>{signedIn && <option value="fit">My preference matches</option>}<option value="name">University name</option></select></label><label className={styles.field}>Ranking provider and edition<select className="form-input" value={selectedTable || ''} disabled={!rankingTables.length} onChange={changeFilter(setRankingTable)}>{rankingTables.length ? rankingTables.map(row => <option key={row.key} value={row.key}>{row.label}</option>) : <option value="">No sourced ranking table</option>}</select></label></div>
        <label className={styles.checkLabel}><input type="checkbox" checked={rankedOnly} onChange={event => { setRankedOnly(event.target.checked); setPage(1); }}/>Only universities with a sourced rank in the selected table</label>
        {signedIn && <div className={styles.discoveryTools}>
        <MajorDiscovery disabled={applicant.loading || applicant.busy || !applicant.workspace} onChoose={subject => { applicant.change('preferences', previous => ({ ...previous, subject })); setTopic('all'); setSort('fit'); setPage(1); }}/>
        <details className={styles.matchPreferences}><summary>Your matching preferences{applicant.draft.preferences.subject ? ` · ${applicant.draft.preferences.subject}` : ''}</summary><fieldset className={styles.formSection} disabled={applicant.loading || applicant.busy || !applicant.workspace}><div className={styles.formGrid}><label className={styles.field}>Countries, separated by commas<input className="form-input" maxLength={500} placeholder="United States, United Kingdom, Canada" value={applicant.draft.preferences.countries} onChange={event => applicant.change('preferences', previous => ({ ...previous, countries: event.target.value }))}/></label><label className={styles.field}>Subject or degree area<input className="form-input" maxLength={200} placeholder="Computer science" value={applicant.draft.preferences.subject} onChange={event => applicant.change('preferences', previous => ({ ...previous, subject: event.target.value }))}/></label></div><p>Country matching uses exact destinations and common aliases. Subject matching uses catalog tags and known synonyms. Missing costs, requirements or aid remain open questions. We do not estimate admission chances.</p>{applicant.dirty.includes('preferences') && <button className="btn btn-primary btn-sm" onClick={() => applicant.save('preferences')}>Save matching preferences</button>}</fieldset></details>
        </div>}
        </details>
        {!signedIn && <p className={styles.catalogSummary}>Search and compare as a guest. <a href="/register?next=%2Funiversity">Create an account</a> to keep a shortlist and plan applications.</p>}
        <p ref={grid} tabIndex={-1} className={styles.catalogSummary} role="status">{loading ? 'Updating results…' : result ? `${result.total.toLocaleString()} results · ${result.catalogTotal.toLocaleString()} universities in the directory · Page ${result.page} of ${Math.max(1, Math.ceil(result.total / result.pageSize))}` : 'University directory'}</p>
        <details className={styles.catalogNote}><summary>About the data and rankings</summary><p>The directory combines international profiles with a larger U.S. College Scorecard collection released on 15 October 2026. Each statistic shows its measurement period. U.S. fees are historical domestic fees, and subject tags describe award fields. Confirm international fees, current programmes and entry requirements on official university websites.</p><p>Rankings compare a single provider and edition. A missing rank means it is not recorded here. Neither an institutional rank nor an admission rate predicts your outcome.</p><p><a href="https://www.topuniversities.com/world-university-rankings/methodology" target="_blank" rel="noopener noreferrer">QS methodology ↗</a> · <a href="https://www.timeshighereducation.com/world-university-rankings/methodology" target="_blank" rel="noopener noreferrer">THE methodology ↗</a> · <a href="https://collegescorecard.ed.gov/data/" target="_blank" rel="noopener noreferrer">College Scorecard data ↗</a></p></details>
        {loadError && <div role="alert" className={styles.alert}>{loadError} <button className="btn btn-secondary btn-sm" onClick={() => setRefresh(value => value + 1)}>Retry catalog</button></div>}
        {compare.length > 0 && <section className={styles.comparison} id="university-comparison" aria-labelledby="university-comparison-title"><div className={styles.sectionHeading}><h3 id="university-comparison-title">Compare your choices ({compare.length}/3)</h3><button className="btn btn-ghost btn-sm" onClick={() => setCompare([])}>Clear comparison</button></div><div className={styles.comparisonGrid}>{compare.map(id => { const university = getUniversity(id); if (!university) return null; const rows = latestUniversityFacts(publishedFacts,id), ranking = publishedFacts.find(row => row.university_id === id && row.metric === 'ranking' && tableKey(row) === selectedTable); return <article key={id}><h4>{university.name}</h4><p>{university.location}</p>{ranking && renderFact(ranking)}{rows.filter(row => ['acceptance_rate','tuition','total_cost'].includes(row.metric)).map(renderFact)}{!rows.some(row => row.metric === 'total_cost') && <p>Full annual cost is not recorded. Confirm tuition and living costs before comparing budgets.</p>}{Array.isArray(university.provenance?.figures) && university.provenance.figures.filter(figure => ['TUITIONFEE_OUT','STUFACR'].includes(figure.metric)).map(figure => <p key={figure.metric}><strong>{figure.label}:</strong> {Number(figure.value).toLocaleString('en-US')} {figure.unit} · {figure.period}</p>)}<p>{catalogText(university.requirements) || 'Check programme-specific entry requirements.'}</p><button className="btn btn-ghost btn-sm" onClick={() => setSelected(id)}>Details</button><button className="btn btn-ghost btn-sm" onClick={() => toggle(id)}>Remove</button></article>; })}</div></section>}
        {loading ? <p role="status" className={styles.empty}>Loading universities and their sources…</p> : loadError ? null : list.length ? <div className={styles.catalogGrid}>{list.map(({ university, facts: rows, ranking, fit }) => <article key={university.id} className={styles.uniCard}>
            <div className={styles.uniCardTop}><span className={styles.uniMonogram}>{String(university.name || 'U').split(' ').map(word => word[0]).join('').slice(0, 3).toUpperCase()}</span><span className={styles.fitBadge}>{fit.label}</span></div><h3>{university.name}</h3><p className={styles.location}>{university.location || 'Location not recorded'}</p>
            {!university.provenance?.unitid && catalogText(university.description) && <p className={styles.uniDescription}>{catalogText(university.description)}</p>}
            <div className={styles.uniTopics}>{(Array.isArray(university.tags) ? university.tags : []).slice(0, 5).map(tag => <span key={tag}>{tag}</span>)}</div>
            <div className={styles.cardFacts}>{ranking ? renderFact(ranking) : <div className={styles.fact}><span>Selected ranking edition</span><strong>Not recorded in this edition</strong></div>}{rows.filter(row => row.metric === 'acceptance_rate').map(renderFact)}{!rows.some(row => row.metric === 'acceptance_rate') && <div className={styles.fact}><span>Admission rate</span><strong>Not recorded</strong><small>No rate is inferred</small></div>}</div>
            <div className={styles.fitReasons}>{fit.matches.map(value => <p key={value}>✓ {value}</p>)}{fit.questions.slice(0, 2).map(value => <p key={value}>↗ {value}</p>)}</div>
            <div className={styles.cardActions}>{signedIn && <button className="btn btn-primary btn-sm" disabled={applicant.loading || applicant.busy || !applicant.workspace || shortlistIds.has(university.id)} onClick={() => add(university)}>{shortlistIds.has(university.id) ? 'In your shortlist' : 'Add to shortlist'}</button>}<button className="btn btn-secondary btn-sm" onClick={() => setSelected(university.id)}>Details</button><button className="btn btn-ghost btn-sm" aria-pressed={compare.includes(university.id)} disabled={!compare.includes(university.id) && compare.length >= 3} onClick={() => toggle(university.id)}>{compare.includes(university.id) ? 'Compared' : 'Compare'}</button>{compare.includes(university.id) && <a className="btn btn-ghost btn-sm" href="#university-comparison">View comparison</a>}</div>
        </article>)}</div> : <div className={styles.empty}><h3>{universities.length ? 'No universities match these filters' : 'No universities published yet'}</h3><p>Try a broader search or return when an administrator publishes the catalog.</p></div>}
        {result && result.total > result.pageSize && <nav className={styles.catalogPagination} aria-label="University results pages"><button className="btn btn-secondary" disabled={loading || result.page <= 1} onClick={() => movePage(result.page - 1)}>Previous page</button><span>Page {result.page} of {Math.ceil(result.total / result.pageSize)}</span><button className="btn btn-secondary" disabled={loading || result.page * result.pageSize >= result.total} onClick={() => movePage(result.page + 1)}>Next page</button></nav>}
        {applicant.dirty.includes('shortlist') && <div className={styles.saveBar}><span>Your shortlist has unsaved changes.</span><button className="btn btn-primary" disabled={applicant.busy} onClick={() => applicant.save('shortlist')}>Save shortlist</button></div>}
        {selected && <div className={styles.modalBackdrop} onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}><section ref={dialog} className={styles.detailDialog} role="dialog" aria-modal="true" aria-label="University details">
            <div className={styles.sectionHeading}><h2>{getUniversity(selected)?.name}</h2><button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>Close details</button></div>
            {[['About this university','description'],['Application planning · catalog notes','requirements'],['Tuition and fees · catalog notes','tuition'],['Funding · catalog notes','scholarship']].map(([heading,key]) => { const value = catalogText(getUniversity(selected)?.[key]); return value && <section className={styles.universityDetailSection} key={key}><h3>{heading}</h3><p>{value}</p></section>; })}
            {getUniversity(selected)?.provenance?.provider && <section className={styles.universityDetailSection}><h3>Official institutional data</h3><p>{getUniversity(selected).provenance.provider} · release {getUniversity(selected).provenance.releaseDate}{getUniversity(selected).provenance.unitid ? ` · UNITID ${getUniversity(selected).provenance.unitid}` : ''}</p>{safeUrl(getUniversity(selected).provenance.website) && <a className={styles.officialButton} href={safeUrl(getUniversity(selected).provenance.website)} target="_blank" rel="noopener noreferrer">University website ↗</a>}<p>{getUniversity(selected).provenance.subjectNotes || getUniversity(selected).provenance.scope}</p><div className={styles.detailFacts}>{(Array.isArray(getUniversity(selected).provenance.figures) ? getUniversity(selected).provenance.figures : []).map(figure => <article key={figure.metric}><div className={styles.fact}><span>{figure.label}</span><strong>{typeof figure.value === 'number' ? figure.value.toLocaleString('en-US') : catalogText(figure.value)} {figure.unit}</strong><small>{figure.period}</small></div><p>{figure.notes}</p></article>)}</div>{safeUrl(getUniversity(selected).provenance.archiveUrl || getUniversity(selected).provenance.sourceUrl) && <a className={styles.officialButton} href={safeUrl(getUniversity(selected).provenance.archiveUrl || getUniversity(selected).provenance.sourceUrl)} target="_blank" rel="noopener noreferrer">Official data source ↗<small>Different fields cover different years; unavailable or suppressed values are omitted.</small></a>}</section>}
            <section className={styles.universityDetailSection}><h3>Your preference checks</h3>{assessUniversityFit(getUniversity(selected) || {}, applicant.draft.preferences, latestUniversityFacts(publishedFacts, selected)).criteria.map(row => <p key={row.key}><strong>{row.status === 'match' ? 'Matches' : row.status === 'mismatch' ? 'Needs attention' : 'Not confirmed'}:</strong> {row.reason}</p>)}<p>Academic eligibility, qualification equivalencies and personal admission likelihood have not been assessed.</p></section>
            <UniversitySourceDetails facts={publishedFacts} universityId={selected}/></section></div>}
    </section>;
}
