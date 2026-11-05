'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ProductIcon } from './AppIcons';
import { preparationPracticeCopy } from '../lib/preparation-practice-copy.mjs';
import { practiceEntryCopy } from '../lib/practice-entry-copy.mjs';
import styles from './preparation-practice-tools.module.css';

// Do not fetch practice banks or audio while students are browsing lessons.
const SatModulePractice = dynamic(() => import('./SatModulePractice'), { loading: () => <p role="status">Opening SAT practice…</p> });
const IeltsListeningPractice = dynamic(() => import('./IeltsListeningPractice'), { loading: () => <p role="status">Opening listening practice…</p> });

export default function PreparationPracticeTools({ examType, actor, language = 'en', autoOpenListening = false }) {
    const copy = preparationPracticeCopy[language] || preparationPracticeCopy.en;
    const entry = practiceEntryCopy[language] || practiceEntryCopy.en;
    const [open, setOpen] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const listening = examType === 'ielts';
    const tool = listening ? copy.ielts : copy.sat;
    const panelId = `preparation-${examType}-practice`;

    // Preserve the established Listening-unit Practise deep link. Topic changes
    // must not unmount an attempt, restart audio, or reset its wall-clock timer.
    useEffect(() => {
        if (listening && autoOpenListening) { setLoaded(true); setOpen(true); }
    }, [listening, autoOpenListening]);

    return <section className={styles.tools} aria-labelledby={`${panelId}-label ${panelId}-title`} data-practice-tools={examType}>
        <div className={styles.entry}>
            <div className={styles.description}>
                <span id={`${panelId}-label`} className={styles.label}><ProductIcon name={listening ? 'headphones' : 'document'} size={18}/>{copy.label}</span>
                <h2 id={`${panelId}-title`}>{tool.title}</h2>
                <p>{tool.summary}</p>
                <Link href={'/mock-exams#' + (listening ? 'full-reading' : 'sat')} className={styles.hubLink}>{entry.all} →</Link>
            </div>
            <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={panelId} onClick={() => { setLoaded(true); setOpen(value => !value); }}>
                {open ? copy.hide : tool.action}<span aria-hidden="true">{open ? '−' : '→'}</span>
            </button>
        </div>
        {loaded && <p className={styles.runningNote}>{copy.running}</p>}
        <div id={panelId} hidden={!open} className={styles.panel}>
            {loaded && <><p className={styles.scope}>{tool.scope}</p>{listening ? <IeltsListeningPractice actor={actor}/> : <SatModulePractice actor={actor}/>}</>}
        </div>
    </section>;
}
