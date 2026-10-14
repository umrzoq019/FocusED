'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { assessUniversityFit, latestUniversityFacts, officialLink } from '../lib/university-workspace.mjs';
import styles from '../university/university.module.css';
const names = { ranking: 'Global ranking', acceptance_rate: 'Offer rate', applications: 'Applications', offers: 'Offers', enrolled: 'Enrolled', tuition: 'Tuition', total_cost: 'Total cost', international_share: 'International students', student_faculty_ratio: 'Student / faculty', country: 'Country' };
const safeUrl = value => { try { return officialLink(value); } catch { return ''; } };
export default function UniversityCatalog({ universities = [], applicant, dataLoading, catalogError, refreshCatalog }) {
    const [query, setQuery] = useState(''), [country, setCountry] = useState('all'), [topic, setTopic] = useState('all'), [facts, setFacts] = useState([]), [factsError, setFactsError] = useState(''), [factsLoading, setFactsLoading] = useState(true), [compare, setCompare] = useState([]), [selected, setSelected] = useState(null);
    const dialog = useRef(null);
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
    const loadFacts = async () => {
        setFactsLoading(true); setFactsError('');
        const { data, error } = await supabase.from('university_facts').select('*').eq('published', true).order('verified_at', { ascending: false }).limit(1000);
        if (error) setFactsError('Source records could not be loaded. Rankings and statistics are hidden until verified records are available.'); else setFacts(data || []);
        setFactsLoading(false);
    };
    useEffect(() => { let active = true; (async () => { const { data, error } = await supabase.from('university_facts').select('*').eq('published', true).order('verified_at', { ascending: false }).limit(1000); if (!active) return; if (error) setFactsError('Source records could not be loaded. Rankings and statistics are hidden until verified records are available.'); else setFacts(data || []); setFactsLoading(false); })(); return () => { active = false; }; }, []);
    const publishedFacts = factsError ? [] : facts;
    const countries = [...new Set(publishedFacts.filter(row => row.metric === 'country').map(row => row.value_text))].sort();
    const topics = [...new Set(universities.flatMap(row => Array.isArray(row.tags) ? row.tags : []))].sort();
    const list = useMemo(() => universities.map(university => ({ university, facts: latestUniversityFacts(publishedFacts, university.id), fit: assessUniversityFit(university, applicant.draft.preferences, latestUniversityFacts(publishedFacts, university.id)) })).filter(item => {
        const text = `${item.university.name} ${item.university.location} ${(item.university.tags || []).join(' ')}`.toLowerCase();
        return text.includes(query.toLowerCase().trim()) && (country === 'all' || item.facts.some(row => row.metric === 'country' && row.value_text === country)) && (topic === 'all' || (item.university.tags || []).includes(topic));
    }).sort((a, b) => b.fit.matches.length - a.fit.matches.length || String(a.university.name).localeCompare(String(b.university.name))), [universities, publishedFacts, applicant.draft.preferences, query, country, topic]);
    const shortlistIds = new Set(applicant.draft.shortlist.map(row => row.universityId));
    const add = university => {
        if (shortlistIds.has(university.id)) return;
        applicant.change('shortlist', previous => [...previous, { id: crypto.randomUUID(), universityId: university.id, name: university.name, programme: '', status: 'researching', deadline: '', sourceUrl: safeUrl(latestUniversityFacts(publishedFacts, university.id).find(row => row.metric === 'admissions_url')?.source_url), notes: '' }]);
    };
    const toggle = id => setCompare(previous => previous.includes(id) ? previous.filter(value => value !== id) : previous.length < 3 ? [...previous, id] : previous);
    const renderFact = fact => <div className={styles.fact} key={fact.id}><span>{names[fact.metric] || fact.metric.replaceAll('_', ' ')}</span><strong>{fact.value_text}</strong><small>{fact.provider} · {fact.period}</small>{safeUrl(fact.source_url) && <a href={safeUrl(fact.source_url)} target="_blank" rel="noopener noreferrer">View source ↗</a>}</div>;
    return <section>
        <div className={styles.sectionHeading}><div><h2>Find a university that fits you</h2><p>Compare courses, context and verified information. Save choices to your own application workspace.</p></div><button className="btn btn-secondary" disabled={factsLoading || dataLoading} onClick={() => { loadFacts(); refreshCatalog(); }}>Refresh catalog</button></div>
        <div className={styles.filterBar}><label>Search<input className="form-input" value={query} onChange={event => setQuery(event.target.value)} placeholder="University, place or subject" /></label><label>Country<select className="form-input" value={country} onChange={event => setCountry(event.target.value)}><option value="all">All countries</option>{countries.map(value => <option key={value}>{value}</option>)}</select></label><label>Catalog topic<select className="form-input" value={topic} onChange={event => setTopic(event.target.value)}><option value="all">All topics</option>{topics.map(value => <option key={value}>{value}</option>)}</select></label></div>
        <div className={styles.catalogNote}><span className={styles.smallDot} /> Rankings and rates show their provider, edition and source. Updates appear when administrators publish verified records. Preference matches explain relevance; they do not estimate admission probability.</div>
        {factsError && <div role="alert" className={styles.alert}>{factsError} <button className="btn btn-ghost btn-sm" onClick={loadFacts}>Retry sources</button></div>}
        {catalogError && <div role="alert" className={styles.alert}>The university catalog could not be refreshed. {catalogError.message}</div>}
        {factsLoading || dataLoading && !universities.length ? <p role="status" className={styles.empty}>Loading universities and their sources…</p> : list.length ? <div className={styles.catalogGrid}>{list.map(({ university, facts: rows, fit }) => <article key={university.id} className={styles.uniCard}>
            <div className={styles.uniCardTop}><span className={styles.uniMonogram}>{String(university.name || 'U').split(' ').map(word => word[0]).join('').slice(0, 3).toUpperCase()}</span><span className={styles.fitBadge}>{fit.label}</span></div><h3>{university.name}</h3><p className={styles.location}>{university.location || 'Location not recorded'}</p>
            <div className={styles.uniTopics}>{(Array.isArray(university.tags) ? university.tags : []).map(tag => <span key={tag}>{tag}</span>)}</div>
            <div className={styles.cardFacts}>{rows.filter(row => ['ranking', 'acceptance_rate'].includes(row.metric)).map(renderFact)}{!rows.some(row => row.metric === 'ranking') && <div className={styles.fact}><span>Global ranking</span><strong>Awaiting verified data</strong></div>}{!rows.some(row => row.metric === 'acceptance_rate') && <div className={styles.fact}><span>Offer rate</span><strong>Not published here</strong></div>}</div>
            <div className={styles.fitReasons}>{fit.matches.map(value => <p key={value}>✓ {value}</p>)}{fit.questions.slice(0, 2).map(value => <p key={value}>↗ {value}</p>)}</div>
            <div className={styles.cardActions}><button className="btn btn-primary btn-sm" disabled={applicant.loading || applicant.busy || !applicant.workspace || shortlistIds.has(university.id)} onClick={() => add(university)}>{shortlistIds.has(university.id) ? 'In your shortlist' : 'Add to shortlist'}</button><button className="btn btn-secondary btn-sm" onClick={() => setSelected(university.id)}>Details</button><button className="btn btn-ghost btn-sm" aria-pressed={compare.includes(university.id)} disabled={!compare.includes(university.id) && compare.length >= 3} onClick={() => toggle(university.id)}>{compare.includes(university.id) ? 'Compared' : 'Compare'}</button></div>
        </article>)}</div> : <div className={styles.empty}><h3>{universities.length ? 'No universities match these filters' : 'No universities published yet'}</h3><p>Try a broader search or return when an administrator publishes the catalog.</p></div>}
        {applicant.dirty.includes('shortlist') && <div className={styles.saveBar}><span>Your shortlist has unsaved changes.</span><button className="btn btn-primary" disabled={applicant.busy} onClick={() => applicant.save('shortlist')}>Save shortlist</button></div>}
        {compare.length > 0 && <section className={styles.comparison}><div className={styles.sectionHeading}><h3>Compare your choices ({compare.length}/3)</h3><button className="btn btn-ghost btn-sm" onClick={() => setCompare([])}>Clear comparison</button></div><div className={styles.comparisonGrid}>{compare.map(id => { const university = universities.find(row => row.id === id); if (!university) return null; const rows = latestUniversityFacts(publishedFacts,id); return <article key={id}><h4>{university.name}</h4><p>{university.location}</p>{rows.filter(row => ['ranking','acceptance_rate','tuition','total_cost'].includes(row.metric)).map(renderFact)}{!rows.some(row => row.metric === 'tuition' || row.metric === 'total_cost') && <p>Current cost: verify on the official programme page.</p>}<button className="btn btn-ghost btn-sm" onClick={() => toggle(id)}>Remove</button></article>; })}</div></section>}
        {selected && <div className={styles.modalBackdrop} onClick={event => { if (event.target === event.currentTarget) setSelected(null); }}><section ref={dialog} className={styles.detailDialog} role="dialog" aria-modal="true" aria-label="University details"><div className={styles.sectionHeading}><h2>{universities.find(row => row.id === selected)?.name}</h2><button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>Close details</button></div><p className={styles.explainer}>Facts are dated snapshots of the named provider. Confirm the exact programme and entry year before applying.</p><div className={styles.detailFacts}>{latestUniversityFacts(publishedFacts, selected).filter(row => !['admissions_url','financial_aid_url','country'].includes(row.metric)).map(fact => <article key={fact.id}>{renderFact(fact)}{fact.notes && <p>{fact.notes}</p>}<small>Verified {new Date(fact.verified_at).toLocaleDateString()}</small></article>)}</div>{latestUniversityFacts(publishedFacts, selected).filter(row => ['admissions_url','financial_aid_url'].includes(row.metric)).map(fact => safeUrl(fact.source_url) && <a className={styles.officialButton} key={fact.id} href={safeUrl(fact.source_url)} target="_blank" rel="noopener noreferrer">{fact.value_text} ↗<small>{fact.provider} · {fact.period}</small></a>)}<p className={styles.explainer}>Check subject prerequisites, accepted qualifications, testing policy, tuition, aid eligibility, fees, time zones and deadlines for your own application route.</p></section></div>}
    </section>;
}
