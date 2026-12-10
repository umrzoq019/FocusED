'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { filterPhysicsTopics, physicsTopics, PHYSICS_COURSE, PHYSICS_OFFICIAL_PAPERS, PHYSICS_SYLLABUS } from '../../../content/physics-9702-topicals.mjs';
import styles from './physics.module.css';

const letters = ['A', 'B', 'C', 'D'];
const partLetter = index => String.fromCharCode(97 + index);

export function PhysicsWorksheet({ topics, paper, scheme }) {
    return <section className={styles.sheet}>
        <h1>Cambridge AS Physics 9702 · Paper {paper} style</h1>
        <p>FocusED {scheme ? 'mark scheme' : 'worksheet'} · Original topical practice</p>
        {topics.map(topic => <article key={topic.id}>
            <h2>{topic.title}</h2>
            {paper === '1' ? <ol>{topic.mcq.map(question => <li key={question.id}>
                {question.prompt} [1]
                {scheme ? <p><strong>{letters[question.answer]}</strong> · {question.explanation}</p> :
                    <ol type="A">{question.options.map(choice => <li key={choice}>{choice}</li>)}</ol>}
            </li>)}</ol> : <>
                <p>{topic.structured.setup}</p>
                <ol type="a">{topic.structured.parts.map(part => <li key={part.question}>
                    {part.question} [{part.points.length}]
                    {scheme ? <ul>{part.points.map(point => <li key={point}>{point} [1]</li>)}</ul> : <div className={styles.answerLines} />}
                </li>)}</ol>
            </>}
        </article>)}
    </section>;
}

export default function PhysicsTopicals() {
    const { isAuthenticated, loading } = useAuth();
    const [query, setQuery] = useState('');
    const [topicId, setTopicId] = useState('');
    const [paper, setPaper] = useState('1');
    const [printVersion, setPrintVersion] = useState('questions');
    const [choices, setChoices] = useState({});
    const [checked, setChecked] = useState({});
    const [work, setWork] = useState({});
    const [shown, setShown] = useState({});
    const [earned, setEarned] = useState({});
    const topics = filterPhysicsTopics(query, topicId);
    const visibleQuestions = topics.flatMap(topic => topic.mcq);
    const checkedQuestions = visibleQuestions.filter(question => Object.hasOwn(checked, question.id));
    const correct = checkedQuestions.filter(question => checked[question.id] === question.answer).length;
    const reviewedTopics = topics.filter(topic => shown[topic.id]);
    const possible = reviewedTopics.reduce((sum, topic) => sum + topic.structured.parts.reduce((total, part) => total + part.points.length, 0), 0);
    const marked = reviewedTopics.reduce((sum, topic) => sum + Object.values(earned[topic.id] || {}).filter(Boolean).length, 0);
    const reviewed = Object.keys(checked).length > 0 || Object.values(shown).some(Boolean);

    return <div className={styles.page} lang="en">
        <div className={styles.screen}>
            <nav aria-label="Practice navigation" className={styles.links}><Link href="/mock-exams">All exam practice</Link><Link href={PHYSICS_COURSE}>Cambridge AS Physics lessons</Link></nav>
            <header className={styles.header}>
                <h1>Cambridge AS Physics topical practice</h1>
                <p>9702 · {physicsTopics.length} AS Physics topics. Choose Paper 1 for instant feedback or Paper 2 to mark your working.</p>
            </header>

            <section className={styles.controls} aria-label="Find and print questions">
                <label>Search topics<input type="search" placeholder="e.g. projectiles or impulse" value={query} onChange={event => setQuery(event.target.value)} /></label>
                <label>Topic<select value={topicId} onChange={event => setTopicId(event.target.value)}>
                    <option value="">All topics</option>
                    {physicsTopics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
                </select></label>
                <label>Paper<select value={paper} onChange={event => setPaper(event.target.value)}>
                    <option value="1">Paper 1 · Multiple choice</option>
                    <option value="2">Paper 2 · Structured questions</option>
                </select></label>
                <label>Print version<select value={printVersion} onChange={event => setPrintVersion(event.target.value)}>
                    <option value="questions">Questions only</option>
                    <option value="scheme">Worked mark scheme</option>
                </select></label>
                <button type="button" className={styles.button} disabled={!topics.length} onClick={() => window.print()}>Print selected topics</button>
            </section>

            <p className={styles.progress} role="status">
                {paper === '1'
                    ? `${checkedQuestions.length} of ${visibleQuestions.length} questions checked · ${correct} correct`
                    : `${reviewedTopics.length} of ${topics.length} schemes opened · ${marked} of ${possible} marks awarded in open schemes`}
            </p>
            {!topics.length && <p>Try a different search or choose All topics.</p>}
            {topics.map(topic => <section key={topic.id} className={styles.topic} aria-labelledby={topic.id + '-title'}>
                <h2 id={topic.id + '-title'}>{topic.title}</h2>
                <p>{topic.intro}</p>
                {paper === '1' ? topic.mcq.map((question, index) => {
                    const reviewed = Object.hasOwn(checked, question.id);
                    return <article key={question.id} className={styles.card}>
                        <fieldset>
                            <legend><strong>{index + 1}.</strong> {question.prompt} <span>[1]</span></legend>
                            {question.options.map((choice, position) => <label key={choice} className={styles.choice}>
                                <input type="radio" name={question.id} checked={choices[question.id] === position} onChange={() => {
                                    setChoices(value => ({ ...value, [question.id]: position }));
                                    setChecked(previous => {
                                        const next = { ...previous };
                                        delete next[question.id];
                                        return next;
                                    });
                                }} />
                                <span>{letters[position]}. {choice}</span>
                            </label>)}
                        </fieldset>
                        <button type="button" className={styles.button} disabled={choices[question.id] === undefined}
                            onClick={() => setChecked(value => ({ ...value, [question.id]: choices[question.id] }))}>Check answer</button>
                        {reviewed && <div className={styles.feedback} role="status">
                            <strong>{checked[question.id] === question.answer ? 'Correct' : `Correct answer: ${letters[question.answer]}`}</strong>
                            <p>{question.explanation}</p>
                        </div>}
                    </article>;
                }) : <article className={styles.card}>
                    <p>{topic.structured.setup}</p>
                    {topic.structured.parts.map((part, index) => {
                        const key = `${topic.id}:${index}`;
                        return <section key={key} className={styles.part}>
                            <label>
                                <strong>({partLetter(index)})</strong> {part.question} [{part.points.length}]
                                <textarea rows={2} maxLength={3000} value={work[key] || ''} onChange={event =>
                                    setWork(value => ({ ...value, [key]: event.target.value }))} />
                            </label>
                            {shown[topic.id] && <fieldset className={styles.markPoints}>
                                <legend>Award one mark for each point you included</legend>
                                {part.points.map((point, position) => {
                                    const pointKey = `${index}:${position}`;
                                    return <label key={point} className={styles.choice}>
                                        <input type="checkbox" checked={Boolean(earned[topic.id]?.[pointKey])} onChange={event => {
                                            const ticked = event.target.checked;
                                            setEarned(value => ({ ...value, [topic.id]: { ...value[topic.id], [pointKey]: ticked } }));
                                        }} />
                                        <span>{point}</span>
                                    </label>;
                                })}
                            </fieldset>}
                        </section>;
                    })}
                    <button className={styles.button} type="button" aria-expanded={Boolean(shown[topic.id])}
                        onClick={() => setShown(value => ({ ...value, [topic.id]: !value[topic.id] }))}>
                        {shown[topic.id] ? 'Hide mark scheme' : 'Show mark scheme'}
                    </button>
                </article>}
            </section>)}
            {!loading && !isAuthenticated && reviewed && <aside className={styles.account}>
                <h2>Build on this practice with a FocusED account</h2>
                <p>Enrol in courses to keep lesson progress and access their flashcards. Your answers and self-marks here stay in this tab until you leave or reload.</p>
                <div className={styles.links}><Link className={styles.primary} href={'/register?next=' + encodeURIComponent(PHYSICS_COURSE)}>Create a free account</Link>
                    <Link href={'/login?next=' + encodeURIComponent(PHYSICS_COURSE)}>Sign in</Link></div>
            </aside>}
            <footer className={styles.footer}>
                <p>Original FocusED questions for selected AS topics. Use Cambridge resources for the full syllabus and official papers.</p>
                <div className={styles.links}><a href={PHYSICS_SYLLABUS}>Cambridge syllabus (2025–2027)</a><a href={PHYSICS_OFFICIAL_PAPERS}>Official past papers and mark schemes</a></div>
            </footer>
        </div>
        {topics.length > 0 && <PhysicsWorksheet topics={topics} paper={paper} scheme={printVersion === 'scheme'} />}
    </div>;
}
