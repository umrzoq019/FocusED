'use client';
import { useEffect, useMemo, useState } from 'react';
import { focusTopics, parentLink, parentMessage, reportCopy, resultsCsv, studyLinksFor, summariseClass, telegramShareHref } from '../../lib/mock-report.mjs';
import { summariseClassroom } from '../../lib/classroom-report.mjs';
import styles from './report.module.css';

function Bar({ percent }) {
    return <span className={styles.barCell}><span className={styles.bar} aria-hidden="true"><span style={{ width: percent + '%' }} /></span><span>{percent}%</span></span>;
}

const amount = row => `${row.correct}/${row.total}`;

function TopicRows({ rows, copy, showClass = false, head }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.topic}</th><th scope="col">{head}</th><th scope="col">{copy.share}</th>{showClass && <th scope="col">{copy.cls}</th>}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.topic}>
            <th scope="row">{row.topic}</th>
            <td>{amount(row)}</td>
            <td><Bar percent={row.percent} /></td>
            {showClass && <td>{row.classPercent}%</td>}
        </tr>)}</tbody>
    </table>;
}

function SubtopicRows({ rows, copy, head }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.subtopics}</th><th scope="col">{head}</th><th scope="col">{copy.share}</th><th scope="col">{copy.cls}</th></tr></thead>
        <tbody>{rows.map(row => <tr key={row.topic + row.subtopic}>
            <th scope="row">{row.subtopic}<small className={styles.parentTopic}>{row.topic}</small></th>
            <td>{amount(row)}</td>
            <td><Bar percent={row.percent} /></td>
            <td>{row.classPercent}%</td>
        </tr>)}</tbody>
    </table>;
}

function SkillRows({ rows, copy, head, showClass = true }) {
    return <table className={styles.topicTable}>
        <thead><tr><th scope="col">{copy.skills}</th><th scope="col">{head}</th><th scope="col">{copy.share}</th>{showClass && <th scope="col">{copy.cls}</th>}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.skill}>
            <th scope="row">{copy.skillNames[row.skill]}</th>
            <td>{amount(row)}</td>
            <td><Bar percent={row.percent} /></td>
            {showClass && <td>{row.classPercent}%</td>}
        </tr>)}</tbody>
    </table>;
}

/**
 * Class overview and one report per student. Used by the pasted-test tool and by the classroom summative report.
 * `graded` and `keyData` come from gradeClass/parseAnswerKey (a right-or-wrong test) or from buildClassroomReport (marks).
 */
export default function ReportResults({ graded, keyData, centre = '', test = '', dateLabel = '', language = 'en', showRank = true, onStatus = () => {}, fileName = 'mock-results.csv', stepLabel = 'STEP 2 · RESULTS', notes = null, personal = false, shareUrl }) {
    const [threshold, setThreshold] = useState(50);
    const [sort, setSort] = useState('entered');
    const [printTarget, setPrintTarget] = useState(null);
    const marks = graded.some(student => student.unit === 'marks');
    const summary = useMemo(() => (marks ? summariseClassroom(graded, keyData, { threshold }) : summariseClass(graded, keyData, { threshold })), [graded, keyData, threshold, marks]);
    const copy = reportCopy(language);
    const head = marks ? copy.marksHeader : copy.correct;
    const actions = ({
        en: ['Save as PDF or print', 'Message for the parent', 'Copy message', 'Share on Telegram', 'Message copied.'],
        uz: ['PDF saqlash yoki chop etish', 'Ota-ona uchun xabar', 'Xabardan nusxa olish', 'Telegramda ulashish', 'Xabar nusxalandi.'],
        ru: ['Сохранить PDF или распечатать', 'Сообщение родителям', 'Копировать сообщение', 'Поделиться в Telegram', 'Сообщение скопировано.'],
    })[language] || ['Save as PDF or print', 'Message for the parent', 'Copy message', 'Share on Telegram', 'Message copied.'];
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

    const message = student => parentMessage(student, { language, centre, test, date: dateLabel, includeLink: true, includeRank: showRank, practiceUrl: shareUrl });
    const copyMessage = async student => {
        try { await navigator.clipboard.writeText(message(student)); onStatus(personal ? actions[4] : 'Message for ' + student.name + ' copied.'); } catch { onStatus('Copying was blocked. Open "Message for the parent" and select the text.'); }
    };
    const downloadCsv = () => {
        const blob = new Blob([resultsCsv(graded, keyData)], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url; link.download = fileName;
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const heading = [centre, test, dateLabel].filter(Boolean);
    if (!summary) return null;
    const scoreText = student => (student.unit === 'marks' ? copy.marksOf : copy.correctOf)(student.correct, student.total);

    return <section className={styles.results} aria-label={personal ? copy.title : undefined} aria-labelledby={personal ? undefined : "results-heading"}>
        {!personal && <div className={styles.panelHead}><div><p className={styles.eyebrow}>{stepLabel}</p><h2 id="results-heading">{summary.count} student{summary.count === 1 ? '' : 's'} graded</h2></div>
            <div className={styles.row}><button type="button" className={styles.primary} onClick={() => setPrintTarget('all')}>Print or save all reports</button><button type="button" className={styles.secondary} onClick={downloadCsv}>Download results (CSV)</button></div></div>}
        {notes}

        <div className={styles.printArea + ' print-reports'}>
            {!personal && <section className={styles.summary + ' ' + styles.printable} data-selected={printTarget === 'summary'} aria-labelledby="summary-heading">
                <header className={styles.reportHead}>{heading.length > 0 && <p>{heading.join(' · ')}</p>}<h3 id="summary-heading">Class overview</h3></header>
                <dl className={styles.stats}><div><dt>Students</dt><dd>{summary.count}</dd></div><div><dt>Class average</dt><dd>{summary.average}%</dd></div><div><dt>Highest</dt><dd>{summary.highest}%</dd></div><div><dt>Lowest</dt><dd>{summary.lowest}%</dd></div></dl>
                <div className={styles.twoCol}>
                    <div><h4>Topics, weakest first</h4>{summary.topics.length ? <TopicRows rows={summary.topics} copy={copy} head={head} /> : <p>{copy.noBreakdown}</p>}</div>
                    <div><h4>Hardest questions</h4><ol className={styles.hardest}>{summary.hardest.map(item => <li key={item.label}><span>Question {item.label} <small>{item.topic}</small></span><strong>{marks ? copy.hardestMarks(item.percent) : `${item.correct}/${item.total} right`}</strong></li>)}</ol></div>
                </div>
                {summary.subtopics?.length > 0 && <div className={styles.skillsBlock}><h4>{copy.subtopics}</h4><SubtopicRows rows={summary.subtopics.filter(row => row.percent < 100).slice(0, 8).map(row => ({ ...row, classPercent: row.percent }))} copy={copy} head={head} /></div>}
                {summary.skills.length > 0 && <div className={styles.skillsBlock}><h4>{copy.skills}</h4><SkillRows rows={summary.skills.map(row => ({ ...row, classPercent: row.percent }))} copy={copy} head={head} showClass={false} /></div>}
                <div className={styles.rankBlock}>
                    <h4>{copy.rank}</h4>
                    <table className={styles.topicTable}><thead><tr><th scope="col">#</th><th scope="col">Student</th><th scope="col">{head}</th><th scope="col">{copy.share}</th></tr></thead>
                        <tbody>{summary.ranking.map(student => <tr key={student.id || student.name}><td>{student.tied ? '=' : ''}{student.rank}</td><th scope="row">{student.name}{student.provisional && <small className={styles.parentTopic}>Provisional</small>}</th><td>{student.correct}/{student.total}</td><td><Bar percent={student.percent} /></td></tr>)}</tbody></table>
                </div>
                <div className={styles.attention}>
                    <h4>Needs support</h4>
                    <p className={styles.screenOnly}><label>Show students scoring below <input type="number" min="0" max="100" value={threshold} onChange={event => setThreshold(Math.min(100, Math.max(0, Number(event.target.value) || 0)))} className={styles.number} /> %</label></p>
                    {summary.attention.length ? <ul>{summary.attention.map(student => <li key={student.id || student.name}><span>{student.name}</span><strong>{student.correct}/{student.total} · {student.percent}%</strong>{focusTopics(student, 2).length > 0 && <small>Work on: {focusTopics(student, 2).map(row => row.topic).join(', ')}</small>}</li>)}</ul> : <p>No one scored below {threshold}% on this test.</p>}
                    <p className={styles.note}>Based on this one test. Use it to decide who to talk to first, not as a prediction.</p>
                </div>
                <div className={styles.actions + ' ' + styles.screenOnly}><button type="button" className={styles.secondary} onClick={() => setPrintTarget('summary')}>Print class overview</button></div>
            </section>}

            {!personal && <div className={styles.listHead + ' ' + styles.screenOnly}><h3>Student reports</h3><label>Order <select value={sort} onChange={event => setSort(event.target.value)}><option value="entered">As entered</option><option value="lowest">Lowest score first</option><option value="name">Name A to Z</option></select></label></div>}
            {ordered.map(({ student, index }) => {
                const weak = focusTopics(student, 3);
                const links = shareUrl ? [] : studyLinksFor(student, 3);
                const text = message(student);
                const detailed = student.unit !== 'marks' || student.hasBreakdown;
                return <article key={student.id || student.name} className={styles.report + ' ' + styles.printable} data-selected={printTarget === 'all' || printTarget === 'student-' + index} aria-label={copy.title + ': ' + student.name}>
                    <header className={styles.reportHead}>{heading.length > 0 && <p>{heading.join(' · ')}</p>}<p className={styles.kind}>{copy.title}</p><h3>{student.name}</h3></header>
                    <div className={styles.score}><strong>{student.percent}%</strong><span>{scoreText(student)}</span>{student.unanswered > 0 && <small>{copy.unanswered}: {student.unanswered}</small>}</div>
                    {student.provisional && <p className={styles.note}>{copy.provisionalNote}</p>}
                    {showRank && student.classSize > 1 && <p className={styles.rankLine}><strong>{copy.rank}: {copy.rankOf(student.rank, student.classSize, student.tied)}</strong><span>{copy.ahead(student.ahead, student.classSize)} · {copy.classAvg}: {student.classAverage}%</span></p>}
                    {detailed ? <>
                        <h4>{copy.topics}</h4>
                        <TopicRows rows={student.topics} copy={copy} head={head} showClass={!personal} />
                        {student.skills.length > 0 && <><h4>{copy.skills}</h4><SkillRows rows={student.skills} copy={copy} head={head} />{student.insights.length > 0 && <ul className={styles.insights}>{student.insights.map(item => <li key={item.code}>{copy.insight[item.code](item)}</li>)}</ul>}</>}
                        {student.subtopics.some(row => row.percent < 100) && <><h4>{copy.subtopics}</h4><SubtopicRows rows={student.subtopics.filter(row => row.percent < 100).slice(0, 6)} copy={copy} head={head} /></>}
                        <h4>{copy.focus}</h4>
                        {weak.length ? <ul className={styles.focus}>{weak.map(row => <li key={row.topic}><strong>{row.topic}</strong><span>{amount(row)}</span></li>)}</ul> : <p>{copy.none}</p>}
                        {student.missed.length > 0 && <p className={styles.review}><strong>{copy.review}:</strong> {student.missed.join(', ')}</p>}
                        {links.length > 0 && <div className={styles.links}><h4>{copy.study}</h4><ul>{links.map(item => <li key={item.topic}><span>{item.topic}</span> <a href={item.href}>{item.href.replace('https://', '')}</a></li>)}</ul></div>}
                    </> : <p className={styles.note}>{copy.noBreakdown}</p>}
                    <footer className={styles.reportFoot}><p>{copy.note}</p><p>{copy.prepared} · focused-edu.vercel.app</p></footer>
                    <div className={styles.actions + ' ' + styles.screenOnly}>
                        <details className={styles.message}><summary>{actions[1]}</summary><textarea readOnly value={text} rows={5} aria-label={'Message for ' + student.name} /></details>
                        <div className={styles.row}>
                            <button type="button" className={styles.secondary} onClick={() => copyMessage(student)}>{actions[2]}</button>
                            <a className={styles.secondary} href={telegramShareHref(parentMessage(student, { language, centre, test, date: dateLabel, includeLink: false, includeRank: showRank }), shareUrl || parentLink(student))} target="_blank" rel="noopener noreferrer">{personal ? actions[3] : "Send on Telegram"} ↗</a>
                            <button type="button" className={styles.ghost} onClick={() => setPrintTarget('student-' + index)}>{personal ? actions[0] : "Print this report"}</button>
                        </div>
                    </div>
                </article>;
            })}
        </div>
    </section>;
}
