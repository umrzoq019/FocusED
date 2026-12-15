'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { quickQuestions } from '../../content/quick-questions.mjs';
import { quickQuestionCopy } from '../lib/quick-question-copy.mjs';
import { dailyIndex, isCorrectChoice, nextIndex } from '../lib/quick-question.mjs';
import { ArrowRight } from './AppIcons';
import AskFocusedAI from './AskFocusedAI';
import styles from './quick-question.module.css';

/** A one-question try-out for visitors who have not decided to sign up yet. Nothing is saved or sent. */
export default function QuickQuestion({ initialIndex = null }) {
    const { language } = useLanguage();
    const copy = quickQuestionCopy[language] || quickQuestionCopy.en;
    const [index, setIndex] = useState(initialIndex);
    const [picked, setPicked] = useState(null);
    // The server picks the day's question so it is in the first paint. The browser only corrects it when the
    // cached page is a day behind, or when the page was rendered without one.
    useEffect(() => setIndex(current => current === null || current !== initialIndex ? dailyIndex(quickQuestions.length) : current), [initialIndex]);
    const question = index === null ? null : quickQuestions[index];
    const answered = picked !== null;
    const right = answered && isCorrectChoice(question, picked);
    return <section className={styles.section} aria-labelledby="quick-question-title">
        <div className={styles.inner}>
            <div className={styles.copy}>
                <p className={styles.label}>{copy.label}</p>
                <h2 id="quick-question-title">{copy.title}</h2>
                <p>{copy.description}</p>
            </div>
            <div className={styles.card} aria-live="polite">
                {!question ? <p className={styles.loading}>{copy.loading}</p> : <>
                    <p className={styles.meta}>{copy.question} · {question.domain}</p>
                    <p className={styles.prompt} id="quick-question-prompt" lang="en">{question.prompt}</p>
                    <div role="group" aria-labelledby="quick-question-prompt" className={styles.options} lang="en">
                        {question.options.map((option, optionIndex) => {
                            const state = !answered ? '' : option === question.answer ? styles.right : option === picked ? styles.wrong : '';
                            return <button key={option} type="button" className={[styles.option, state].join(' ')} disabled={answered} aria-pressed={picked === option} onClick={() => setPicked(option)}>
                                <span className={styles.letter} aria-hidden="true">{'ABCD'[optionIndex]}</span><span>{option}</span>
                            </button>;
                        })}
                    </div>
                    {answered ? <div className={styles.result}>
                        <p className={right ? styles.verdictRight : styles.verdictWrong}><strong>{right ? copy.correct : `${copy.wrong} ${question.answer}.`}</strong></p>
                        <p lang="en">{question.explanation}</p>
                        <AskFocusedAI context={{ exam: 'SAT', subject: question.domain, label: copy.question, prompt: question.prompt, options: question.options, selected: picked, correct: question.answer, explanation: question.explanation }} />
                        <div className={styles.actions}>
                            <button type="button" className={styles.secondary} onClick={() => { setPicked(null); setIndex(nextIndex(index, quickQuestions.length)); }}>{copy.another}</button>
                            <Link className={styles.primary} href="/mock-exams/sat">{copy.practice}<ArrowRight size={17} /></Link>
                        </div>
                    </div> : <p className={styles.hint}>{copy.choose}</p>}
                </>}
            </div>
        </div>
    </section>;
}
