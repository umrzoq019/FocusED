'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { adaptiveModule, adaptiveModuleResult, adaptiveModuleStart, practiceScoreForSection, restoreAdaptiveRun } from '../../../lib/sat-adaptive.mjs';
import { mockAnswerCorrect } from '../../../lib/mock-exam.mjs';
import { satStudyHref } from '../../../lib/sat-study-links.mjs';
import MockExam from '../../MockExam';
import PracticeReportButton from '../../report/PracticeReportButton';
import { objectiveReportItems } from '../../../lib/practice-report.mjs';
import styles from '../sat-centre.module.css';

const sectionTitle = { rw: 'Reading and Writing', math: 'Math' };
const renderTime = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

export default function AdaptiveSat({ forms, revision }) {
    const { user, loading } = useAuth();
    if (loading) return <p className={styles.page} role="status">Opening your practice workspace…</p>;
    const actor = user?.id || 'guest';
    return <AdaptiveRun key={actor} forms={forms} revision={revision} actor={actor} />;
}

function AdaptiveRun({ forms, revision, actor }) {
    const [run, setRun] = useState(null);
    const [ready, setReady] = useState(false);
    const [now, setNow] = useState(0);
    const [storageUnavailable, setStorageUnavailable] = useState(false);
    const key = 'focused-sat-adaptive:' + encodeURIComponent(actor);
    useEffect(() => {
        const time = Date.now();
        try {
            const restored = restoreAdaptiveRun(sessionStorage.getItem(key), forms, revision, time);
            if (restored) setRun(restored);
        } catch { setStorageUnavailable(true); }
        setNow(time);
        setReady(true);
    }, [key, forms, revision]);
    useEffect(() => {
        if (!run) return;
        try { sessionStorage.setItem(key, JSON.stringify(run)); } catch { setStorageUnavailable(true); }
    }, [run, key]);

    const step = run?.completed.length || 0;
    const startedAt = run ? adaptiveModuleStart(run) : 0;
    const breakActive = step === 2 && now < startedAt;
    useEffect(() => {
        if (!breakActive) return;
        const tick = () => setNow(Date.now());
        const timer = setInterval(tick, 500);
        document.addEventListener('visibilitychange', tick);
        return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); };
    }, [breakActive]);

    const form = run ? adaptiveModule(forms, step, run.completed) : null;
    const exam = useMemo(() => form && { ...form, slug: form.slug + '-' + run.id }, [form, run?.id]);

    function start() {
        const time = Date.now();
        setNow(time);
        setRun({ id: crypto.randomUUID(), revision, startedAt: time, completed: [] });
    }
    function complete(attempt) {
        const entry = { ...adaptiveModuleResult(form, attempt.answers), endedAt: attempt.endedAt };
        setNow(Date.now());
        setRun(current => current?.id === run.id && current.completed.length === step
            ? { ...current, completed: [...current.completed, entry] } : current);
    }

    if (exam && !breakActive) return <MockExam exam={exam} timedSession={{ startedAt, onComplete: complete }} />;

    return <div className={styles.page} lang="en">
        <nav className={styles.breadcrumbs} aria-label="SAT practice navigation"><Link href="/mock-exams/sat">← SAT practice</Link></nav>
        {breakActive ? <header className={styles.header}>
            <p className={styles.eyebrow}>READING AND WRITING COMPLETE</p>
            <h1>Take a break</h1>
            <p>Math starts automatically when the 10-minute break ends.</p>
            <p aria-label="Break time remaining"><strong>{renderTime(Math.max(0, Math.ceil((startedAt - now) / 1000)))}</strong></p>
        </header> : run ? <AdaptiveResult actor={actor} forms={forms} completed={run.completed} start={start} /> : <header className={styles.header}>
            <h1>Full adaptive SAT practice</h1>
            <p>Spend 32 minutes on each Reading and Writing module and 35 on each Math module. There is a 10-minute break between sections.</p>
            <p>Your first module in each section determines the difficulty mix of your second. You can review your answers and see a FocusED practice estimate when all four modules are complete.</p>
            <p>Keep this tab open. If you refresh the page, the clock keeps running.</p>
            {storageUnavailable && <p role="status">This browser could not save your draft. Keep the tab open to retain your progress.</p>}
            <button type="button" className={styles.primary} onClick={start} disabled={!ready}>Start the timed mock</button>
        </header>}
    </div>;
}

function AdaptiveResult({ actor, forms, completed, start }) {
    const modules = completed.map((result, index) => ({ ...result, exam: adaptiveModule(forms, index, completed) }));
    const sections = ['rw', 'math'].map(kind => ({
        kind, ...practiceScoreForSection(modules.filter(item => item.exam.kind === kind)),
    }));
    const score = sections.reduce((total, section) => total + section.point, 0);
    const low = sections.reduce((total, section) => total + section.low, 0);
    const high = sections.reduce((total, section) => total + section.high, 0);
    return <>
        <header className={styles.header}><h1>Practice result</h1>
            <p><strong>{score}</strong> out of 1600 · Practice range {low}–{high}</p>
            <p>FocusED estimates performance from both modules in each section. Only College Board practice and test results provide its official score scale.</p>
        </header>
        <div className={styles.cards}>{sections.map(section => <section key={section.kind} className={styles.card}>
            <h2>{sectionTitle[section.kind]}</h2><p>{section.point} out of 800 · Practice range {section.low}–{section.high}</p>
        </section>)}</div>
        <PracticeReportButton actor={actor} finishedAt={completed.at(-1).endedAt} title="FocusED adaptive SAT mock" getItems={() => modules.flatMap(({ exam, answers }) => objectiveReportItems(exam, answers))} />
        <section className={styles.section} aria-labelledby="adaptive-review-title"><h2 id="adaptive-review-title">Review your answers</h2>
            {modules.map(({ exam, answers, correct, total }) => <details className={styles.card} key={exam.slug}>
                <summary>{exam.title} · {correct}/{total} correct</summary>
                <ol>{exam.questions.map(question => <li key={question.id}>
                    <p><strong>{question.prompt}</strong></p>
                    <p>{mockAnswerCorrect(question, answers[question.id]) ? 'Correct' : answers[question.id] ? 'Incorrect' : 'Unanswered'} · Your answer {answers[question.id] || '—'} · Correct answer {question.answers[0]}</p>
                    <p>{question.explanation}</p>
                    <Link href={satStudyHref(exam.kind, question.domain)}>Study {question.domain}</Link>
                </li>)}</ol>
            </details>)}
        </section>
        <button type="button" className={styles.primary} onClick={start}>Start a new attempt</button>
    </>;
}
