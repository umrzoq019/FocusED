'use client';
import { useEffect, useMemo, useState } from 'react';
import {
    MAX_INPUT_CHARS, REPORT_LANGUAGES, SAMPLE_CENTRE, SAMPLE_KEY, SAMPLE_RESPONSES, SAMPLE_TEST, focusTopics, gradeClass, parentLink, parentMessage,
    parseAnswerKey, parseResponses, reportCopy, resultsCsv, studyLinksFor, summariseClass, telegramShareHref,
} from '../../lib/mock-report.mjs';
import AiAnswerKey from './AiAnswerKey';
import styles from './report.module.css';

const LANGUAGE_NAMES = { en: 'English', uz: 'Oʻzbekcha', ru: 'Русский' };
const LOCALES = { en: 'en-GB', uz: 'uz-UZ', ru: 'ru-RU' };

const formatDate = (value, language) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
    const date = new Date(value + 'T12:00:00');
    if (Number.isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString(LOCALES[language] || 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return value; }
};

function Bar({ percent }) {
    return <span className={styles.barCell}><span className={styles.bar} aria-hidden="true"><span style={{ width: percent + '%' }} /></span><span>{percent}%</span></span>;
}

function TopicRows({ rows, copy, showClass = false }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.topic}</th><th scope="col">{copy.correct}</th><th scope="col">{copy.share}</th>{showClass && <th scope="col">{copy.cls}</th>}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.topic}>
            <th scope="row">{row.topic}</th>
            <td>{row.correct}/{row.total}</td>
            <td><Bar percent={row.percent} /></td>
            {showClass && <td>{row.classPercent}%</td>}
        </tr>)}</tbody>
    </table>;
}

function SubtopicRows({ rows, copy }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.subtopics}</th><th scope="col">{copy.correct}</th><th scope="col">{copy.share}</th><th scope="col">{copy.cls}</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.topic + row.subtopic}>
            <th scope="row">{row.subtopic}<small className={styles.parentTopic}>{row.topic}</small></th>
            <td>{row.correct}/{row.total}</td>
            <td><Bar percent={row.percent} /></td>
            <td>{row.classPercent}%</td>
        </tr>)}</tbody>
    </table>;
}

function SkillRows({ rows, copy, showClass = true }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.skills}</th><th scope="col">{copy.correct}</th><th scope="col">{copy.share}</th>{showClass && <th scope="col">{copy.cls}</th>}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.skill}>
            <th scope="row">{copy.skillNames[row.skill]}</th>
            <td>{row.correct}/{row.total}</td>
            <td><Bar percent={row.percent} /></td>
            {showClass && <td>{row.classPercent}%</td>}
        </tr>)}</tbody>
    </table>;
}

export default function ReportTool() {
    const [centre, setCentre] = useState('');
    const [test, setTest] = useState('');
    const [date, setDate] = useState('');
    const [language, setLanguage] = useState('en');
    const [showRank, setShowRank] = useState(true);
    const [keyText, setKeyText] = useState('');
    const [responsesText, setResponsesText] = useState('');
    const [threshold, setThreshold] = useState(50);
    const [sort, setSort] = useState('entered');
    const [printTarget, setPrintTarget] = useState(null);
    const [status, setStatus] = useState('');

    const analysis = useMemo(() => {
        const key = parseAnswerKey(keyText);
        const parsed = key.errors.length || !key.questions.length ? null : parseResponses(responsesText, key);
        const graded = parsed && !parsed.errors.length ? gradeClass(key, parsed.students) : [];
        return { key, parsed, graded };
    }, [keyText, responsesText]);
    const { key, parsed, graded } = analysis;
    const summary = useMemo(() => summariseClass(graded, key, { threshold }), [graded, key, threshold]);
    const copy = reportCopy(language);
    const dateLabel = formatDate(date, language);
    const ordered = useMemo(() => {
        const rows = graded.map((student, index) => ({ student, index }));
        if (sort === 'lowest') rows.sort((a, b) => a.student.percent - b.student.percent || a.index - b.index);
        else if (sort === 'name') rows.sort((a, b) => a.student.name.localeCompare(b.student.name));
        return rows;
    }, [graded, sort]);

    useEffect(() => {
        if (!printTarget) return undefined;
        // Hide everything except the chosen reports so the printout has no blank pages. The marks are removed afterwards.
        const hidden = [];
        for (let node = document.querySelector('.print-reports'); node && node !== document.body; node = node.parentElement) {
            for (const sibling of node.parentElement?.children || []) if (sibling !== node) { sibling.setAttribute('data-print-hidden', ''); hidden.push(sibling); }
        }
        const restore = () => { for (const element of hidden) element.removeAttribute('data-print-hidden'); };
        const reset = () => { restore(); setPrintTarget(null); };
        window.addEventListener('afterprint', reset);
        const timer = setTimeout(() => window.print(), 60);
        return () => { clearTimeout(timer); window.removeEventListener('afterprint', reset); restore(); };
    }, [printTarget]);

    const loadSample = () => { setCentre(SAMPLE_CENTRE); setTest(SAMPLE_TEST); setKeyText(SAMPLE_KEY); setResponsesText(SAMPLE_RESPONSES); setStatus('Sample data loaded. Replace it with your own key and answers.'); };
    const clearAll = () => { setCentre(''); setTest(''); setDate(''); setKeyText(''); setResponsesText(''); setStatus('Everything on this page was cleared.'); };
    const readFile = async (file, setter) => {
        if (!file) return;
        if (file.size > MAX_INPUT_CHARS) { setStatus('That file is too large. Keep it under 400 KB.'); return; }
        try { setter(await file.text()); setStatus('Loaded ' + file.name + '.'); } catch { setStatus('That file could not be read. Try copying and pasting the cells instead.'); }
    };
    const message = student => parentMessage(student, { language, centre, test, date: dateLabel, includeLink: true, includeRank: showRank });
    const copyMessage = async student => {
        try { await navigator.clipboard.writeText(message(student)); setStatus('Message for ' + student.name + ' copied.'); } catch { setStatus('Copying was blocked. Open "Message for the parent" and select the text.'); }
    };
    const downloadCsv = () => {
        const blob = new Blob([resultsCsv(graded, key)], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = 'mock-results.csv';
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    const problems = [...key.errors, ...(parsed?.errors || [])];
    const warnings = parsed?.warnings || [];
    const heading = [centre, test, dateLabel].filter(Boolean);

    return <div className={styles.tool}>
        <section className={styles.panel} aria-labelledby="setup-heading">
            <div className={styles.panelHead}><div><p className={styles.eyebrow}>STEP 1 · YOUR TEST</p><h2 id="setup-heading">Paste the answer key and the students' answers</h2></div>
                <div className={styles.row}><button type="button" className={styles.secondary} onClick={loadSample}>Try with sample data</button><button type="button" className={styles.ghost} onClick={clearAll}>Clear everything</button></div></div>
            <p className={styles.privacy}><strong>Private by design.</strong> Names and answers stay in this browser tab. FocusED does not upload, store or look at them, and they disappear when you close or refresh the page.</p>
            <div className={styles.fields}>
                <label>Centre or class name (optional)<input value={centre} onChange={event => setCentre(event.target.value)} maxLength={80} autoComplete="off" /></label>
                <label>Test name (optional)<input value={test} onChange={event => setTest(event.target.value)} maxLength={80} autoComplete="off" /></label>
                <label>Test date (optional)<input type="date" value={date} onChange={event => setDate(event.target.value)} /></label>
                <label>Report and message language<select value={language} onChange={event => setLanguage(event.target.value)}>{REPORT_LANGUAGES.map(code => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}</select></label>
            </div>
            <label className={styles.check}><input type="checkbox" checked={showRank} onChange={event => setShowRank(event.target.checked)} /> Show each student's class rank in their report and parent message</label>
            <AiAnswerKey onUse={csv => { setKeyText(csv); setStatus('AI answer key loaded below. Check it and edit any row, then paste the students’ answers.'); }} />
            <div className={styles.boxes}>
                <div><label htmlFor="key-text">Answer key</label><p className={styles.hint}>Question, answer, topic, subtopic, skill (the last three are optional). Use | between accepted answers. <a href="#format">See the format</a></p>
                    <textarea id="key-text" value={keyText} onChange={event => setKeyText(event.target.value)} spellCheck="false" rows={9} placeholder={'Question,Answer,Topic,Subtopic,Skill\n1,B,Algebra,Linear equations,Knowledge\n2,12,Algebra,Linear equations,Application\n3,0.5|1/2,Geometry,Circles,Reasoning'} />
                    <label className={styles.file}>Upload a CSV or text file<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={event => { readFile(event.target.files?.[0], setKeyText); event.target.value = ''; }} /></label></div>
                <div><label htmlFor="answers-text">Student answers</label><p className={styles.hint}>Name first, then one answer per question. Copy the cells straight from Excel or Google Sheets.</p>
                    <textarea id="answers-text" value={responsesText} onChange={event => setResponsesText(event.target.value)} spellCheck="false" rows={9} placeholder={'Name,1,2,3\nAziza,B,12,0.5\nBekzod,A,12,1/2'} />
                    <label className={styles.file}>Upload a CSV or text file<input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={event => { readFile(event.target.files?.[0], setResponsesText); event.target.value = ''; }} /></label></div>
            </div>
            {problems.length > 0 && <ul className={styles.problems} role="alert">{problems.slice(0, 8).map(item => <li key={item}>{item}</li>)}{problems.length > 8 && <li>…and {problems.length - 8} more.</li>}</ul>}
            {warnings.length > 0 && <ul className={styles.warnings} role="status">{warnings.slice(0, 5).map(item => <li key={item}>{item}</li>)}{warnings.length > 5 && <li>…and {warnings.length - 5} more.</li>}</ul>}
            <p className={styles.status} role="status" aria-live="polite">{status}</p>
        </section>

        {summary && <section className={styles.results} aria-labelledby="results-heading">
            <div className={styles.panelHead}><div><p className={styles.eyebrow}>STEP 2 · RESULTS</p><h2 id="results-heading">{summary.count} student{summary.count === 1 ? '' : 's'} graded</h2></div>
                <div className={styles.row}><button type="button" className={styles.primary} onClick={() => setPrintTarget('all')}>Print or save all reports</button><button type="button" className={styles.secondary} onClick={downloadCsv}>Download results (CSV)</button></div></div>

            <div className={styles.printArea + ' print-reports'}>
                <section className={styles.summary + ' ' + styles.printable} data-selected={printTarget === 'summary'} aria-labelledby="summary-heading">
                    <header className={styles.reportHead}>{heading.length > 0 && <p>{heading.join(' · ')}</p>}<h3 id="summary-heading">Class overview</h3></header>
                    <dl className={styles.stats}><div><dt>Students</dt><dd>{summary.count}</dd></div><div><dt>Class average</dt><dd>{summary.average}%</dd></div><div><dt>Highest</dt><dd>{summary.highest}%</dd></div><div><dt>Lowest</dt><dd>{summary.lowest}%</dd></div></dl>
                    <div className={styles.twoCol}>
                        <div><h4>Topics, weakest first</h4><TopicRows rows={summary.topics} copy={copy} /></div>
                        <div><h4>Hardest questions</h4><ol className={styles.hardest}>{summary.hardest.map(item => <li key={item.label}><span>Question {item.label} <small>{item.topic}</small></span><strong>{item.correct}/{item.total} right</strong></li>)}</ol></div>
                    </div>
                    {summary.skills.length > 0 && <div className={styles.skillsBlock}><h4>{copy.skills}</h4><SkillRows rows={summary.skills.map(row => ({ ...row, classPercent: row.percent }))} copy={copy} showClass={false} /></div>}
                    <div className={styles.rankBlock}>
                        <h4>{copy.rank}</h4>
                        <table className={styles.topicTable}><thead><tr><th scope="col">#</th><th scope="col">Student</th><th scope="col">{copy.correct}</th><th scope="col">{copy.share}</th></tr></thead>
                            <tbody>{summary.ranking.map(student => <tr key={student.name}><td>{student.tied ? '=' : ''}{student.rank}</td><th scope="row">{student.name}</th><td>{student.correct}/{student.total}</td><td><Bar percent={student.percent} /></td></tr>)}</tbody></table>
                    </div>
                    <div className={styles.attention}>
                        <h4>Needs support</h4>
                        <p className={styles.screenOnly}><label>Show students scoring below <input type="number" min="0" max="100" value={threshold} onChange={event => setThreshold(Math.min(100, Math.max(0, Number(event.target.value) || 0)))} className={styles.number} /> %</label></p>
                        {summary.attention.length ? <ul>{summary.attention.map(student => <li key={student.name}><span>{student.name}</span><strong>{student.correct}/{student.total} · {student.percent}%</strong>{focusTopics(student, 2).length > 0 && <small>Work on: {focusTopics(student, 2).map(row => row.topic).join(', ')}</small>}</li>)}</ul> : <p>No one scored below {threshold}% on this test.</p>}
                        <p className={styles.note}>Based on this one test. Use it to decide who to talk to first, not as a prediction.</p>
                    </div>
                    <div className={styles.actions + ' ' + styles.screenOnly}><button type="button" className={styles.secondary} onClick={() => setPrintTarget('summary')}>Print class overview</button></div>
                </section>

                <div className={styles.listHead + ' ' + styles.screenOnly}><h3>Student reports</h3><label>Order <select value={sort} onChange={event => setSort(event.target.value)}><option value="entered">As entered</option><option value="lowest">Lowest score first</option><option value="name">Name A to Z</option></select></label></div>
                {ordered.map(({ student, index }) => {
                    const weak = focusTopics(student, 3);
                    const links = studyLinksFor(student, 3);
                    const text = message(student);
                    return <article key={student.name} className={styles.report + ' ' + styles.printable} data-selected={printTarget === 'all' || printTarget === 'student-' + index} aria-label={copy.title + ': ' + student.name}>
                        <header className={styles.reportHead}>{heading.length > 0 && <p>{heading.join(' · ')}</p>}<p className={styles.kind}>{copy.title}</p><h3>{student.name}</h3></header>
                        <div className={styles.score}><strong>{student.percent}%</strong><span>{copy.correctOf(student.correct, student.total)}</span>{student.unanswered > 0 && <small>{copy.unanswered}: {student.unanswered}</small>}</div>
                        {showRank && student.classSize > 1 && <p className={styles.rankLine}><strong>{copy.rank}: {copy.rankOf(student.rank, student.classSize, student.tied)}</strong><span>{copy.ahead(student.ahead, student.classSize)} · {copy.classAvg}: {student.classAverage}%</span></p>}
                        <h4>{copy.topics}</h4>
                        <TopicRows rows={student.topics} copy={copy} showClass />
                        {student.skills.length > 0 && <><h4>{copy.skills}</h4><SkillRows rows={student.skills} copy={copy} />{student.insights.length > 0 && <ul className={styles.insights}>{student.insights.map(item => <li key={item.code}>{copy.insight[item.code](item)}</li>)}</ul>}</>}
                        {student.subtopics.some(row => row.percent < 100) && <><h4>{copy.subtopics}</h4><SubtopicRows rows={student.subtopics.filter(row => row.percent < 100).slice(0, 6)} copy={copy} /></>}
                        <h4>{copy.focus}</h4>
                        {weak.length ? <ul className={styles.focus}>{weak.map(row => <li key={row.topic}><strong>{row.topic}</strong><span>{row.correct}/{row.total}</span></li>)}</ul> : <p>{copy.none}</p>}
                        {student.missed.length > 0 && <p className={styles.review}><strong>{copy.review}:</strong> {student.missed.join(', ')}</p>}
                        {links.length > 0 && <div className={styles.links}><h4>{copy.study}</h4><ul>{links.map(item => <li key={item.topic}><span>{item.topic}</span> <a href={item.href}>{item.href.replace('https://', '')}</a></li>)}</ul></div>}
                        <footer className={styles.reportFoot}><p>{copy.note}</p><p>{copy.prepared} · focused-edu.vercel.app</p></footer>
                        <div className={styles.actions + ' ' + styles.screenOnly}>
                            <details className={styles.message}><summary>Message for the parent</summary><textarea readOnly value={text} rows={5} aria-label={'Message for ' + student.name} /></details>
                            <div className={styles.row}>
                                <button type="button" className={styles.secondary} onClick={() => copyMessage(student)}>Copy message</button>
                                <a className={styles.secondary} href={telegramShareHref(parentMessage(student, { language, centre, test, date: dateLabel, includeLink: false, includeRank: showRank }), parentLink(student))} target="_blank" rel="noopener noreferrer">Send on Telegram ↗</a>
                                <button type="button" className={styles.ghost} onClick={() => setPrintTarget('student-' + index)}>Print this report</button>
                            </div>
                        </div>
                    </article>;
                })}
            </div>
        </section>}
    </div>;
}
