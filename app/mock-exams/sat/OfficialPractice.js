'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { drillHref } from '../../lib/sat-drill.mjs';
import { SAT_DOMAINS, SAT_SECTION_LABEL } from '../../lib/sat-study-links.mjs';
import { DOMAIN_RANGE, OFFICIAL_SAT_LINKS, analyseOfficialResult, checkOfficialResult, readOfficialResults, removeOfficialResult, saveOfficialResult, totalTrend } from '../../lib/official-sat-results.mjs';
import styles from './official-practice.module.css';

const LEVEL = { work: 'Work on this', review: 'Review', strong: 'Strong' };
const RESOURCES = [
    { href: OFFICIAL_SAT_LINKS.bluebook, title: 'Bluebook practice tests', text: 'Full-length adaptive tests written by College Board and scored like the real exam. Take them in the Bluebook app.', action: 'Open practice tests' },
    { href: OFFICIAL_SAT_LINKS.myPractice, title: 'My Practice score reports', text: 'After each Bluebook test, your report lists every question with its domain and whether you got it right.', action: 'Open My Practice' },
    { href: OFFICIAL_SAT_LINKS.questionBank, title: 'SAT Suite Question Bank', text: 'Official questions you can filter by section, domain, skill and difficulty. Use it to practise the domains flagged below.', action: 'Open the Question Bank' },
];
const emptyForm = () => ({ label: '', date: '', rw: '', math: '', domains: {} });
const prettyDate = iso => iso ? new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

function Analysis({ result, drills }) {
    const analysis = analyseOfficialResult(result);
    return <div className={styles.analysis} aria-live="polite">
        <div className={styles.scores}>
            {analysis.total !== null && <p><strong>{analysis.total}</strong><span>Total</span></p>}
            {result.rw !== null && <p><strong>{result.rw}</strong><span>Reading and Writing</span></p>}
            {result.math !== null && <p><strong>{result.math}</strong><span>Math</span></p>}
        </div>
        {analysis.rows.length > 0 ? <>
            <h4>By domain, weakest first</h4>
            <ul className={styles.domainList}>{analysis.rows.map(row => {
                const sets = drills?.[row.kind]?.[row.unit] || 0;
                return <li key={row.domain} data-level={row.level}>
                    <div className={styles.domainHead}><span>{row.domain}<small>{SAT_SECTION_LABEL[row.kind]}</small></span><span>{row.correct} of {row.total} · {row.accuracy}%</span></div>
                    <div className={styles.bar} aria-hidden="true"><span style={{ width: row.accuracy + '%' }} /></div>
                    <div className={styles.domainFoot}><em>{LEVEL[row.level]}</em>{row.level !== 'strong' && <span className={styles.links}><Link href={row.href}>Study the lesson</Link>{sets > 0 && <Link href={drillHref(row.kind, row.unit, 1)}>Drill 8 questions</Link>}<a href={OFFICIAL_SAT_LINKS.questionBank} target="_blank" rel="noopener noreferrer">Official questions ↗</a></span>}</div>
                </li>;
            })}</ul>
            {analysis.focus.length > 0
                ? <p className={styles.verdict}>Start with {analysis.focus.map(row => row.domain).join(' and ')}: together they cost you {analysis.focus.reduce((sum, row) => sum + row.missed, 0)} questions on this test.</p>
                : <p className={styles.verdict}>Every domain you entered is at 80% or above. Sit the next Bluebook test under timed conditions to check it holds.</p>}
        </> : <p className={styles.verdict}>Add domain counts from My Practice to see which domains to work on.</p>}
    </div>;
}

export default function OfficialPractice({ drills }) {
    const [form, setForm] = useState(emptyForm), [errors, setErrors] = useState([]), [current, setCurrent] = useState(null), [saved, setSaved] = useState([]);
    useEffect(() => { setSaved(readOfficialResults()); }, []);
    const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
    const setDomain = (domain, key, value) => setForm(prev => ({ ...prev, domains: { ...prev.domains, [domain]: { ...prev.domains[domain], [key]: value } } }));
    const submit = event => {
        event.preventDefault();
        const { errors: found, result } = checkOfficialResult(form);
        setErrors(found);
        if (!result) return;
        setCurrent(result); setSaved(saveOfficialResult(result)); setForm(emptyForm());
    };
    const trend = totalTrend(saved);

    return <section className={styles.section} aria-labelledby="official-heading">
        <div className={styles.intro}>
            <h2 id="official-heading">Official College Board practice</h2>
            <p>Real SAT questions are written by College Board and can’t be copied onto other sites. College Board gives them away free in its own apps. Take an official test there, then enter your results here: FocusED shows which domains cost you the most points and sends you to the lesson and drills for each one.</p>
        </div>
        <ul className={styles.resources}>{RESOURCES.map(item => <li key={item.title}><h3>{item.title}</h3><p>{item.text}</p><a href={item.href} target="_blank" rel="noopener noreferrer">{item.action} ↗</a></li>)}</ul>

        <form className={styles.form} onSubmit={submit} noValidate>
            <h3>Analyse an official test</h3>
            <p className={styles.hint}>Open the test in My Practice, filter the questions by domain, and count how many you got right in each. Leave a row empty if you don’t have it.</p>
            <div className={styles.topFields}>
                <label>Test<input value={form.label} onChange={event => set('label', event.target.value)} placeholder="Bluebook Practice Test 4" maxLength={60} /></label>
                <label>Date taken<input type="date" value={form.date} onChange={event => set('date', event.target.value)} /></label>
                <label>Reading and Writing score<input inputMode="numeric" value={form.rw} onChange={event => set('rw', event.target.value)} placeholder="200–800" /></label>
                <label>Math score<input inputMode="numeric" value={form.math} onChange={event => set('math', event.target.value)} placeholder="200–800" /></label>
            </div>
            <div className={styles.domainGrid}>{['rw', 'math'].map(kind => <fieldset key={kind}><legend>{SAT_SECTION_LABEL[kind]} domains</legend>
                {SAT_DOMAINS[kind].map(({ domain }) => <div className={styles.domainRow} key={domain}>
                    <span>{domain}<small>Usually {DOMAIN_RANGE[domain]} questions</small></span>
                    <label><span className={styles.visuallyHidden}>{domain} correct</span><input inputMode="numeric" value={form.domains[domain]?.correct ?? ''} onChange={event => setDomain(domain, 'correct', event.target.value)} placeholder="Right" /></label>
                    <span aria-hidden="true">of</span>
                    <label><span className={styles.visuallyHidden}>{domain} questions</span><input inputMode="numeric" value={form.domains[domain]?.total ?? ''} onChange={event => setDomain(domain, 'total', event.target.value)} placeholder="Total" /></label>
                </div>)}
            </fieldset>)}</div>
            {errors.length > 0 && <ul className={styles.errors} role="alert">{errors.map(error => <li key={error}>{error}</li>)}</ul>}
            <button type="submit" className={styles.submit}>Analyse my results</button>
            <p className={styles.privacy}>Saved only in this browser. FocusED doesn’t receive your scores.</p>
        </form>

        {current && <div className={styles.current}><h3>{current.label}{current.date ? ' · ' + prettyDate(current.date) : ''}</h3><Analysis result={current} drills={drills} /></div>}

        {saved.length > 0 && <div className={styles.history}>
            <h3>Your official tests{trend !== null ? <small>{trend >= 0 ? '+' : ''}{trend} since the previous test</small> : null}</h3>
            <ul>{saved.map(item => <li key={item.id}>
                <button type="button" className={styles.historyOpen} onClick={() => setCurrent(item)}><strong>{item.label}</strong><span>{[prettyDate(item.date), Number.isInteger(item.rw) && Number.isInteger(item.math) ? item.rw + item.math + ' total' : null].filter(Boolean).join(' · ') || 'Domain counts only'}</span></button>
                <button type="button" className={styles.remove} onClick={() => { setSaved(removeOfficialResult(item.id)); if (current?.id === item.id) setCurrent(null); }} aria-label={'Remove ' + item.label}>Remove</button>
            </li>)}</ul>
        </div>}
    </section>;
}
