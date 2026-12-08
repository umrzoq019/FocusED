'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { drillHref, drillSlug } from '../../lib/sat-drill.mjs';
import { readResult } from '../../lib/practice-history.mjs';
import { SAT_DOMAINS } from '../../lib/sat-study-links.mjs';
import { LEVELS, LEVEL_LABEL, LEVEL_RULES, nextStep, readSkills, skillsMap } from '../../lib/skill-progress.mjs';
import { SAT_SECTION_LABEL, satSectionParam } from '../../lib/sat-study-links.mjs';
import styles from './skills-map.module.css';

const CLEARED = 'focused:practice-results-cleared';
const moduleHref = kind => '/mock-exams/sat-modules?section=' + satSectionParam(kind);
const storageOf = () => { try { return window.localStorage; } catch { return null; } };

function Steps({ level }) {
    const filled = LEVELS.indexOf(level);
    return <span className={styles.steps} aria-hidden="true">{[1, 2, 3, 4].map(step => <span key={step} data-on={step <= filled} />)}</span>;
}

function NextStep({ step }) {
    if (!step) return null;
    const label = SAT_SECTION_LABEL[step.kind];
    return <div className={styles.next} role="status">
        <p className={styles.nextLabel}>YOUR NEXT STEP</p>
        {step.type === 'study' && <><h3>Strengthen {step.domain}</h3><p>{label} · {step.correct} of {step.answered} correct so far ({step.accuracy}%). Read the lesson, then practise it with a short drill.</p>
            <div className={styles.row}><Link className={styles.primary} href={step.href}>Study {step.domain}</Link>{step.drill ? <Link className={styles.secondary} href={step.drill.href}>Drill: set {step.drill.set} of {step.drill.count}</Link> : <Link className={styles.secondary} href={moduleHref(step.kind)}>Practise a {label} module</Link>}</div></>}
        {step.type === 'start' && <><h3>Start with {step.domain}</h3><p>{label} · you have not practised this domain yet. A module covers all four, so one attempt fills in your map.</p>
            <div className={styles.row}><Link className={styles.primary} href={moduleHref(step.kind)}>Open a {label} module</Link><Link className={styles.secondary} href={step.href}>Read the lesson first</Link></div></>}
        {step.type === 'timed' && <><h3>Test yourself with the clock</h3><p>Every domain is at Mastered on recent practice. Sit a timed module to check you can keep it up under time pressure.</p>
            <div className={styles.row}><Link className={styles.primary} href={moduleHref('math')}>Timed Math module</Link><Link className={styles.secondary} href={moduleHref('rw')}>Timed Reading and Writing module</Link></div></>}
    </div>;
}

/** Per-domain progress for the SAT, built only from modules finished on this device. Rendered after load so the page itself is the same for everyone. */
export default function SkillsMap({ drills = {} }) {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    const [maps, setMaps] = useState(null);
    useEffect(() => {
        const withDrill = (storage, kind, rows) => rows.map(row => {
            const unit = SAT_DOMAINS[kind].find(item => item.domain === row.domain)?.unit, count = drills[kind]?.[unit] || 0;
            if (!unit || !count) return row;
            // Offer the first set that has no saved result yet, or the first set again once every set has been done.
            let set = 1;
            for (let number = 1; number <= count; number++) { if (!readResult(storage, actor, drillSlug(kind, unit, number))) { set = number; break; } if (number === count) set = 1; }
            return { ...row, drill: { set, count, href: drillHref(kind, unit, set) } };
        });
        const load = () => { const storage = storageOf(); setMaps(actor && storage ? { math: withDrill(storage, 'math', skillsMap('math', readSkills(storage, actor, 'math'))), rw: withDrill(storage, 'rw', skillsMap('rw', readSkills(storage, actor, 'rw'))) } : null); };
        load();
        window.addEventListener(CLEARED, load);
        return () => window.removeEventListener(CLEARED, load);
    }, [actor, drills]);
    if (!maps) return null;
    const started = ['math', 'rw'].some(kind => maps[kind].some(row => row.level !== 'notStarted'));
    return <section id="skills" className={styles.section} aria-labelledby="skills-heading">
        <p className={styles.eyebrow}>YOUR PROGRESS</p>
        <h2 id="skills-heading">Skills map</h2>
        <p className={styles.intro}>{started ? 'Each level comes from the modules you finished on this device. It describes your recent practice, not a predicted SAT score.' : 'Finish a module and this map fills in: one row for each official SAT domain, with a level and a link to the lesson. It is saved on this device only.'}</p>
        {started && <NextStep step={nextStep(maps)} />}
        <div className={styles.columns}>
            {['rw', 'math'].map(kind => <div key={kind}>
                <h3>{SAT_SECTION_LABEL[kind]}</h3>
                <ul className={styles.list}>{maps[kind].map(row => <li key={row.domain}>
                    <div className={styles.name}><Link href={row.href}>{row.domain}</Link><span className={styles.level} data-level={row.level}><Steps level={row.level} />{LEVEL_LABEL[row.level]}</span></div>
                    <p className={styles.detail}>{row.answered ? `${row.correct} of ${row.answered} correct (${row.accuracy}%) over ${row.attempts} module${row.attempts === 1 ? '' : 's'}` : 'No answers yet'}{row.drill && <> · <Link href={row.drill.href}>Drill set {row.drill.set} of {row.drill.count}</Link></>}</p>
                </li>)}</ul>
            </div>)}
        </div>
        <details className={styles.rules}><summary>How levels work</summary>
            <ul>{Object.entries(LEVEL_RULES).map(([level, rule]) => <li key={level}><strong>{LEVEL_LABEL[level]}.</strong> {rule}</li>)}</ul>
            <p>Unanswered questions count as incorrect. Only your six most recent modules in each domain are used, so the map follows how you are doing now.</p>
        </details>
    </section>;
}
