'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { ATLAS_EXAMS } from '../../content/knowledge-atlas.mjs';
import { readMistakes } from '../lib/mistake-log.mjs';
import { dueRecallCount } from '../lib/next-practice.mjs';
import { readPracticeRecall } from '../lib/practice-recall.mjs';
import { DEFAULT_MINUTES, MINUTE_OPTIONS, goalDaysLeft, readDone, readGoal, readWeek, saveDone, saveGoal, todayPlan } from '../lib/study-goal.mjs';
import { TODAY_COPY } from '../lib/today-plan-copy.mjs';
import styles from './today-plan.module.css';

const examLabel = id => ATLAS_EXAMS.find(exam => exam.id === id)?.label || id;
const fill = (template, values) => Object.entries(values).reduce((text, [key, value]) => text.replaceAll('{' + key + '}', value), template);
const LOCALES = { uz: 'uz-UZ', ru: 'ru-RU', ko: 'ko-KR', zh: 'zh-CN', en: 'en-GB' };

/** The learner's plan for today, built from their exam goal. With no goal yet it asks for one. Saved in this browser. */
export default function TodayPlan() {
    const { user, loading } = useAuth();
    const { language } = useLanguage();
    const copy = TODAY_COPY[language] || TODAY_COPY.en;
    const actor = loading ? null : user?.id || null;
    const [state, setState] = useState(null);
    const [editing, setEditing] = useState(false);
    const [step, setStep] = useState(1);
    useEffect(() => { if (step === 2) document.getElementById('today-title')?.focus(); }, [step]);
    const [draft, setDraft] = useState({ exam: '', date: '', minutes: DEFAULT_MINUTES });
    useEffect(() => {
        if (!actor) return;
        try {
            const storage = window.localStorage;
            const goal = readGoal(storage, actor);
            const reviewCount = readMistakes(storage, actor).length + dueRecallCount(readPracticeRecall(storage, actor));
            setState({ goal, reviewCount, done: readDone(storage, actor), week: readWeek(storage, actor) });
            if (goal) setDraft(goal);
        } catch { setState({ goal: null, reviewCount: 0, done: [], week: [], blocked: true }); }
    }, [actor]);
    if (!state) return null;

    function submit(event) {
        event.preventDefault();
        if (!draft.exam) return;
        let goal = null;
        try { goal = saveGoal(window.localStorage, actor, draft); } catch { goal = null; }
        if (!goal) return;
        setState(value => ({ ...value, goal }));
        setEditing(false);
        window.dispatchEvent(new CustomEvent('focused:goal-saved'));
    }
    function toggle(key) {
        const done = state.done.includes(key) ? state.done.filter(item => item !== key) : [...state.done, key];
        try { saveDone(window.localStorage, actor, done); } catch { /* storage blocked: keep it for this visit */ }
        setState(value => ({ ...value, done, week: value.week.map(day => day.today ? { ...day, count: done.length } : day) }));
    }

    const { goal } = state;
    if (!goal || editing) {
        // First run: two short steps (exam, then date and time) so a new student is not met
        // with a long form. Changing an existing goal shows both on one card.
        const firstRun = !goal, showExam = !firstRun || step === 1, showWhen = !firstRun || step === 2;
        const advance = event => { event.preventDefault(); if (draft.exam) setStep(2); };
        return <section className={styles.today} aria-labelledby="today-title">
            <form className={styles.setup} onSubmit={firstRun && step === 1 ? advance : submit}>
                {firstRun && <p className={styles.stepCount}>{fill(copy.step, { n: step })}</p>}
                <h2 id="today-title" tabIndex={-1}>{firstRun && step === 2 ? copy.whenTitle : copy.setupTitle}</h2>
                <p>{firstRun && step === 2 ? copy.whenDetail : copy.setupDetail}</p>
                {showExam && <fieldset className={styles.exams}>
                    <legend>{copy.exam}</legend>
                    {ATLAS_EXAMS.map(exam => <label key={exam.id}><input type="radio" name="goal-exam" value={exam.id} checked={draft.exam === exam.id} onChange={() => setDraft(value => ({ ...value, exam: exam.id }))} /><span>{exam.label}</span></label>)}
                </fieldset>}
                {showWhen && <div className={styles.fields}>
                    <label>{copy.date}<input type="date" value={draft.date} onChange={event => setDraft(value => ({ ...value, date: event.target.value }))} /></label>
                    <label>{copy.minutes}<select value={draft.minutes} onChange={event => setDraft(value => ({ ...value, minutes: Number(event.target.value) }))}>{MINUTE_OPTIONS.map(n => <option key={n} value={n}>{fill(copy.minuteValue, { n })}</option>)}</select></label>
                </div>}
                <div className={styles.actions}>
                    {firstRun && step === 1 ? <button type="submit" className="btn btn-primary" disabled={!draft.exam}>{copy.next}</button> : <button type="submit" className="btn btn-primary" disabled={!draft.exam}>{copy.save}</button>}
                    {firstRun && step === 2 && <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>{copy.back}</button>}
                    {goal && <button type="button" className="btn btn-outline" onClick={() => { setDraft(goal); setEditing(false); }}>{copy.cancel}</button>}
                </div>
            </form>
        </section>;
    }

    const exam = examLabel(goal.exam);
    const days = goalDaysLeft(goal);
    const steps = todayPlan(goal, { reviewCount: state.reviewCount });
    const finished = steps.every(step => state.done.includes(step.key));
    const countdown = days === null ? fill(copy.noDate, { exam }) : days < 0 ? fill(copy.past, { exam }) : days === 0 ? fill(copy.examToday, { exam }) : fill(days === 1 ? copy.oneDay : copy.daysLeft, { n: days, exam });
    const title = step => fill(copy[step.key], { concept: step.concept || '', exam, n: step.count });
    const detail = step => step.key === 'learn' ? step.detail : copy[step.key + 'Detail'];
    const dateLine = new Date().toLocaleDateString(LOCALES[language] || 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    return <section className={styles.today} aria-labelledby="today-title">
        <div className={styles.margin} aria-hidden="true">
            {days !== null && days > 0 ? <><strong>{days}</strong><span>{exam}</span></> : <span className={styles.exam}>{exam}</span>}
        </div>
        <div className={styles.sheet}>
            <div className={styles.head}>
                <div><h2 id="today-title">{copy.title}</h2><p>{dateLine} · {countdown}</p></div>
                <button type="button" className={styles.edit} onClick={() => setEditing(true)}>{copy.edit}</button>
            </div>
            <ol className={styles.steps}>{steps.map(step => {
                const done = state.done.includes(step.key);
                return <li key={step.key} data-done={done || undefined}>
                    <button type="button" className={styles.tick} aria-pressed={done} aria-label={copy.markDone + ': ' + title(step)} onClick={() => toggle(step.key)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                    </button>
                    <div className={styles.body}>
                        <h3>{title(step)}{step.lesson && <span className={styles.lesson}>{copy.lesson}</span>}</h3>
                        <p>{detail(step)}</p>
                    </div>
                    <span className={styles.minutes}>{fill(copy.minuteValue, { n: step.minutes })}</span>
                    <Link className={styles.open} href={step.href}>{copy.open}<span aria-hidden="true">→</span></Link>
                </li>;
            })}</ol>
            {state.week.length > 0 && <ol className={styles.week} aria-label={copy.week}>{state.week.map(day => {
                const name = day.day.toLocaleDateString(LOCALES[language] || 'en-GB', { weekday: 'short' });
                const full = day.count >= steps.length;
                return <li key={day.date} data-today={day.today || undefined} data-ahead={day.ahead || undefined} data-level={day.ahead ? undefined : full ? 'full' : day.count ? 'some' : 'none'}>
                    <span className={styles.dot} aria-hidden="true" />
                    <span>{name}</span>
                    <span className={styles.srOnly}>{day.ahead ? '' : fill(copy.weekDay, { n: Math.min(day.count, steps.length), total: steps.length })}</span>
                </li>;
            })}</ol>}
            <div className={styles.foot}>
                <p role="status">{finished ? copy.allDone : copy.saved}</p>
                <Link href={'/learn?exam=' + goal.exam + '#atlas'}>{fill(copy.atlas, { exam })}</Link>
            </div>
        </div>
    </section>;
}
