'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { dailyIndex, dayNumber, isCorrectChoice } from '../lib/quick-question.mjs';
import { dailyTrack } from '../lib/daily-pools.mjs';
import { readGoal } from '../lib/study-goal.mjs';
import { answerDaily, dailyView, readDaily, saveDaily } from '../lib/daily-question.mjs';
import AskFocusedAI from './AskFocusedAI';
import styles from './DailyQuestion.module.css';

const COPY = {
    en: { title: 'Daily question', streak: n => `${n}-day streak`, start: 'Answer today to start a streak', right: 'Correct.', wrong: a => `Not quite. The answer is ${a}.`, back: 'A new question opens tomorrow.', more: 'More SAT practice' },
    uz: { title: 'Kunlik savol', streak: n => `${n} kunlik seriya`, start: 'Seriyani boshlash uchun bugun javob bering', right: 'To‘g‘ri.', wrong: a => `Unchalik emas. Javob: ${a}.`, back: 'Ertaga yangi savol ochiladi.', more: 'Ko‘proq SAT mashqi' },
    ru: { title: 'Вопрос дня', streak: n => `Серия: ${n} дн.`, start: 'Ответьте сегодня, чтобы начать серию', right: 'Верно.', wrong: a => `Не совсем. Ответ: ${a}.`, back: 'Новый вопрос откроется завтра.', more: 'Больше практики SAT' },
};

/** One question a day on the student dashboard, from the bank for their exam goal, with a streak kept on this browser. */
export default function DailyQuestion() {
    const { user } = useAuth();
    const { language } = useLanguage();
    const copy = COPY[language] || COPY.en;
    const actor = user?.id || '';
    const [state, setState] = useState(null);
    const [daily, setDaily] = useState(null);
    useEffect(() => { setState(actor ? readDaily(window.localStorage, actor) : null); }, [actor]);
    // The question follows the exam goal; changing the goal elsewhere on the page updates it.
    useEffect(() => {
        if (!actor) return;
        let live = true;
        const load = () => {
            let exam = '';
            try { exam = readGoal(window.localStorage, actor)?.exam || ''; } catch { exam = ''; }
            const track = dailyTrack(exam, dayNumber(Date.now()));
            track.load().then(questions => { if (live && questions.length) setDaily({ track, question: questions[dailyIndex(questions.length)] }); }, () => {});
        };
        load();
        window.addEventListener('focused:goal-saved', load);
        return () => { live = false; window.removeEventListener('focused:goal-saved', load); };
    }, [actor]);
    if (!actor || !state || !daily) return null;
    const { track, question } = daily;
    const view = dailyView(state, Date.now(), question.id);
    const pick = option => {
        const next = answerDaily(state, option, Date.now(), question.id);
        setState(next); saveDaily(window.localStorage, actor, next);
    };
    const right = view.answeredToday && isCorrectChoice(question, view.picked);
    return <section className={styles.card} aria-labelledby="daily-question-title">
        <header><h2 id="daily-question-title">{copy.title}</h2><span className={styles.streak} data-active={view.streak > 0 || undefined}>{view.streak > 0 ? copy.streak(view.streak) : copy.start}</span></header>
        <p className={styles.meta}>{track.subject} · {question.domain}</p>
        {question.text && <blockquote className={styles.passage} lang={track.lang}>{question.text}</blockquote>}
        <p className={styles.prompt} id="daily-question-prompt" lang={track.lang}>{question.prompt}</p>
        <div className={styles.options} role="group" aria-labelledby="daily-question-prompt" lang={track.lang}>
            {question.options.map((option, index) => {
                const state = !view.answeredToday ? '' : option === question.answer ? 'right' : option === view.picked ? 'wrong' : '';
                return <button key={option} type="button" disabled={view.answeredToday} aria-pressed={view.picked === option} data-state={state || undefined} onClick={() => pick(option)}><span aria-hidden="true">{'ABCD'[index]}</span>{option}</button>;
            })}
        </div>
        {view.answeredToday && <div className={styles.result} aria-live="polite">
            <p><strong>{right ? copy.right : copy.wrong(question.answer)}</strong> <span lang={track.lang}>{question.explanation}</span></p>
            <div className={styles.actions}>
                <AskFocusedAI compact context={{ exam: track.aiExam, subject: track.subject, topic: question.domain, label: copy.title, passage: question.text || undefined, prompt: question.prompt, options: question.options, selected: view.picked, correct: question.answer, explanation: question.explanation }} />
                <Link href={track.moreHref}>{track.key.startsWith('sat') ? copy.more : track.moreLabel}</Link>
            </div>
            <p className={styles.back}>{copy.back}</p>
        </div>}
    </section>;
}
