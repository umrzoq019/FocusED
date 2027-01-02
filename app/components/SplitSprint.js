'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './SplitSprint.module.css';
import { splitCopy } from '../lib/split-sprint-copy.mjs';

const SPLIT_URL = 'https://split-focused.vercel.app/?mode=questions&limit=10&diff=medium-hard&utm_source=focused&utm_medium=homepage';

// Original warm-up questions written for this panel.
const QUESTIONS = [
    { q: '3x + 7 = 31.  x = ?', choices: ['6', '8', '12', '24'], answer: 1 },
    { q: '15% of 80 = ?', choices: ['10', '12', '15', '18'], answer: 1 },
    { q: 'f(x) = x² − 4.  f(5) = ?', choices: ['6', '9', '21', '29'], answer: 2 },
    { q: 'y = 5x − 2 has slope…', choices: ['−2', '2', '3', '5'], answer: 3 },
    { q: 'Angles 48° and 67° in a triangle. Third angle?', choices: ['55°', '65°', '75°', '115°'], answer: 1 },
];

const seconds = ms => (ms / 1000).toFixed(1);

function Clock({ startedAt }) {
    const [now, setNow] = useState(startedAt);
    useEffect(() => {
        const id = setInterval(() => setNow(performance.now()), 100);
        return () => clearInterval(id);
    }, []);
    return <>{seconds(Math.max(0, now - startedAt))}</>;
}

export default function SplitSprint({ language = 'en' }) {
    const copy = splitCopy[language] || splitCopy.en;
    const [startedAt, setStartedAt] = useState(null);
    const [laps, setLaps] = useState([]);
    const [shared, setShared] = useState(false);
    const lapStart = useRef(0);
    const index = laps.length;
    const done = index === QUESTIONS.length;
    const question = QUESTIONS[index];

    const start = () => {
        const now = performance.now();
        lapStart.current = now;
        setLaps([]);
        setShared(false);
        setStartedAt(now);
    };
    const pick = choice => {
        if (done || startedAt === null) return;
        const now = performance.now();
        setLaps(previous => [...previous, { ms: now - lapStart.current, right: choice === question.answer }]);
        lapStart.current = now;
    };
    const onKeyDown = event => {
        const choice = '1234'.indexOf(event.key);
        if (choice >= 0 && startedAt !== null && !done) { event.preventDefault(); pick(choice); }
    };

    const total = laps.reduce((sum, lap) => sum + lap.ms, 0);
    const score = laps.filter(lap => lap.right).length;
    const shareResult = async () => {
        const text = copy.shareText(score, QUESTIONS.length, seconds(total));
        try {
            if (navigator.share) {
                await navigator.share({ title: 'FocusED Split sprint', text });
                return;
            }
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
                setShared(true);
            }
        } catch {
            // User cancelled share dialog or clipboard access was denied.
        }
    };

    return (
        <section id="split" className={styles.section} aria-labelledby="split-title">
            <div className={styles.inner}>
                <header className={styles.intro}>
                    <p className={styles.mark}><span aria-hidden="true" />SPLIT</p>
                    <h2 id="split-title">{copy.title}</h2>
                    <p>{copy.description}</p>
                    <a href={SPLIT_URL} target="_blank" rel="noopener noreferrer">{copy.open}</a>
                </header>

                <div className={styles.panel} onKeyDown={onKeyDown} tabIndex={-1} id="split-panel">
                    <div className={styles.timer} aria-hidden="true">
                        {startedAt === null ? '0.0' : done ? seconds(total) : <Clock key={startedAt} startedAt={startedAt} />}<small>s</small>
                    </div>
                    <ol className={styles.laps} aria-label={copy.laps}>
                        {QUESTIONS.map((item, i) => (
                            <li key={item.q} data-state={laps[i] ? (laps[i].right ? 'right' : 'wrong') : i === index && startedAt !== null ? 'now' : 'next'}>
                                {laps[i] ? <>{seconds(laps[i].ms)}<span className={styles.hidden}> {laps[i].right ? copy.right : copy.wrong}</span></> : i + 1}
                            </li>
                        ))}
                    </ol>

                    {startedAt === null ? (
                        <button type="button" className={styles.start} onClick={() => { start(); document.getElementById('split-panel')?.focus(); }}>{copy.start}</button>
                    ) : done ? (
                        <div className={styles.result} role="status">
                            <p>{copy.result(score, QUESTIONS.length, seconds(total))}</p>
                            <a className={styles.start} href={SPLIT_URL} target="_blank" rel="noopener noreferrer">{copy.keepGoing}</a>
                            <div className={styles.resultActions}>
                                <button type="button" className={styles.again} onClick={shareResult}>{shared ? copy.copied : copy.share}</button>
                                <button type="button" className={styles.again} onClick={start}>{copy.again}</button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <p className={styles.question} aria-live="polite">{question.q}</p>
                            <div className={styles.choices}>
                                {question.choices.map((choice, i) => (
                                    <button type="button" key={choice} onClick={() => pick(i)}><kbd>{i + 1}</kbd>{choice}</button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
