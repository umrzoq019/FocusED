'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { changeMockAttempt, createMockAttempt, finishMockAttempt, mockResults, mockSecondsRemaining } from '../../lib/mock-exam.mjs';
import { mockAttemptStorageKey, mockExamRevision, restoreMockAttempt, serializeMockAttempt } from '../../lib/mock-attempt-storage.mjs';
import { objectiveReportItems } from '../../lib/practice-report.mjs';
import { assessmentTopics, assessmentTracks, buildAssessmentExam, UZBEKISTAN_PRACTICE } from '../../lib/uzbekistan-assessments.mjs';
import PracticeReportButton from '../report/PracticeReportButton';
import AssessmentHeader, { useAssessmentLanguage } from './AssessmentHeader';
import styles from './assessment.module.css';

const letters = ['A', 'B', 'C', 'D'];
const optionText = (option, locale) => typeof option === 'string' ? option : option[locale];
const timeText = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');

function Clock({ deadline, label, onExpire }) {
    const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    useEffect(() => {
        const timer = { mode: 'timed', deadline };
        const tick = () => {
            const remaining = mockSecondsRemaining(timer);
            setSeconds(remaining);
            if (remaining === 0) onExpire();
        };
        const interval = setInterval(tick, 500);
        tick();
        return () => clearInterval(interval);
    }, [deadline, onExpire]);
    return <span className={styles.clock} role="timer" aria-label={label} data-urgent={seconds <= 60}>{timeText(seconds)}</span>;
}

function AnswerReview({ bank, answers, locale, copy }) {
    return <section className={styles.review} aria-labelledby="review-title">
        <h2 id="review-title">{copy.review}</h2>
        {bank.questions.map(({ id, prompt, options, correct, explanation }, index) => {
            const picked = letters.indexOf(answers[id]);
            const mark = picked < 0 ? '—' : picked === correct ? '✓' : '×';
            return <details key={id}>
                <summary><span aria-hidden="true">{mark}</span> {index + 1}. {prompt[locale]}</summary>
                <div>
                    <p>{copy.answer} · {picked < 0 ? copy.blank : optionText(options[picked], locale)}</p>
                    <p><strong>{copy.correct} · {optionText(options[correct], locale)}</strong></p>
                    <p>{explanation[locale]}</p>
                </div>
            </details>;
        })}
    </section>;
}

function Session({ grade, bank, actor }) {
    const { locale, copy } = useAssessmentLanguage();
    const exam = useMemo(() => buildAssessmentExam(grade, bank), [grade, bank]);
    const key = mockAttemptStorageKey(actor, exam);
    const revision = useMemo(() => mockExamRevision(bank), [bank]);
    const [attempt, setAttempt] = useState(undefined);
    const [storageFailed, setStorageFailed] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const questionHeading = useRef(null);
    const resultHeading = useRef(null);
    const confirmHeading = useRef(null);
    const finishButton = useRef(null);
    const startButton = useRef(null);
    const focusStart = useRef(false);

    useEffect(() => {
        let restored = null;
        try { restored = restoreMockAttempt(sessionStorage.getItem(key), exam, Date.now(), revision); }
        catch { setStorageFailed(true); }
        setAttempt(restored);
    }, [key, exam, revision]);

    useEffect(() => {
        if (!attempt) return;
        try { sessionStorage.setItem(key, serializeMockAttempt(exam, attempt, Date.now(), revision)); }
        catch { setStorageFailed(true); }
    }, [key, exam, attempt, revision]);

    const active = attempt?.status === 'active';
    const index = attempt?.index;
    const finished = attempt?.status === 'review';
    useEffect(() => { if (active) questionHeading.current?.focus(); }, [active, index]);
    useEffect(() => { if (confirm) confirmHeading.current?.focus(); }, [confirm]);
    useEffect(() => { if (finished) resultHeading.current?.focus(); }, [finished]);
    useEffect(() => {
        if (attempt === null && focusStart.current) {
            focusStart.current = false;
            startButton.current?.focus();
        }
    }, [attempt]);

    const complete = useCallback(() => {
        setConfirm(false);
        setAttempt(current => finishMockAttempt(current));
    }, []);

    function update(patch) { setAttempt(current => changeMockAttempt(current, patch)); }
    function restart() {
        try { sessionStorage.removeItem(key); } catch { setStorageFailed(true); }
        focusStart.current = true;
        setAttempt(null);
    }

    if (attempt === undefined) return <p role="status">{copy.ready}</p>;
    const result = attempt && mockResults(exam, attempt);
    const question = bank.questions[index];
    const letter = attempt?.answers[question?.id];

    return <>
        {storageFailed && <p className={styles.notice} role="status">{copy.draftError}</p>}
        {!attempt && <section className={styles.about}>
            <p className={styles.meta}>{copy.details(bank.questions.length, bank.minutes)}</p>
            <p>{copy.privacy}</p>
            <p>{copy.scope}</p>
            <div className={styles.actions}>
                <button className="btn btn-primary" type="button" ref={startButton} onClick={() => setAttempt(createMockAttempt(exam, 'timed'))}>{copy.start}</button>
                <button className="btn btn-outline" type="button" onClick={() => setAttempt(createMockAttempt(exam, 'untimed'))}>{copy.untimed}</button>
            </div>
        </section>}
        {active && <section className={styles.room} aria-labelledby="question-title">
            <div className={styles.status}>
                <span>{copy.position(index + 1, result.total)} · {copy.answered(result.answered, result.total)}</span>
                {attempt.deadline ? <Clock deadline={attempt.deadline} label={copy.timer} onExpire={complete} /> : <span>{copy.noTimer}</span>}
            </div>
            <progress value={result.answered} max={result.total} aria-label={copy.answered(result.answered, result.total)} />
            <h2 id="question-title" tabIndex={-1} ref={questionHeading}>{question.prompt[locale]}</h2>
            <div className={styles.options} role="radiogroup" aria-labelledby="question-title">
                {question.options.map((option, i) => <label className={styles.option} key={letters[i]}>
                    <input type="radio" name={question.id} value={letters[i]} checked={letter === letters[i]} onChange={event => {
                        const choice = event.target.value;
                        update(current => ({ ...current, answers: { ...current.answers, [question.id]: choice } }));
                    }} />
                    <span lang={question.domain === 'english' ? 'en' : undefined}>{optionText(option, locale)}</span>
                </label>)}
            </div>
            <div className={styles.actions}>
                <button className="btn btn-outline" type="button" disabled={index === 0 || confirm} onClick={() => update(current => ({ ...current, index: index - 1 }))}>{copy.previous}</button>
                {index + 1 < result.total && <button className="btn btn-primary" type="button" disabled={confirm} onClick={() => update(current => ({ ...current, index: index + 1 }))}>{copy.next}</button>}
                <button className={'btn ' + (index + 1 === result.total ? 'btn-primary' : 'btn-outline')} type="button" ref={finishButton} onClick={() => setConfirm(true)}>{copy.submit}</button>
            </div>
            {confirm && <div className={styles.confirm} role="region" aria-labelledby="submit-title">
                <h3 id="submit-title" tabIndex={-1} ref={confirmHeading}>{copy.confirm}</h3>
                <p>{copy.remaining(result.unanswered)}</p>
                <div className={styles.actions}>
                    <button className="btn btn-primary" type="button" onClick={complete}>{copy.finish}</button>
                    <button className="btn btn-outline" type="button" onClick={() => { setConfirm(false); finishButton.current?.focus(); }}>{copy.cancel}</button>
                </div>
            </div>}
        </section>}
        {finished && <>
            <section className={styles.room} aria-labelledby="result-title">
                <h2 id="result-title" tabIndex={-1} ref={resultHeading}>{copy.completed}</h2>
                <p className={styles.score}>{copy.score(result.correct, result.total)}</p>
                {attempt.reason === 'expired' && <p>{copy.expired}</p>}
                <p>{copy.answered(result.answered, result.total)}</p>
                <h3>{copy.topics}</h3>
                <dl className={styles.topics}>{Object.entries(result.byDomain).map(([domain, score]) => <div key={domain}>
                    <dt>{assessmentTopics[domain][locale]}</dt><dd>{score.correct} / {score.total}</dd>
                </div>)}</dl>
                <div className={styles.actions}>
                    <PracticeReportButton actor={actor} title={exam.title} assessmentGrade={grade} finishedAt={attempt.endedAt}
                        getItems={() => objectiveReportItems(exam, attempt.answers)} />
                    <button className="btn btn-outline" type="button" onClick={restart}>{copy.retry}</button>
                </div>
            </section>
            <AnswerReview bank={bank} answers={attempt.answers} locale={locale} copy={copy} />
            {grade === '7' && <aside className={styles.about}>
                <h2>{copy.interests}</h2><p>{copy.reflection}</p>
                <ul>{copy.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ul>
            </aside>}
        </>}
    </>;
}

export default function AssessmentRoom({ grade, bank }) {
    const { locale, copy } = useAssessmentLanguage();
    const { user, loading } = useAuth();
    const actor = user?.id || 'guest';
    const track = assessmentTracks[grade];
    return <div className={styles.page} lang={locale}>
        <AssessmentHeader title={track.title[locale]} description={track.description[locale]}>
            <Link href={UZBEKISTAN_PRACTICE}>← {copy.home}</Link>
        </AssessmentHeader>
        {loading ? <p role="status">{copy.ready}</p> : <Session key={grade + ':' + actor} actor={actor} bank={bank} grade={grade} />}
    </div>;
}
