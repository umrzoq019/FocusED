'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { drillSlug } from '../../lib/sat-drill.mjs';
import { readResult } from '../../lib/practice-history.mjs';
import { mockExams } from '../../../content/mock-exams.mjs';
import { mistakeCounts, mistakesHref, mistakesSlug, readMistakes } from '../../lib/mistake-log.mjs';
import { readSkills, skillsMap } from '../../lib/skill-progress.mjs';
import { SAT_DOMAINS, SAT_SECTION_LABEL } from '../../lib/sat-study-links.mjs';
import { MAX_DAYS_AHEAD, MAX_SESSIONS, MIN_SESSIONS, clearPlan, daysUntil, phaseAdvice, planPhase, readPlan, savePlan, sessionsLeft, weekPlan, weekStart } from '../../lib/sat-plan.mjs';
import styles from './study-plan.module.css';

const CLEARED = 'focused:practice-results-cleared';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const storageOf = () => { try { return window.localStorage; } catch { return null; } };
const pad = value => String(value).padStart(2, '0');
const isoDay = date => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
const prettyDate = iso => { const [year, month, day] = iso.split('-').map(Number); return day + ' ' + MONTHS[month - 1] + ' ' + year; };
const WHY = { mistakes: 'Retake what you missed', weak: 'Your weakest area right now', fresh: 'Not practised yet', keep: 'Keep it fresh', final: 'Check you can keep it up under time pressure', build: 'Get used to the clock' };

/** Per-section SAT practice plan: test date and sessions a week in, this week's checklist out. Saved on this device only. */
export default function StudyPlan({ drills = {}, modules = [] }) {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    const [state, setState] = useState(null);
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState({ testDate: '', sessions: '3' });
    const [error, setError] = useState('');
    const [tick, setTick] = useState(0);

    useEffect(() => {
        const storage = storageOf();
        if (!actor || !storage) { setState(null); return; }
        const now = new Date();
        const plan = readPlan(storage, actor, now);
        const since = weekStart(now);
        const maps = { math: skillsMap('math', readSkills(storage, actor, 'math')), rw: skillsMap('rw', readSkills(storage, actor, 'rw')) };
        const done = [];
        for (const kind of ['rw', 'math']) for (const { domain, unit } of SAT_DOMAINS[kind]) for (let set = 1; set <= (drills[kind]?.[unit] || 0); set++) {
            const result = readResult(storage, actor, drillSlug(kind, unit, set));
            if (result && result.at >= since) done.push({ type: 'drill', at: result.at, label: domain + ' · drill set ' + set, href: '/mock-exams/drill/' + (kind === 'math' ? 'math' : 'reading-writing') + '/' + unit + '/' + set });
        }
        for (const module of modules) { const result = readResult(storage, actor, module.id); if (result && result.at >= since) done.push({ type: 'module', at: result.at, label: module.label, href: module.href }); }
        for (const kind of ['rw', 'math']) { const result = readResult(storage, actor, mistakesSlug(kind)); if (result && result.at >= since) done.push({ type: 'review', at: result.at, label: SAT_SECTION_LABEL[kind] + ' · mistakes review', href: mistakesHref(kind) }); }
        const mistakes = mistakeCounts(mockExams, readMistakes(storage, actor));
        done.sort((a, b) => a.at - b.at);
        const nextSet = (kind, unit, count, skip) => {
            let best = 1, oldest = Infinity;
            for (let set = 1; set <= count; set++) {
                if (skip.includes(set)) continue;
                const result = readResult(storage, actor, drillSlug(kind, unit, set));
                if (!result) return set;
                if (result.at < oldest) { oldest = result.at; best = set; }
            }
            return best;
        };
        const days = plan ? daysUntil(plan.testDate, now) : null;
        const phase = plan ? planPhase(days) : null;
        setState({ plan, days, phase, week: plan && phase !== 'past' ? weekPlan({ maps, drills, sessions: plan.sessions, phase, done, nextSet, mistakes }) : null, left: plan?.testDate ? sessionsLeft(plan.testDate, plan.sessions, now) : null, today: isoDay(now), max: isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + MAX_DAYS_AHEAD)) });
        if (plan && !editing) setDraft({ testDate: plan.testDate || '', sessions: String(plan.sessions) });
    }, [actor, drills, modules, tick, editing]);

    useEffect(() => {
        const refresh = () => setTick(value => value + 1);
        window.addEventListener(CLEARED, refresh);
        return () => window.removeEventListener(CLEARED, refresh);
    }, []);

    if (!state) return null;
    const save = event => {
        event.preventDefault();
        const storage = storageOf();
        const saved = storage && savePlan(storage, actor, { testDate: draft.testDate || null, sessions: Number(draft.sessions) });
        if (!saved) { setError(draft.testDate && (daysUntil(draft.testDate) === null || daysUntil(draft.testDate) > MAX_DAYS_AHEAD) ? 'Choose a real date within the next two years, or leave it empty.' : 'This browser would not save the plan. Check that it allows site storage.'); return; }
        setError(''); setEditing(false); setTick(value => value + 1);
    };
    const remove = () => { const storage = storageOf(); if (storage) clearPlan(storage, actor); setEditing(false); setError(''); setDraft({ testDate: '', sessions: '3' }); setTick(value => value + 1); };
    const showForm = !state.plan || editing || state.phase === 'past';
    const { plan, week, phase, days } = state;

    return <section id="plan" className={styles.section} aria-labelledby="plan-heading">
        <p className={styles.eyebrow}>YOUR PLAN</p>
        <h2 id="plan-heading">Weekly study plan</h2>
        <p className={styles.intro}>Tell FocusED your test date and how many sessions you can fit in each week. It lists this week&rsquo;s practice, weakest domains first, from your skills map. A session is one drill (8 questions) or one module. This is a schedule, not a score prediction, and it stays on this device.</p>
        <div className={styles.card}>
            {showForm ? <form className={styles.form} onSubmit={save} noValidate>
                <div className={styles.field}><label htmlFor="plan-date">Test date (optional)</label><input id="plan-date" type="date" min={state.today} max={state.max} value={draft.testDate} onChange={event => { setDraft({ ...draft, testDate: event.target.value }); setError(''); }} /></div>
                <div className={styles.field}><label htmlFor="plan-sessions">Sessions a week</label><select id="plan-sessions" value={draft.sessions} onChange={event => setDraft({ ...draft, sessions: event.target.value })}>{Array.from({ length: MAX_SESSIONS - MIN_SESSIONS + 1 }, (_, index) => index + MIN_SESSIONS).map(count => <option key={count} value={count}>{count}</option>)}</select></div>
                <button className={styles.primary} type="submit">{state.plan ? 'Update plan' : 'Make my plan'}</button>
                {state.plan && state.phase === 'past' && <p className={styles.hint} role="status">{phaseAdvice('past')}</p>}
                {error && <p className={styles.error} role="alert">{error}</p>}
                <p className={styles.hint}>Check your test date with the official SAT registration page. FocusED does not know it.</p>
                {state.plan && <div className={styles.actions} style={{ gridColumn: '1 / -1' }}>{editing && <button type="button" className={styles.secondary} onClick={() => { setEditing(false); setError(''); }}>Cancel</button>}<button type="button" className={styles.secondary} onClick={remove}>Remove plan</button></div>}
            </form> : <>
                <div className={styles.top}>
                    <div>
                        <h3>{plan.testDate ? days === 0 ? 'Your test is today' : days + (days === 1 ? ' day' : ' days') + ' to your test' : 'A steady weekly routine'}</h3>
                        <p className={styles.sub}>{plan.testDate ? prettyDate(plan.testDate) + ' · ' : ''}{plan.sessions} session{plan.sessions === 1 ? '' : 's'} a week{state.left ? ' · about ' + state.left + ' sessions left before the test' : ''}. {phaseAdvice(phase)}</p>
                    </div>
                    <div className={styles.actions}><button type="button" className={styles.secondary} onClick={() => setEditing(true)}>Change plan</button><button type="button" className={styles.secondary} onClick={remove}>Remove plan</button></div>
                </div>
                {week && <>
                    <p className={styles.progress} role="status"><span>{Math.min(week.done.length, week.target)} of {week.target} sessions done this week</span><span className={styles.bar} aria-hidden="true"><span style={{ width: Math.min(100, Math.round((week.done.length / week.target) * 100)) + '%' }} /></span></p>
                    <ul className={styles.list} aria-label="This week's sessions">
                        {week.done.map(item => <li key={item.href} className={styles.done}><div className={styles.what}><strong>{item.label}</strong><span>Done this week</span></div><span className={styles.tick}>✓ Done</span></li>)}
                        {week.todo.map(item => <li key={item.href}><div className={styles.what}><strong>{item.label}</strong><span>{SAT_SECTION_LABEL[item.kind]} · {WHY[item.why] || ''}</span></div><Link className={styles.link} href={item.href}>{item.type === 'lesson' ? 'Open lesson' : item.type === 'review' ? 'Review' : 'Start'}</Link></li>)}
                    </ul>
                    {week.left === 0 && <p className={styles.note} role="status">You have done everything planned for this week. Another session is fine if you have the energy, and the plan starts again on Monday.</p>}
                    {!week.todo.length && week.left > 0 && <p className={styles.note}>Finish a module first so the plan can see which domains need work.</p>}
                </>}
            </>}
        </div>
    </section>;
}
