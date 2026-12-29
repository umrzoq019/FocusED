'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { filterTopics, topicGroups, topicMarks } from '../lib/topicals.mjs';
import styles from './topicals.module.css';

const letters = ['A', 'B', 'C', 'D'];
const partLetter = index => String.fromCharCode(97 + index);
const Code = ({ children }) => children ? <pre className={styles.code}><code>{children}</code></pre> : null;

export function TopicalWorksheet({ course, topics, paper, scheme }) {
    return <section className={styles.sheet}>
        <h1>{course.sheetTitle} · {course.papers[paper].sheet}</h1>
        <p>FocusED {scheme ? 'mark scheme' : 'worksheet'} · Original topical practice</p>
        {topics.map(topic => <article key={topic.id}>
            <h2>{topic.title}</h2>
            {paper === '1' ? <ol>{topic.mcq.map(question => <li key={question.id}>
                {question.prompt} [1]
                <Code>{question.code}</Code>
                {scheme ? <p><strong>{letters[question.answer]}</strong> · {question.explanation}</p> :
                    <ol type="A">{question.options.map(choice => <li key={choice}>{choice}</li>)}</ol>}
            </li>)}</ol> : <>
                <p>{topic.structured.setup}</p>
                <Code>{topic.structured.code}</Code>
                <ol type="a">{topic.structured.parts.map(part => <li key={part.question}>
                    {part.question} [{part.points.length}]
                    {scheme ? <ul>{part.points.map(point => <li key={point}>{point} [1]</li>)}</ul> : <div className={styles.answerLines} />}
                </li>)}</ol>
            </>}
        </article>)}
    </section>;
}

export default function TopicalPractice({ course }) {
    const { isAuthenticated, loading } = useAuth();
    const [query, setQuery] = useState('');
    const [topicId, setTopicId] = useState('');
    const [paper, setPaper] = useState('1');
    const [printVersion, setPrintVersion] = useState('questions');
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const requested = new URLSearchParams(window.location.search).get('topic');
        if (requested && course.topics.some(topic => topic.id === requested)) {
            setTopicId(requested);
        }
    }, [course.topics]);
    const [choices, setChoices] = useState({});
    const [checked, setChecked] = useState({});
    const [work, setWork] = useState({});
    const [shown, setShown] = useState({});
    const [earned, setEarned] = useState({});
    const topics = filterTopics(course.topics, query, topicId);
    const visibleQuestions = topics.flatMap(topic => topic.mcq);
    const checkedQuestions = visibleQuestions.filter(question => Object.hasOwn(checked, question.id));
    const correct = checkedQuestions.filter(question => checked[question.id] === question.answer).length;
    const reviewedTopics = topics.filter(topic => shown[topic.id]);
    const possible = reviewedTopics.reduce((sum, topic) => sum + topicMarks(topic), 0);
    const marked = reviewedTopics.reduce((sum, topic) => sum + Object.values(earned[topic.id] || {}).filter(Boolean).length, 0);
    const reviewed = Object.keys(checked).length > 0 || Object.values(shown).some(Boolean);
    const groups = topicGroups(topics);
    const allGroups = topicGroups(course.topics);

    const renderTopic = topic => <section key={topic.id} className={styles.topic} aria-labelledby={topic.id + '-title'}>
        <h2 id={topic.id + '-title'}>{topic.title}</h2>
        <p>{topic.intro}</p>
        {paper === '1' ? topic.mcq.map((question, index) => {
            const isChecked = Object.hasOwn(checked, question.id);
            return <article key={question.id} className={styles.card}>
                <fieldset>
                    <legend><strong>{index + 1}.</strong> {question.prompt} <span>[1]</span></legend>
                    <Code>{question.code}</Code>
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
                {isChecked && <div className={styles.feedback} role="status">
                    <strong>{checked[question.id] === question.answer ? 'Correct' : `Correct answer: ${letters[question.answer]}`}</strong>
                    <p>{question.explanation}</p>
                </div>}
            </article>;
        }) : <article className={styles.card}>
            <p>{topic.structured.setup}</p>
            <Code>{topic.structured.code}</Code>
            {topic.structured.parts.map((part, index) => {
                const key = `${topic.id}:${index}`;
                return <section key={key} className={styles.part}>
                    <label>
                        <strong>({partLetter(index)})</strong> {part.question} [{part.points.length}]
                        <textarea rows={course.answerRows || 2} maxLength={3000} value={work[key] || ''} spellCheck={course.spellCheck ?? true} onChange={event =>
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
    </section>;

    return <div className={styles.page} lang="en">
        <div className={styles.screen}>
            <nav aria-label="Practice navigation" className={styles.links}><Link href="/mock-exams">All exam practice</Link><Link href={course.courseHref}>{course.courseLabel}</Link></nav>
            <header className={styles.header}>
                <h1>{course.heading}</h1>
                <p>{course.summary}</p>
            </header>

            <section className={styles.controls} aria-label="Find and print questions">
                <label>Search topics<input type="search" placeholder={course.searchPlaceholder} value={query} onChange={event => setQuery(event.target.value)} /></label>
                <label>Topic<select value={topicId} onChange={event => setTopicId(event.target.value)}>
                    <option value="">All topics</option>
                    {allGroups.map(group => group.label
                        ? <optgroup key={group.label} label={group.label}>{group.topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>)}</optgroup>
                        : group.topics.map(topic => <option key={topic.id} value={topic.id}>{topic.title}</option>))}
                </select></label>
                <label>Paper<select value={paper} onChange={event => setPaper(event.target.value)}>
                    <option value="1">{course.papers[1].label}</option>
                    <option value="2">{course.papers[2].label}</option>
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
            {groups.map(group => group.label && allGroups.length > 1
                ? <div key={group.label}><h2 className={styles.level}>{group.label}</h2>{group.topics.map(renderTopic)}</div>
                : group.topics.map(renderTopic))}
            {!loading && !isAuthenticated && reviewed && <aside className={styles.account}>
                <h2>Build on this practice with a FocusED account</h2>
                <p>Enrol in courses to keep lesson progress and access their flashcards. Your answers and self-marks here stay in this tab until you leave or reload.</p>
                <div className={styles.links}><Link className={styles.primary} href={'/register?next=' + encodeURIComponent(course.courseHref)}>Create a free account</Link>
                    <Link href={'/login?next=' + encodeURIComponent(course.courseHref)}>Sign in</Link></div>
            </aside>}
            <footer className={styles.footer}>
                <p>{course.footer}</p>
                <div className={styles.links}><a href={course.syllabus}>{course.syllabusLabel || 'Cambridge syllabus (2025–2027)'}</a><a href={course.officialPapers}>Official past papers and mark schemes</a></div>
            </footer>
        </div>
        {topics.length > 0 && <TopicalWorksheet course={course} topics={topics} paper={paper} scheme={printVersion === 'scheme'} />}
    </div>;
}
