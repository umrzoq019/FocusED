'use client';
import Link from 'next/link';
import { heaviestUnit } from '../../../content/exam-blueprints.mjs';
import { BLUEPRINT_COPY } from './blueprint-copy.mjs';
import styles from './blueprint.module.css';

const fill = (text, values) => Object.entries(values).reduce((value, [key, replacement]) => value.replaceAll('{' + key + '}', replacement), text);

/** The exam at a glance: three ways in by where the learner is, then the exam's sections. */
export default function ExamBlueprint({ blueprint, units, language = 'en', reviewed, onOpen }) {
    if (!blueprint) return null;
    const copy = BLUEPRINT_COPY[language] || BLUEPRINT_COPY.en;
    const sat = blueprint.exam === 'Digital SAT';
    const heavy = heaviestUnit(blueprint);
    const focus = units[heavy >= 0 ? heavy : 0];
    const unitName = focus?.name.replace(/^\d+\.\s*/, '') || '';
    const entries = [
        { key: 'new', title: copy.newTitle, detail: copy.newDetail, action: () => onOpen(units[0], 'dashboard') },
        sat ? { key: 'level', title: copy.levelTitle, detail: copy.levelSat, href: '/mock-exams/skills-check' } : { key: 'level', title: copy.levelTitle, detail: fill(copy.levelAp, { unit: unitName }), action: () => onOpen(focus, 'questions') },
        sat ? { key: 'close', title: copy.closeTitle, detail: copy.closeSat, href: '/mock-exams/sat' } : { key: 'close', title: copy.closeTitle, detail: fill(copy.closeAp, { unit: unitName }), href: focus ? '/mock-exams/topic?unit=' + encodeURIComponent(focus.id) : null },
    ].filter(entry => entry.href || (entry.action && units.length));
    return <section className={styles.blueprint} aria-labelledby="blueprint-title">
        <div className={styles.head}>
            <h2 id="blueprint-title">{fill(copy.glance, { exam: blueprint.exam })}</h2>
            <p>{fill(copy.total, { n: blueprint.minutes })} · {fill(copy.scored, { score: blueprint.score })}</p>
        </div>
        <ul className={styles.entries}>{entries.map(entry => <li key={entry.key}>
            {entry.href ? <Link href={entry.href}><strong>{entry.title}</strong><span>{entry.detail}</span></Link>
                : <button type="button" onClick={entry.action}><strong>{entry.title}</strong><span>{entry.detail}</span></button>}
        </li>)}</ul>
        <div className={styles.tableWrap}><table className={styles.format}>
            <thead><tr><th scope="col">{copy.section}</th><th scope="col">{copy.questions}</th><th scope="col">{copy.time}</th>{blueprint.sections.some(row => row[3] !== null) && <th scope="col">{copy.share}</th>}</tr></thead>
            <tbody>{blueprint.sections.map(([name, questions, minutes, share]) => <tr key={name}><th scope="row" lang="en">{name}</th><td>{questions}</td><td>{fill(copy.minutes, { n: minutes })}</td>{share !== null && <td>{share}%</td>}</tr>)}</tbody>
        </table></div>
        <p className={styles.note} lang="en">{blueprint.note}</p>
        <p className={styles.source}>{fill(copy.source, { exam: blueprint.exam, date: reviewed })}</p>
    </section>;
}

/** A unit's weight on the exam, as a short bar and its published range. */
export function UnitWeight({ weight, share, max, language = 'en' }) {
    if (!weight) return null;
    const copy = BLUEPRINT_COPY[language] || BLUEPRINT_COPY.en;
    return <span className={styles.weight}>
        <span className={styles.bar} aria-hidden="true"><span style={{ width: Math.round((share / max) * 100) + '%' }} /></span>
        <span>{weight.endsWith('%') ? weight + ' ' + copy.ofMcq : weight}</span>
    </span>;
}
