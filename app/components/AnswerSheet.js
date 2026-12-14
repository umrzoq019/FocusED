'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { quickQuestions } from '../../content/quick-questions.mjs';
import { quickQuestionCopy } from '../lib/quick-question-copy.mjs';
import { homeIdentityCopy } from '../lib/home-identity-copy.mjs';
import { dailyIndex, isCorrectChoice, nextIndex } from '../lib/quick-question.mjs';
import { ArrowRight } from './AppIcons';
import styles from './answer-sheet.module.css';

const LETTERS = 'ABCD';

/* Hand-drawn marks. They are decorative: the verdict is always written out in words as well. */
function PenCircle() {
    return <svg className={styles.penCircle} viewBox="0 0 120 48" aria-hidden="true" focusable="false" preserveAspectRatio="none">
        <path d="M8 26C8 12 40 5 66 6c28 1 48 8 47 20-1 13-32 18-60 17C25 42 5 37 9 22c3-9 18-14 36-15" pathLength="1" />
    </svg>;
}
function PenTick() {
    return <svg className={styles.penMark} viewBox="0 0 40 32" aria-hidden="true" focusable="false"><path d="M4 18c5 3 8 7 10 10 5-11 12-19 22-25" pathLength="1" /></svg>;
}
function PenCross() {
    return <svg className={styles.penMark} viewBox="0 0 40 32" aria-hidden="true" focusable="false"><path d="M8 6c8 7 16 14 24 21M31 5C23 13 15 20 8 27" pathLength="1" /></svg>;
}

/** The day's SAT Math question as a marked answer sheet. Visitors need no account and nothing is saved or sent. */
export default function AnswerSheet({ initialIndex = null }) {
    const { language } = useLanguage();
    const copy = quickQuestionCopy[language] || quickQuestionCopy.en;
    const sheet = homeIdentityCopy[language] || homeIdentityCopy.en;
    const [index, setIndex] = useState(initialIndex);
    const [picked, setPicked] = useState(null);
    // The server renders the day's question; the browser only corrects a cached page that is a day behind.
    useEffect(() => setIndex(current => current === null || current !== initialIndex ? dailyIndex(quickQuestions.length) : current), [initialIndex]);
    const question = index === null ? null : quickQuestions[index];
    const answered = picked !== null;
    const right = answered && isCorrectChoice(question, picked);
    return <article className={styles.sheet} aria-labelledby="answer-sheet-title">
        <header className={styles.head}>
            <div>
                <h2 id="answer-sheet-title" className={styles.title}>{sheet.sheetLabel}</h2>
                {question && <p className={styles.meta}>SAT Math · {question.domain}</p>}
            </div>
            <div className={styles.markBox} data-state={!answered ? 'open' : right ? 'right' : 'wrong'}>
                <span className={styles.markLabel}>{sheet.sheetMark}</span>
                <span className={styles.markValue}>{!answered ? '/ 1' : right ? '1 / 1' : '0 / 1'}</span>
            </div>
        </header>
        <div className={styles.body} aria-live="polite">
            {!question ? <p className={styles.quiet}>{copy.loading}</p> : <>
                <p className={styles.prompt} id="answer-sheet-prompt" lang="en">{question.prompt}</p>
                <div role="group" aria-labelledby="answer-sheet-prompt" className={styles.options} lang="en">
                    {question.options.map((option, optionIndex) => {
                        const isAnswer = option === question.answer;
                        const isPicked = option === picked;
                        const state = !answered ? undefined : isAnswer ? 'answer' : isPicked ? 'wrong' : 'other';
                        return <button key={option} type="button" className={styles.option} data-state={state} data-picked={isPicked || undefined}
                            disabled={answered} aria-pressed={isPicked} onClick={() => setPicked(option)}>
                            <span className={styles.bubble} aria-hidden="true">{LETTERS[optionIndex]}</span>
                            <span className={styles.optionText}>{option}</span>
                            {answered && isAnswer && <PenCircle />}
                            {answered && isPicked && (right ? <PenTick /> : <PenCross />)}
                        </button>;
                    })}
                </div>
                {answered ? <div className={styles.result}>
                    <p className={right ? styles.verdictRight : styles.verdictWrong}>{right ? copy.correct : `${copy.wrong} ${question.answer}.`}</p>
                    <p className={styles.explanation} lang="en">{question.explanation}</p>
                    <div className={styles.actions}>
                        <Link className={styles.primary} href="/mock-exams/sat">{copy.practice}<ArrowRight size={17} /></Link>
                        <button type="button" className={styles.secondary} onClick={() => { setPicked(null); setIndex(nextIndex(index, quickQuestions.length)); }}>{copy.another}</button>
                    </div>
                </div> : <p className={styles.quiet}><strong>{copy.choose}</strong><span>{sheet.sheetFoot}</span></p>}
            </>}
        </div>
    </article>;
}
