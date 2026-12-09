'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { searchPractice } from '../lib/practice-search.mjs';
import styles from './practice-search.module.css';

const SUGGESTIONS = ['algebra', 'grammar', 'probability', 'reading', 'listening', 'speaking'];

/** Type a topic or a skill and jump straight to its lesson, drill, module or paper. Runs in the browser on a list built on the server. */
export default function PracticeSearch({ index = [] }) {
    const [query, setQuery] = useState('');
    const results = useMemo(() => searchPractice(index, query, 8), [index, query]);
    const typed = query.trim().length > 0;
    return <section className={styles.wrap} role="search" aria-labelledby="practice-search-heading">
        <h2 id="practice-search-heading">Find practice</h2>
        <p className={styles.hint}>Type a topic or skill, such as “quadratics”, “commas” or “true false not given”, to find the lesson, drill, module or paper.</p>
        <div className={styles.field}>
            <input type="search" value={query} onChange={event => setQuery(event.target.value.slice(0, 80))} onKeyDown={event => { if (event.key === 'Escape') setQuery(''); }} placeholder="Search SAT and IELTS practice" aria-label="Search practice" autoComplete="off" spellCheck="false" />
            {typed && <button type="button" className={styles.clear} onClick={() => setQuery('')}>Clear</button>}
        </div>
        {!typed && <div className={styles.chips} aria-label="Suggested searches">{SUGGESTIONS.map(word => <button type="button" key={word} className={styles.chip} onClick={() => setQuery(word)}>{word}</button>)}</div>}
        {typed && <p className={styles.status} role="status">{results.length ? results.length + (results.length === 1 ? ' match' : ' matches') + (results.length === 8 ? ' (showing the best 8)' : '') : 'Nothing matches “' + query.trim() + '”. Try a shorter word, such as “algebra” or “reading”.'}</p>}
        {results.length > 0 && <ul className={styles.results}>{results.map(item => <li key={item.id}><Link href={item.href}><strong>{item.title}</strong><span className={styles.meta}><span className={styles.group}>{item.group}</span> · {item.detail}</span></Link></li>)}</ul>}
    </section>;
}
