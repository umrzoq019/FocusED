'use client';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { normalizeUniversityJourney } from '../lib/university-journey.mjs';
import { ProductIcon } from './AppIcons';

const detail = value => value == null || (typeof value === 'string' && !value.trim()) ? 'Not provided' : value;
const universityTags = university => Array.isArray(university.tags) ? university.tags : [];

export default function UniversityExplorer({ universities: uniData, journeyDraftPending = false }) {
    const { user } = useAuth();
    const { uniJourneys, saveUniJourney, loading, dataErrors = [], refreshAll } = useData();
    const universities = Array.isArray(uniData) ? uniData : [];
    const catalogError = dataErrors.find(error => error.table === 'universities');
    const journeyError = dataErrors.find(error => error.table === 'uni_journeys');
    const journeyUnavailable = loading || !!journeyError || journeyDraftPending;
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [filterTag, setFilterTag] = useState('All');
    const [compareList, setCompareList] = useState([]);
    const [actionError, setActionError] = useState('');
    const [savingTarget, setSavingTarget] = useState(false);
    const savingRef = useRef(false);
    const mounted = useRef(false);
    const actor = useRef({ id: user?.id });
    if (actor.current.id !== user?.id) actor.current = { id: user?.id };

    useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
    useEffect(() => { savingRef.current = false; setSavingTarget(false); setActionError(''); }, [user?.id]);

    // Debounce search to keep UI responsive
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 150);
        return () => clearTimeout(timer);
    }, [search]);

    const toggleCompare = (uni) => {
        if (compareList.find(u => u.id === uni.id)) {
            setCompareList(compareList.filter(u => u.id !== uni.id));
        } else if (compareList.length < 3) {
            setCompareList([...compareList, uni]);
        } else {
            alert('You can compare up to 3 universities at once.');
        }
    };

    const allTags = useMemo(() => {
        const tags = new Set(['All']);
        universities.forEach(u => universityTags(u).forEach(t => tags.add(t)));
        return Array.from(tags);
    }, [universities]);

    const filteredUnis = useMemo(() => {
        return universities.filter(u => {
            const matchesSearch = String(u.name || '').toLowerCase().includes(debouncedSearch.toLowerCase()) || 
                                String(u.location || '').toLowerCase().includes(debouncedSearch.toLowerCase());
            const matchesTag = filterTag === 'All' || universityTags(u).includes(filterTag);
            return matchesSearch && matchesTag;
        });
    }, [universities, debouncedSearch, filterTag]);

    const handleAddtoJourney = async (uniName, category) => {
        if (savingRef.current) return;
        setActionError('');
        if (!user) { setActionError('Sign in to save a university to your journey.'); return; }
        if (journeyDraftPending) { setActionError('Finish saving your university journey before adding a target.'); return; }
        if (journeyUnavailable) { setActionError('Your university journey is unavailable. Refresh it before adding a target.'); return; }
        const savingActor = user.id;
        const savingIdentity = actor.current;
        const myJourney = normalizeUniversityJourney((Array.isArray(uniJourneys) ? uniJourneys : []).find(j => j?.userId === savingActor));
        
        const fieldMap = { 'Safety': 'safetyUnis', 'Reach': 'reachUnis', 'Hard Reach': 'hardReachUnis' };
        const field = fieldMap[category];
        if (!field) return;
        
        const existingList = myJourney[field] || [];
        const normalizedName = typeof uniName === 'string' ? uniName : uniName.name;
        if (!normalizedName?.trim()) return;
        
        if (existingList.some(u => (typeof u === 'string' ? u : u?.name) === normalizedName)) {
            return alert('Already in your list!');
        }
        
        const updated = { ...myJourney, [field]: [...existingList, { name: normalizedName, status: 'Planned' }] };
        savingRef.current = true; setSavingTarget(true);
        try {
            const result = await saveUniJourney(updated);
            if (!mounted.current || actor.current !== savingIdentity) return;
            if (result?.success !== true) throw new Error(result?.error || 'The university save could not be confirmed. Please retry.');
            alert(`Added ${normalizedName} to your ${category} list!`);
        } catch (error) { if (mounted.current && actor.current === savingIdentity) setActionError(error.message || 'The university could not be saved. Please retry.'); }
        finally { if (mounted.current && actor.current === savingIdentity) { savingRef.current = false; setSavingTarget(false); } }
    };

    if (loading && !universities.length) {
         return (
             <div role="status" aria-label="Loading universities" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 'var(--space-lg)', padding: 'var(--space-xl) 0' }}>
                 {[1, 2, 3, 4, 5, 6].map(i => (
                     <div key={i} className="glass-card-static" style={{ height: '240px', padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                         <div className="skeleton-pulse" style={{ width: '40%', height: '20px', borderRadius: '4px' }} />
                         <div className="skeleton-pulse" style={{ width: '80%', height: '32px', borderRadius: '4px' }} />
                         <div className="skeleton-pulse" style={{ width: '60%', height: '20px', borderRadius: '4px' }} />
                         <div style={{ flex: 1 }} />
                         <div style={{ display: 'flex', gap: '8px' }}>
                             <div className="skeleton-pulse" style={{ flex: 1, height: '36px', borderRadius: '8px' }} />
                             <div className="skeleton-pulse" style={{ flex: 1, height: '36px', borderRadius: '8px' }} />
                         </div>
                     </div>
                 ))}
             </div>
         );
     }

    if (!universities.length) {
        return <div className="glass-card-static" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
            <h3>{catalogError ? 'Universities could not be loaded' : 'No universities published yet'}</h3>
            <p role={catalogError ? 'alert' : 'status'} style={{ color: 'var(--text-secondary)', margin: 'var(--space-md) 0' }}>{catalogError ? catalogError.message : 'University information will appear here when an administrator adds it.'}</p>
            <button className="btn btn-secondary" onClick={() => refreshAll()} disabled={loading}>Retry</button>
        </div>;
    }

     return (
         <div className="animate-fadeInUp">
            {catalogError && <div role="alert" className="glass-card-static" style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>University information could not be refreshed. Showing the last available catalog. {catalogError.message} <button className="btn btn-ghost btn-sm" onClick={() => refreshAll()} disabled={loading}>Retry</button></div>}
            {journeyDraftPending && <p role="status" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>Your journey has unsaved changes or a request in progress. Return to My Journey and finish saving before adding targets.</p>}
            {journeyError ? <div role="alert" className="glass-card-static" style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>Your university journey could not be loaded. You can browse universities, but adding targets is paused until it loads. {journeyError.message} <button className="btn btn-ghost btn-sm" onClick={() => refreshAll()} disabled={loading}>Retry journey</button></div> : loading && <p role="status" style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>Loading your university journey before adding targets…</p>}
            {actionError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-md)' }}>{actionError}</p>}
             <div className="glass-card-static" style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-xl)', display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', alignItems: 'center' }}>
                 <div style={{ flex: 1, minWidth: '200px' }}>
                     <input
                         className="form-input"
                         aria-label="Search universities by name or location"
                         placeholder="Search by name or location..."
                         value={search}
                         onChange={e => setSearch(e.target.value)}
                         style={{ background: 'var(--bg-glass-heavy)' }}
                     />
                 </div>
                <div className="tabs" style={{ background: 'transparent', padding: 0 }}>
                    {allTags.map(tag => (
                        <button key={tag} className={`tab tab-sm ${filterTag === tag ? 'active' : ''}`} onClick={() => setFilterTag(tag)}>{tag}</button>
                    ))}
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: 'var(--space-lg)' }}>
                {filteredUnis.length === 0 ? (
                    <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 'var(--space-xxl)', color: 'var(--text-tertiary)' }}>
                        No universities match your search.
                    </div>
                ) : (
                    filteredUnis.map((uni, i) => (
                        <div key={uni.id} className={`glass-card-static animate-fadeInUp delay-${Math.min(i + 1, 6)}`} style={{ padding: 'var(--space-lg)', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--brand-primary)' }} />
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-md)' }}>
                                <div className="badge badge-violet" style={{ fontSize: '0.7rem', fontWeight: 700 }}>{detail(uni.rank) === 'Not provided' ? 'Rank not provided' : `Rank #${uni.rank}`}</div>
                                <ProductIcon name="university" size={26} />
                            </div>
                            
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '4px', fontWeight: 700 }}>{detail(uni.name)}</h3>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <ProductIcon name="pin" size={15} /> {detail(uni.location)}
                            </p>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: 'var(--space-lg)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
                                    <div style={{ background: 'var(--bg-glass-heavy)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem', display: 'block' }}>Tuition</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.tuition)}</span>
                                    </div>
                                    <div style={{ background: 'var(--bg-glass-heavy)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem', display: 'block' }}>Key Statistics</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.stats)}</span>
                                    </div>
                                    <div style={{ background: 'var(--bg-glass-heavy)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem', display: 'block' }}>Intl Students</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.intlStudents ?? uni.intl_students)}</span>
                                    </div>
                                    <div style={{ background: 'var(--bg-glass-heavy)', padding: '8px', borderRadius: 'var(--radius-sm)' }}>
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.7rem', display: 'block' }}>Faculty Ratio</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.facultyRatio ?? uni.faculty_ratio)}</span>
                                    </div>
                                </div>
                                <div style={{ marginTop: 'var(--space-xs)', padding: 'var(--space-sm)', background: 'var(--bg-glass-heavy)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                                    <strong style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'block', marginBottom: '2px', textTransform: 'uppercase' }}>Admission Requirements</strong>
                                    <p style={{ fontSize: '0.82rem', lineHeight: 1.5, margin: 0, color: 'var(--brand-primary)', fontWeight: 500, whiteSpace: 'pre-wrap' }}>
                                        {detail(uni.requirements)}
                                    </p>
                                    <p style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', margin: '8px 0 0' }}>Check the university's official admissions information for current requirements and deadlines.</p>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: 'var(--space-lg)' }}>
                                {universityTags(uni).map(tag => <span key={tag} className="badge" style={{ fontSize: '0.65rem', background: 'var(--bg-glass-heavy)', border: '1px solid var(--border-light)' }}>{tag}</span>)}
                            </div>

                            <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                <div className="dropdown-container" style={{ flex: 1, position: 'relative' }}>
                                    <select 
                                        className="btn btn-ghost btn-sm w-full" 
                                        aria-label={`Add ${uni.name} to your journey`}
                                        disabled={savingTarget || journeyUnavailable || detail(uni.name) === 'Not provided'}
                                        style={{ appearance: 'none', textAlign: 'center' }}
                                        onChange={(e) => {
                                            if (e.target.value) handleAddtoJourney(uni.name, e.target.value);
                                            e.target.value = '';
                                        }}
                                    >
                                        <option value="">＋ Add to Journey</option>
                                        <option value="Safety">Safety</option>
                                        <option value="Reach">Reach</option>
                                        <option value="Hard Reach">Hard Reach</option>
                                    </select>
                                </div>
                                <button className={`btn btn-sm ${compareList.find(u => u.id === uni.id) ? 'btn-primary' : 'btn-ghost'}`} onClick={() => toggleCompare(uni)}>
                                    {compareList.find(u => u.id === uni.id) ? 'Selected' : 'Compare'}
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Comparison Tray */}
            {compareList.length > 0 && (
                <div className="glass-card-static animate-fadeInUp" style={{ position: 'fixed', bottom: 'var(--space-md)', left: '50%', transform: 'translateX(-50%)', width: '90%', maxWidth: '900px', zIndex: 1000, padding: 'var(--space-md)', border: '1px solid var(--brand-primary-light)', background: 'var(--bg-glass-ultra)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                        <h4 style={{ margin: 0 }}><ProductIcon name="chart" size={18} /> Comparison View ({compareList.length}/3)</h4>
                        <button className="btn btn-ghost btn-sm" onClick={() => setCompareList([])}>Clear All</button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${compareList.length}, 1fr)`, gap: 'var(--space-md)' }}>
                        {compareList.map(uni => (
                            <div key={uni.id} style={{ background: 'var(--bg-glass-heavy)', padding: '12px', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                                <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '8px', color: 'var(--brand-primary)' }}>{detail(uni.name)}</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-tertiary)' }}>Tuition:</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.tuition)}</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <span style={{ color: 'var(--text-tertiary)' }}>Key Statistics:</span>
                                        <span style={{ fontWeight: 600 }}>{detail(uni.stats)}</span>
                                    </div>
                                    <div style={{ marginTop: '8px', padding: '6px', background: 'var(--brand-primary-bg)', borderRadius: '6px', fontSize: '0.65rem' }}>
                                        Institution statistics do not predict an individual admission outcome.
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
