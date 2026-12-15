'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import AICost from './AICost';
import { authFetch } from '../lib/api-client';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { normalizeUniversityJourney, roadmapChecklist, toggleRoadmapTask } from '../lib/university-journey.mjs';
import { ProductIcon } from './AppIcons';

export default function UniversityJourney({ onDraftStateChange } = {}) {
    const { user } = useAuth();
    const { uniJourneys, saveUniJourney, loading, dataErrors, refreshAll } = useData();

    const [journey, setJourney] = useState(() => normalizeUniversityJourney());
    const [isSaving, setIsSaving] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [chatHistory, setChatHistory] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [isChatting, setIsChatting] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [isDirty, setIsDirty] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [saveNotice, setSaveNotice] = useState('');
    const [aiError, setAiError] = useState('');
    const [examData, setExamData] = useState([]);
    const draft = useRef(journey);
    const dirty = useRef(false);
    const saving = useRef(false);
    const aiBusy = useRef(false);
    const mounted = useRef(true);
    const currentUser = useRef(user?.id);
    const accountGeneration = useRef(0);
    if (currentUser.current !== user?.id) { currentUser.current = user?.id; accountGeneration.current += 1; }
    const journeyLoadError = dataErrors?.find(error => error.table === 'uni_journeys');
    const editingDisabled = isSaving || isGenerating || isChatting || loading || Boolean(journeyLoadError);
    const checklist = useMemo(() => roadmapChecklist(journey.aiRecommendations), [journey.aiRecommendations]);

    useEffect(() => {
        onDraftStateChange?.(isDirty || isSaving || isGenerating || isChatting);
    }, [onDraftStateChange, isDirty, isSaving, isGenerating, isChatting]);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    useEffect(() => {
        const warnUnsaved = event => { event.preventDefault(); event.returnValue = ''; };
        if (isDirty) window.addEventListener('beforeunload', warnUnsaved);
        return () => window.removeEventListener('beforeunload', warnUnsaved);
    }, [isDirty]);

    useEffect(() => {
        const empty = normalizeUniversityJourney();
        draft.current = empty;
        dirty.current = false;
        saving.current = false;
        aiBusy.current = false;
        setJourney(empty);
        setIsDirty(false);
        setIsSaving(false);
        setIsGenerating(false);
        setIsChatting(false);
        setSaveError('');
        setSaveNotice('');
        setAiError('');
        setLastSaved(null);
        setChatHistory([]);
        setChatInput('');
    }, [user?.id]);

    useEffect(() => {
        fetch('/api/artifacts/exam_systems_data.json')
            .then(r => r.json())
            .then(data => setExamData(data.exams || []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const myJourney = uniJourneys.find(j => j.userId === user?.id);
        if (!dirty.current && !saving.current && !loading && !journeyLoadError) {
            const loaded = normalizeUniversityJourney(myJourney);
            draft.current = loaded;
            setJourney(loaded);
        }
    }, [uniJourneys, user?.id, loading, journeyLoadError]);

    const completionScore = useMemo(() => {
        let score = 0;
        if (journey.majors.length > 0) score += 20;
        if (journey.extracurriculars.length > 0) score += 20;
        if (journey.certificates.length > 0) score += 20;
        if (journey.safetyUnis.length > 0 || journey.reachUnis.length > 0 || journey.hardReachUnis.length > 0) score += 20;
        if (journey.aiRecommendations) score += 20;
        return score;
    }, [journey]);

    const roadmapMetrics = useMemo(() => ({
        hasTests: (journey.testScores || []).length > 0,
        hasTargets: (journey.safetyUnis.length + journey.reachUnis.length + journey.hardReachUnis.length) > 0,
        hasECs: journey.extracurriculars.length > 0,
    }), [journey]);

    const getPrepTips = (testName) => {
        const exam = examData.find(e => e.id === testName.toLowerCase() || (e.name && e.name.includes(testName)));
        return exam?.prep_tips || ['Practice regularly and focus on weak areas.'];
    };

    const handleSave = async (updatedJourney = draft.current) => {
        if (!user || saving.current || loading || journeyLoadError) return false;
        const actorId = user.id;
        const generation = accountGeneration.current;
        const active = () => mounted.current && currentUser.current === actorId && accountGeneration.current === generation;
        const updated = normalizeUniversityJourney(updatedJourney);
        draft.current = updated;
        dirty.current = true;
        saving.current = true;
        setJourney(updated);
        setIsDirty(true);
        setSaveError('');
        setSaveNotice('');
        setIsSaving(true);
        try {
            const result = await saveUniJourney(updated);
            if (!active()) return false;
            if (!result?.success) throw new Error(result?.error || 'Your university plan could not be saved.');
            const saved = normalizeUniversityJourney(result.journey || updated);
            draft.current = saved;
            dirty.current = false;
            setJourney(saved);
            setIsDirty(false);
            setSaveNotice(result.warning || 'Your university plan is saved.');
            setLastSaved(new Date().toLocaleTimeString(uiLocale()));
            return true;
        } catch (e) {
            if (active()) setSaveError(e.message || 'Your university plan could not be saved.');
            return false;
        } finally {
            if (active()) { saving.current = false; setIsSaving(false); }
        }
    };

    const addItem = (field, value) => {
        if (editingDisabled || aiBusy.current || !value || (typeof value === 'string' && !value.trim())) return false;
        return handleSave({ ...draft.current, [field]: [...draft.current[field], value] });
    };

    const removeItem = (field, index) => {
        if (editingDisabled || aiBusy.current) return false;
        return handleSave({ ...draft.current, [field]: draft.current[field].filter((_, i) => i !== index) });
    };

    const addScore = (test, score, date) => addItem('testScores', { test, score, date });
    const removeScore = idx => removeItem('testScores', idx);

    const handleUpdateStatus = async (field, index, status) => {
        if (editingDisabled || aiBusy.current) return false;
        const updatedList = [...draft.current[field]];
        if (typeof updatedList[index] === 'string') {
            updatedList[index] = { name: updatedList[index], status };
        } else {
            updatedList[index] = { ...updatedList[index], status };
        }
        return handleSave({ ...draft.current, [field]: updatedList });
    };

    const toggleChecklist = lineIndex => {
        if (editingDisabled || aiBusy.current) return false;
        return handleSave({ ...draft.current, aiRecommendations: toggleRoadmapTask(draft.current.aiRecommendations, lineIndex) });
    };

    const generateRecommendations = async () => {
        if (editingDisabled || aiBusy.current) return;
        if (completionScore < 40) {
            setAiError('Add your intended majors and activities before generating a roadmap.');
            return;
        }
        const actorId = user?.id;
        const generation = accountGeneration.current;
        const active = () => mounted.current && currentUser.current === actorId && accountGeneration.current === generation;
        aiBusy.current = true;
        setAiError('');
        setIsGenerating(true);
        try {
            const res = await authFetch('/api/university-recommend', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ journey })
            });
            const data = await res.json();
            if (!active()) return;
            if (res.ok && typeof data.recommendations === 'string' && data.recommendations.trim()) {
                const updated = { ...draft.current, aiRecommendations: data.recommendations };
                await handleSave(updated);
                if (active()) setActiveTab('recommendations');
            } else {
                throw new Error(data.error || 'Could not generate recommendations.');
            }
        } catch (err) {
            if (active()) setAiError(err.message || 'Failed to connect to the AI service.');
        } finally {
            if (active()) { aiBusy.current = false; setIsGenerating(false); }
        }
    };

    const handleFollowUp = async () => {
        if (!chatInput.trim() || editingDisabled || aiBusy.current) return;
        const actorId = user?.id;
        const generation = accountGeneration.current;
        const active = () => mounted.current && currentUser.current === actorId && accountGeneration.current === generation;
        const newUserMsg = { role: 'user', content: chatInput };
        aiBusy.current = true;
        setAiError('');
        setIsChatting(true);
        try {
            const res = await authFetch('/api/university-recommend', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ journey, messages: [...chatHistory, newUserMsg] })
            });
            const data = await res.json();
            if (!active()) return;
            if (!res.ok || typeof data.response !== 'string' || !data.response.trim()) throw new Error(data.error || 'Your follow-up could not be answered.');
            setChatHistory(prev => [...prev, newUserMsg, { role: 'assistant', content: data.response }]);
            setChatInput('');
        } catch (err) {
            if (active()) setAiError(err.message || 'Your follow-up could not be answered.');
        } finally {
            if (active()) { aiBusy.current = false; setIsChatting(false); }
        }
    };

    return (
        <div className="university-journey animate-fadeInUp">
            <div style={{ display: 'flex', gap: 'var(--space-xl)', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                    <div className="glass-card-static" style={{ padding: 'var(--space-xl)', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '300px', height: '300px', background: 'var(--accent-primary)', filter: 'blur(120px)', opacity: 0.1, pointerEvents: 'none' }} />

                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                            <div>
                                <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>Strategic <span className="text-gradient">Admissions Hub</span></h1>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>Expert-level strategy • AI-powered roadmap • Real-time tracking</p>
                            </div>
                            <div style={{ display: 'flex', gap: 'var(--space-xl)', alignItems: 'center' }}>
                                {lastSaved && !isDirty && <span className="animate-fadeIn" style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>Last saved: {lastSaved}</span>}
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: '4px', textTransform: 'uppercase' }}>Checklist</div>
                                        <div style={{ display: 'flex', gap: '4px' }}>
                                            <span role="img" aria-label="Standardized tests" title="Standardized Tests" style={{ opacity: roadmapMetrics.hasTests ? 1 : 0.2 }}><ProductIcon name="file" size={17} /></span>
                                            <span role="img" aria-label="Target list" title="Target List" style={{ opacity: roadmapMetrics.hasTargets ? 1 : 0.2 }}><ProductIcon name="university" size={17} /></span>
                                            <span role="img" aria-label="Extracurricular activities" title="Extra-curriculars" style={{ opacity: roadmapMetrics.hasECs ? 1 : 0.2 }}><ProductIcon name="star" size={17} /></span>
                                        </div>
                                    </div>
                                    <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: '12px' }}>
                                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: '4px', textTransform: 'uppercase' }}>Profile Score</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            <div style={{ width: '100px', height: '6px', background: 'var(--bg-glass-heavy)', borderRadius: '3px', overflow: 'hidden' }}>
                                                <div style={{ width: `${completionScore}%`, height: '100%', background: 'var(--brand-gradient)', transition: 'width 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }} />
                                            </div>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 800 }}>{completionScore}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {loading && <p role="status">Loading your university plan…</p>}
                        {journeyLoadError && <div role="alert" style={{ marginBottom: '16px' }}><p>Your saved plan could not be loaded. Retry before making changes.</p><button className="btn btn-secondary" disabled={loading} onClick={() => refreshAll()}>Retry loading plan</button></div>}
                        {saveError && <div role="alert" style={{ marginBottom: '16px', color: 'var(--color-red)' }}><p>Your changes have not been saved. Your draft is kept on this page. {saveError}</p><button className="btn btn-secondary" disabled={editingDisabled} onClick={() => handleSave()}>Retry save</button></div>}
                        {isSaving ? <p role="status" style={{ marginBottom: '16px' }}>Saving your university plan…</p> : saveNotice && <p role="status" style={{ marginBottom: '16px' }}>{saveNotice}</p>}
                        {aiError && <p role="alert" style={{ marginBottom: '16px', color: 'var(--color-red)' }}>{aiError}</p>}
                        <fieldset disabled={editingDisabled} aria-label="University plan editor" style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
                        {/* Tabs */}
                        <div className="tabs" style={{ marginBottom: 'var(--space-xl)', background: 'var(--bg-glass-heavy)', padding: '4px', borderRadius: 'var(--radius-lg)', width: 'fit-content' }}>
                            <button className={`tab tab-sm ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}><ProductIcon name="profile" size={16} /> Profile</button>
                            <button className={`tab tab-sm ${activeTab === 'testing' ? 'active' : ''}`} onClick={() => setActiveTab('testing')}><ProductIcon name="file" size={16} /> Testing</button>
                            <button className={`tab tab-sm ${activeTab === 'applications' ? 'active' : ''}`} onClick={() => setActiveTab('applications')}><ProductIcon name="university" size={16} /> My Targets</button>
                            <button className={`tab tab-sm ${activeTab === 'recommendations' ? 'active' : ''}`} onClick={() => setActiveTab('recommendations')}><ProductIcon name="ai" size={16} /> AI Roadmap</button>
                        </div>

                        {/* Profile Tab */}
                        {activeTab === 'profile' && (
                            <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                                <JourneySection title="Intended Majors" icon="graduation" description="Primary area of academic focus" items={journey.majors} onAdd={(val) => addItem('majors', val)} onRemove={(idx) => removeItem('majors', idx)} placeholder="e.g. Computer Science" />
                                <JourneySection title="High-Impact Activities" icon="star" description="Leadership, research, or legacy activities" items={journey.extracurriculars} onAdd={(val) => addItem('extracurriculars', val)} onRemove={(idx) => removeItem('extracurriculars', idx)} placeholder="e.g. Founded Robotics Club" type="activity" />
                                <JourneySection title="Distinction & Honors" icon="trophy" description="International awards & scholarships" items={journey.certificates} onAdd={(val) => addItem('certificates', val)} onRemove={(idx) => removeItem('certificates', idx)} placeholder="e.g. IMO Finalist, SAT Top Scorer" type="activity" />

                                <button
                                    className="btn btn-primary"
                                    onClick={generateRecommendations}
                                    disabled={isGenerating || completionScore < 40}
                                    style={{ alignSelf: 'flex-start', opacity: completionScore < 40 ? 0.6 : 1 }}
                                >
                                    <ProductIcon name={isGenerating ? 'clock' : 'ai'} size={18} /> {isGenerating ? 'Constructing Blueprint...' : 'Generate AI Roadmap'}
                                </button>
                                {completionScore < 40 && (
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Profile completion: {completionScore}% / 40% required to generate roadmap</p>
                                )}
                            </div>
                        )}

                        {/* Testing Tab */}
                        {activeTab === 'testing' && (
                            <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                                <div className="glass-card-static" style={{ padding: 'var(--space-lg)', border: '1px solid var(--border-light)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                                        <h3 style={{ margin: 0, fontSize: '1rem' }}>Standardized Test Center</h3>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Track SAT, ACT, IELTS and more</div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                                        {(journey.testScores || []).map((s, idx) => (
                                            <div key={idx} className="glass-card-static animate-pop" style={{ padding: '16px', background: 'var(--bg-glass-heavy)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <div>
                                                        <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--brand-primary)', textTransform: 'uppercase' }}>{s.test}</div>
                                                        <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>{s.score}</div>
                                                        <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{s.date || 'No Date'}</div>
                                                    </div>
                                                    <button onClick={() => removeScore(idx)} style={{ color: 'var(--text-tertiary)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
                                                </div>
                                                <div style={{ background: 'rgba(255,255,255,0.03)', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                                                    <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--text-tertiary)', marginBottom: '4px', textTransform: 'uppercase' }}><ProductIcon name="lightbulb" size={13} /> Strategy Tips</div>
                                                    <ul style={{ margin: 0, paddingLeft: '14px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                        {getPrepTips(s.test).map((tip, i) => <li key={i}>{tip}</li>)}
                                                    </ul>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <ScoreEntry onAdd={addScore} />
                                </div>
                            </div>
                        )}

                        {/* Applications Tab */}
                        {activeTab === 'applications' && (
                            <div className="animate-fadeInUp" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Organize your own target list here. These categories do not predict admission; confirm current requirements with each university.</p>
                                <JourneySection title="Safety Targets" icon="shield" description="Universities you have chosen as safety targets" items={journey.safetyUnis} onAdd={(val) => addItem('safetyUnis', val)} onRemove={(idx) => removeItem('safetyUnis', idx)} onUpdateStatus={(idx, stat) => handleUpdateStatus('safetyUnis', idx, stat)} color="rgba(16, 185, 129, 0.05)" borderColor="rgba(16, 185, 129, 0.15)" placeholder="Add Safety University..." type="uni" />
                                <JourneySection title="Competitive Targets" icon="target" description="Universities you have chosen as competitive targets" items={journey.reachUnis} onAdd={(val) => addItem('reachUnis', val)} onRemove={(idx) => removeItem('reachUnis', idx)} onUpdateStatus={(idx, stat) => handleUpdateStatus('reachUnis', idx, stat)} color="rgba(37, 99, 235, 0.05)" borderColor="rgba(37, 99, 235, 0.15)" placeholder="Add Reach University..." type="uni" />
                                <JourneySection title="Dream Institutions" icon="rocket" description="Universities you have chosen as aspirational targets" items={journey.hardReachUnis} onAdd={(val) => addItem('hardReachUnis', val)} onRemove={(idx) => removeItem('hardReachUnis', idx)} onUpdateStatus={(idx, stat) => handleUpdateStatus('hardReachUnis', idx, stat)} color="rgba(139, 92, 246, 0.05)" borderColor="rgba(139, 92, 246, 0.15)" placeholder="Add Dream School..." type="uni" />
                            </div>
                        )}

                        {/* Recommendations Tab */}
                        {activeTab === 'recommendations' && (
                            <div className="animate-fadeInUp">
                                {journey.aiRecommendations ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
                                        {/* Checklist */}
                                        {checklist.length > 0 && (
                                            <div className="glass-card-static" style={{ padding: 'var(--space-lg)', background: 'var(--bg-glass-heavy)', border: '1px solid var(--brand-primary-light)' }}>
                                                <h4 style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: 'var(--space-md)', textTransform: 'uppercase', color: 'var(--brand-primary)' }}>Recommended Actions Checklist</h4>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                                    {checklist.map(item => (
                                                        <label key={item.lineIndex} style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '8px', borderRadius: 'var(--radius-sm)', background: item.done ? 'rgba(16, 185, 129, 0.05)' : 'transparent', transition: 'all 0.2s' }}>
                                                            <input type="checkbox" checked={item.done} onChange={() => toggleChecklist(item.lineIndex)} style={{ width: '18px', height: '18px', accentColor: 'var(--brand-primary)', flexShrink: 0 }} />
                                                            <span style={{ fontSize: '0.9rem', color: item.done ? 'var(--text-tertiary)' : 'var(--text-primary)', textDecoration: item.done ? 'line-through' : 'none' }}>{item.task}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* AI Report */}
                                        <div className="glass-card-static" style={{ background: 'var(--bg-glass-heavy)', padding: 'var(--space-xl)', border: '1px solid var(--accent-primary-light)', position: 'relative' }}>
                                            <div style={{ position: 'absolute', top: '12px', right: '12px', fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-primary)', background: 'var(--accent-primary-light)', padding: '2px 10px', borderRadius: '4px' }}>FULL STRATEGY REPORT</div>
                                            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                                                {journey.aiRecommendations}
                                            </div>
                                        </div>

                                        {/* Chat History */}
                                        {chatHistory.length > 0 && (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-tertiary)', fontSize: '0.75rem', fontWeight: 600 }}>
                                                    <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
                                                    <span>Consultation Session</span>
                                                    <div style={{ flex: 1, height: '1px', background: 'var(--border-light)' }} />
                                                </div>
                                                {chatHistory.map((msg, i) => (
                                                    <div key={i} className="animate-fadeInUp" style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                                                        <div style={{
                                                            background: msg.role === 'user' ? 'var(--brand-primary)' : 'var(--bg-glass-heavy)',
                                                            color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                                                            padding: '12px 18px',
                                                            borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                                                            border: '1px solid var(--border-light)',
                                                            fontSize: '0.92rem', lineHeight: 1.5
                                                        }}>
                                                            <div style={{ fontSize: '0.65rem', fontWeight: 800, marginBottom: '2px', opacity: 0.8 }}>
                                                                {msg.role === 'user' ? 'YOU' : 'ADVISOR'}
                                                            </div>
                                                            {msg.content}
                                                        </div>
                                                    </div>
                                                ))}
                                                {isChatting && (
                                                    <div style={{ alignSelf: 'flex-start', background: 'var(--bg-glass-heavy)', padding: '12px 18px', borderRadius: '18px 18px 18px 4px', border: '1px solid var(--border-light)' }}>
                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                            <div className="dot-typing" />
                                                            <div className="dot-typing" style={{ animationDelay: '0.2s' }} />
                                                            <div className="dot-typing" style={{ animationDelay: '0.4s' }} />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Chat Input */}
                                        <div style={{ display: 'flex', gap: 'var(--space-sm)', background: 'var(--bg-glass-heavy)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                                            <input
                                                className="form-input"
                                                placeholder="Ask for more details or advice..."
                                                style={{ flex: 1, background: 'transparent', border: 'none', boxShadow: 'none' }}
                                                value={chatInput}
                                                onChange={e => setChatInput(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && handleFollowUp()}
                                            />
                                            <AICost feature="university" /><button className="btn btn-primary btn-icon" onClick={handleFollowUp} disabled={isChatting} style={{ borderRadius: 'var(--radius-lg)' }}>
                                                {isChatting ? '...' : '→'}
                                            </button>
                                        </div>

                                        <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
                                            <AICost feature="university" /><button className="btn btn-primary" onClick={generateRecommendations} disabled={isGenerating}>
                                                <ProductIcon name="refresh" size={16} /> {isGenerating ? 'Analyzing...' : 'Refresh Roadmap'}
                                            </button>
                                            <button className="btn btn-ghost" onClick={() => window.print()}><ProductIcon name="print" size={16} /> Print Strategy</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{ textAlign: 'center', padding: 'var(--space-xxl) 0', background: 'var(--bg-glass)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-subtle)' }}>
                                        <div style={{ color: 'var(--brand-primary)', marginBottom: 'var(--space-lg)' }}><ProductIcon name="ai" size={48} /></div>
                                        <h3>AI Application Blueprint</h3>
                                        <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto var(--space-xl)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                                            Complete at least 40% of your profile to unlock a bespoke university strategy generated by our Academic AI.
                                        </p>
                                        <AICost feature="university" /><button className="btn btn-primary" onClick={generateRecommendations} disabled={isGenerating || completionScore < 40} style={{ opacity: completionScore < 40 ? 0.6 : 1 }}>
                                            {isGenerating ? 'Constructing Blueprint...' : 'Generate AI Recommendations'}
                                        </button>
                                        {completionScore < 40 && <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-sm)' }}>Profile completion: {completionScore}% / 40% required</p>}
                                    </div>
                                )}
                            </div>
                        )}
                        </fieldset>
                    </div>
                </div>
            </div>
        </div>
    );
}

function JourneySection({ title, icon, description, items = [], onAdd, onRemove, onUpdateStatus, color, borderColor, placeholder, type }) {
    const [input, setInput] = useState('');
    const [extra, setExtra] = useState('');

    const handleAdd = () => {
        if (!input.trim()) return;
        const newItem = type === 'uni'
            ? { name: input.trim(), deadline: extra.trim(), status: 'Planned' }
            : type === 'activity'
                ? { name: input.trim(), description: extra.trim() }
                : input.trim();
        onAdd(newItem);
        setInput('');
        setExtra('');
    };

    const statusOptions = ['Planned', 'Applied', 'Waitlisted', 'Accepted', 'Rejected'];

    return (
        <div className="journey-section glass-card-static" style={{ background: color || 'transparent', border: borderColor ? `1px solid ${borderColor}` : '1px solid var(--border-subtle)', padding: 'var(--space-md)' }}>
            <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <ProductIcon name={icon || 'pin'} size={22} />
                <div>
                    <h4 style={{ margin: 0, fontSize: '0.95rem' }}>{title}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: '1px 0 0 0' }}>{description}</p>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: 'var(--space-md)' }}>
                {items.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', fontStyle: 'italic' }}>Not specified yet</span>}
                {items.map((item, idx) => {
                    const isObj = typeof item === 'object' && item !== null;
                    const name = isObj ? item.name : item;
                    const detail = isObj ? (item.deadline || item.description) : null;
                    const status = isObj ? (item.status || 'Planned') : 'Planned';

                    return (
                        <div key={idx} className={`animate-pop ${status === 'Accepted' ? 'gold-shine' : ''}`} style={{ background: 'var(--bg-glass-heavy)', padding: '16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{name}</span>
                                        {type === 'uni' && (
                                            <select
                                                value={status}
                                                onChange={(e) => onUpdateStatus && onUpdateStatus(idx, e.target.value)}
                                                style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '4px', background: status === 'Accepted' ? 'rgba(16,185,129,0.15)' : 'var(--bg-muted)', border: 'none', color: status === 'Accepted' ? '#10B981' : 'var(--text-secondary)', fontWeight: 700 }}
                                            >
                                                {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                            </select>
                                        )}
                                    </div>
                                    {detail && <p style={{ margin: '4px 0 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{detail}</p>}
                                </div>
                                <button aria-label={`Remove ${name}`} onClick={() => onRemove(idx)} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: '18px', padding: '0 4px', flexShrink: 0 }}><ProductIcon name="close" size={16} /></button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                <input
                    className="form-input"
                    style={{ flex: 2, fontSize: '0.85rem', background: 'var(--bg-glass-heavy)', height: '36px' }}
                    placeholder={placeholder}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAdd()}
                />
                {(type === 'uni' || type === 'activity') && (
                    <input
                        className="form-input"
                        style={{ flex: 1, fontSize: '0.85rem', background: 'var(--bg-glass-heavy)', height: '36px' }}
                        placeholder={type === 'uni' ? 'Deadline' : 'Role'}
                        value={extra}
                        onChange={e => setExtra(e.target.value)}
                    />
                )}
                <button className="btn btn-primary btn-sm" onClick={handleAdd} style={{ height: '36px' }}>Add</button>
            </div>
        </div>
    );
}

function ScoreEntry({ onAdd }) {
    const [test, setTest] = useState('SAT');
    const [score, setScore] = useState('');
    const [date, setDate] = useState('');

    const handleAdd = () => {
        if (!score.trim()) return;
        onAdd(test, score.trim(), date.trim());
        setScore('');
        setDate('');
    };

    return (
        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'flex-end', background: 'var(--bg-glass-heavy)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-tertiary)', display: 'block', marginBottom: '4px' }}>EXAM TYPE</label>
                <select className="form-input" value={test} onChange={e => setTest(e.target.value)} style={{ width: '100%', height: '36px' }}>
                    <option>SAT</option>
                    <option>ACT</option>
                    <option>IELTS</option>
                    <option>TOEFL</option>
                    <option>SAT Subject</option>
                    <option>Duolingo</option>
                    <option>AP</option>
                    <option>IB</option>
                </select>
            </div>
            <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-tertiary)', display: 'block', marginBottom: '4px' }}>SCORE</label>
                <input className="form-input" placeholder="e.g. 1550" value={score} onChange={e => setScore(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdd()} style={{ width: '100%', height: '36px' }} />
            </div>
            <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-tertiary)', display: 'block', marginBottom: '4px' }}>DATE</label>
                <input className="form-input" type="month" value={date} onChange={e => setDate(e.target.value)} style={{ width: '100%', height: '36px' }} />
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleAdd} style={{ height: '36px' }}>Log Attempt</button>
        </div>
    );
}
