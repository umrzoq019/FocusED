'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { mistakeCounts, readMistakes } from '../lib/mistake-log.mjs';
import { buildNextSteps, countdown, dueRecallCount } from '../lib/next-practice.mjs';
import { readPracticeRecall, recallStorageKey } from '../lib/practice-recall.mjs';
import { readPlan } from '../lib/sat-plan.mjs';
import { readSkills, skillsMap } from '../lib/skill-progress.mjs';
import { readGoal } from '../lib/study-goal.mjs';
import styles from './next-practice.module.css';

const CLEARED = 'focused:practice-results-cleared';

/** The next practice steps for a learner, from progress saved on this device. Renders nothing until it has read it. */
export default function NextPracticeCard() {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || null;
    const [state, setState] = useState(null);
    useEffect(() => {
        if (!actor) return undefined;
        let live = true;
        const read = async () => {
            try {
                const storage = window.localStorage;
                const goal = readGoal(storage, actor);
                if (goal && goal.exam !== 'sat') { setState({ hidden: true }); return; }
                const maps = { math: skillsMap('math', readSkills(storage, actor, 'math')), rw: skillsMap('rw', readSkills(storage, actor, 'rw')) };
                const plan = readPlan(storage, actor);
                const saved = readMistakes(storage, actor);
                const due = dueRecallCount(readPracticeRecall(storage, actor));
                // The question bank is large; fetch it only when there are saved mistakes to match against it.
                const counts = saved.length ? mistakeCounts((await import('../../content/mock-exams.mjs')).mockExams, saved) : { math: 0, rw: 0 };
                if (live) setState({ steps: buildNextSteps({ maps, counts, plan, due }), note: countdown(plan) });
            } catch { if (live) setState({ steps: buildNextSteps({}), note: null }); }
        };
        read();
        const onStorage = event => { if (!event.key || event.key === recallStorageKey(actor)) read(); };
        window.addEventListener(CLEARED, read);
        window.addEventListener('storage', onStorage);
        return () => { live = false; window.removeEventListener(CLEARED, read); window.removeEventListener('storage', onStorage); };
    }, [actor]);
    if (!state || state.hidden) return null;
    return <section className={styles.card} aria-labelledby="next-practice-title">
        <div className={styles.head}>
            <div><p className={styles.eyebrow}>SAT practice · saved on this device</p><h2 id="next-practice-title">Your next step</h2></div>
            {state.note && <p className={styles.note}>{state.note}</p>}
        </div>
        <ol className={styles.steps}>
            {state.steps.map((step, index) => <li key={step.key}>
                <span className={styles.number} aria-hidden="true">{index + 1}</span>
                <div className={styles.body}><h3>{step.title}</h3><p>{step.detail}</p></div>
                <Link className={index === 0 ? styles.primary : styles.secondary} href={step.href}>{step.action}<span aria-hidden="true">→</span></Link>
            </li>)}
        </ol>
    </section>;
}
