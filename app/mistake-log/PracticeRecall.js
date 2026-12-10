'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { practiceRecallHref, ratePracticeRecall, readPracticeRecall, recallStorageKey } from '../lib/practice-recall.mjs';
import styles from './practice-recall.module.css';

export default function PracticeRecall({ actor }) {
    const [rows, setRows] = useState([]);
    const [revealedId, setRevealedId] = useState('');
    const [now, setNow] = useState(0);
    useEffect(() => {
        const load = () => { setRows(readPracticeRecall(localStorage, actor)); setNow(Date.now()); };
        load();
        const storage = event => { if (event.key === recallStorageKey(actor)) load(); };
        const timer = setInterval(() => setNow(Date.now()), 60000);
        window.addEventListener('storage', storage);
        return () => { window.removeEventListener('storage', storage); clearInterval(timer); };
    }, [actor]);
    if (!rows.length) return null;
    const due = rows.filter(row => row.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt);
    const card = due[0];
    const revealed = card?.id === revealedId;
    function rate(recalled) {
        const time = Date.now();
        setRows(ratePracticeRecall(localStorage, actor, card.id, recalled, time));
        setNow(time);
        setRevealedId('');
    }

    return <section className={styles.review} aria-labelledby="auto-review-title">
        <h2 id="auto-review-title">Review your practice mistakes</h2>
        <p>Saved on this device. Review a card, then practise a short set on the same skill.</p>
        {card ? <div className={styles.card}>
            <p className={styles.meta}>{card.subject} · {card.domain} · {due.length} due</p>
            <p className={styles.content}>{card.question}</p>
            {revealed ? <>
                <p className={styles.content}><strong>Answer and explanation</strong><br />{card.solution}</p>
                <div className={styles.actions}><button type="button" className="btn btn-secondary" onClick={() => rate(false)}>Review again</button>
                    <button type="button" className="btn btn-primary" onClick={() => rate(true)}>I remembered it</button></div>
            </> : <button type="button" className="btn btn-primary" onClick={() => setRevealedId(card.id)}>Show answer</button>}
        </div> : <p role="status">You’re caught up. New practice mistakes will appear here.</p>}
        <ul className={styles.items}>{rows.slice(0, 8).map(item => {
            const href = practiceRecallHref(item);
            return <li key={item.id}><details>
                <summary>{item.domain || item.subject} · {item.question.slice(0, 90)}{item.question.length > 90 ? '…' : ''}</summary>
                <p className={styles.content}>{item.question}</p>
                {item.answer && <p className={styles.content}><strong>Your answer</strong><br />{item.answer}</p>}
                <p className={styles.content}><strong>Answer and explanation</strong><br />{item.solution}</p>
                {href && <Link href={href}>Practise this skill →</Link>}
            </details></li>;
        })}</ul>
    </section>;
}
