'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { mockExams } from '../../../content/mock-exams.mjs';
import { MIN_FOR_PLAN, REVIEW_SIZE, mistakeCounts, mistakesHref, readMistakes } from '../../lib/mistake-log.mjs';
import styles from '../mistakes.module.css';

const CLEARED = 'focused:practice-results-cleared';
const ROWS = [{ kind: 'math', label: 'Math' }, { kind: 'rw', label: 'Reading and Writing' }];

/** Where this person's saved SAT mistakes stand, with a button to retake them. Saved on this device only. */
export default function MistakesCard() {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    const [counts, setCounts] = useState(null);
    useEffect(() => {
        if (!actor) return undefined;
        const read = () => {
            try { setCounts(mistakeCounts(mockExams, readMistakes(window.localStorage, actor))); } catch { setCounts({ math: 0, rw: 0 }); }
        };
        read();
        window.addEventListener(CLEARED, read);
        return () => window.removeEventListener(CLEARED, read);
    }, [actor]);
    if (!counts) return null;
    const total = counts.math + counts.rw;
    return <section className={styles.card} aria-labelledby="mistakes-heading">
        <div>
            <p className={styles.eyebrow}>LEARN FROM WHAT YOU MISSED</p>
            <h2 id="mistakes-heading">Mistakes review</h2>
            <p className={styles.lead}>{total ? `Questions you missed or left blank are saved on this device. Each review holds up to ${REVIEW_SIZE}, the most-missed first, and a question leaves the list when you get it right.` : 'Finish a module or a drill and the questions you miss or leave blank are saved here on this device, ready to retake. A question leaves the list when you get it right.'}</p>
        </div>
        <ul className={styles.rows}>
            {ROWS.map(({ kind, label }) => <li key={kind}>
                <span><strong>{label}</strong> <span className={styles.count}>{counts[kind] ? counts[kind] + (counts[kind] === 1 ? ' question saved' : ' questions saved') : 'Nothing saved yet'}</span></span>
                {counts[kind] ? <Link className={styles.primary} href={mistakesHref(kind)}>Review {Math.min(counts[kind], REVIEW_SIZE)}</Link> : null}
            </li>)}
        </ul>
        {total && Math.max(counts.math, counts.rw) < MIN_FOR_PLAN ? <p className={styles.hint}>A few more and your weekly plan will add a mistakes review.</p> : null}
    </section>;
}
