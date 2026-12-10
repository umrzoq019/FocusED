'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { mockExams } from '../../content/mock-exams.mjs';
import { buildMistakeReview, readMistakes, resolveMistakes } from '../lib/mistake-log.mjs';
import MockExam from './MockExam';
import styles from './mistakes.module.css';

const NAME = { math: 'Math', rw: 'Reading and Writing' };

/** Retake the questions this person missed in one SAT section. The set is built once when the page opens, from this browser's saved mistakes. */
export default function MistakeReview({ kind }) {
    const { user, loading } = useAuth();
    const actor = loading ? null : user?.id || 'guest';
    const [state, setState] = useState(null);
    useEffect(() => {
        if (!actor) return;
        let items = [];
        try { items = readMistakes(window.localStorage, actor); } catch { /* storage unavailable */ }
        setState({ exam: buildMistakeReview(mockExams, items, kind), total: resolveMistakes(mockExams, items, kind).length });
    }, [actor, kind]);
    if (!state) return <div className={styles.empty} role="status"><p>Loading your saved mistakes…</p></div>;
    if (!state.exam) return <div className={styles.empty}>
        <h1>No saved {NAME[kind]} mistakes</h1>
        <p>When you miss a question or leave it blank in a module or drill, it is saved here on this device so you can retake it. A question leaves the list when you answer it correctly.</p>
        <div className={styles.actions}><Link className={styles.primary} href="/mock-exams/sat">Open the SAT practice centre</Link></div>
    </div>;
    return <MockExam key={state.exam.slug} exam={state.exam} />;
}
