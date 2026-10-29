'use client';
import { useEffect, useRef, useState } from 'react';
import { examTranscriptionCopy } from '../lib/exam-transcription-copy.mjs';
import styles from './paper-checker.module.css';

export default function ExamTranscriptionReview({ review, assessment = null, language = 'en', busy = false, confirmLabel = '', onConfirm, onCancel }) {
    const copy = examTranscriptionCopy[language] || examTranscriptionCopy.en;
    const heading = useRef(null);
    const [answers, setAnswers] = useState(() => Object.fromEntries(Object.entries(review.extractedAnswers || {}).filter(([key, value]) => typeof value === 'string')));
    const [paperText, setPaperText] = useState(review.extractedPaperText || '');
    const structured = Boolean(assessment?.questions?.length);
    const ready = structured ? Object.values(answers).some(value => value.trim()) : paperText.trim();
    useEffect(() => { heading.current?.focus(); }, []);
    return <section className={styles.transcriptionReview} aria-label={copy.title}>
        <h3 tabIndex={-1} ref={heading}>{copy.title}</h3><p>{copy.intro}</p>
        {!!review.reviewIssues?.length && <ul className={styles.reviewIssues}>{review.reviewIssues.map((issue, index) => <li key={index}><strong>{issue.questionId === 'paper' ? copy.paper : `${copy.question} ${issue.questionId}${issue.partLabel ? ` (${issue.partLabel})` : ''}`}: {copy[issue.status] || copy.uncertain}</strong>{issue.reason && <p>{issue.reason}</p>}</li>)}</ul>}
        {structured ? Object.entries(answers).map(([key, value]) => <label className={styles.answerLabel} key={key}>{copy.question} {key.replace('_', ' ')}<textarea className="form-input" rows={4} maxLength={15000} value={value} disabled={busy} onChange={event => setAnswers(previous => ({ ...previous, [key]: event.target.value }))}/></label>) : <label className={styles.answerLabel}>{copy.paper}<textarea className="form-input" rows={10} maxLength={40000} value={paperText} disabled={busy} onChange={event => setPaperText(event.target.value)}/></label>}
        {!ready && <p className={styles.hint}>{copy.empty}</p>}
        <div className={styles.transcriptionActions}><button type="button" className="btn btn-primary" disabled={busy || !ready} onClick={() => onConfirm({ answers, paperText })}>{confirmLabel || copy.confirm}</button><button type="button" className="btn btn-secondary" disabled={busy} onClick={onCancel}>{copy.cancel}</button></div>
    </section>;
}

export function ExamTranscriptionEvidence({ rows = [], language = 'en', evidenceSource = '' }) {
    const copy = examTranscriptionCopy[language] || examTranscriptionCopy.en;
    if (!rows.length) return null;
    return <details className={styles.transcriptionEvidence}>
        <summary>{evidenceSource === 'teacher-confirmed-transcription' ? copy.teacherReading : copy.original}</summary>
        <p className={styles.hint}>{copy.reading}</p>
        {rows.map((row, index) => <div key={index}>
            <strong>{row.questionId == null || row.questionId === 'paper' ? copy.paper : `${copy.question} ${row.questionId}${row.partLabel ? ` (${row.partLabel})` : ''}`} · {copy[row.status] || copy.uncertain}</strong>
            {row.sourceFiles?.length > 0 && <small>{copy.source}: {row.sourceFiles.join(', ')}</small>}
            {row.sourcePages?.length > 0 && <small>{copy.pageReference}: {row.sourcePages.map(page => `${copy.source} ${page.fileIndex} · ${page.page ?? '?'}`).join('; ')}</small>}
            <p className={styles.transcriptText}>{row.text || '—'}</p>{row.note && <p className={styles.hint}>{row.note}</p>}
        </div>)}
    </details>;
}
