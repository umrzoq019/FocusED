'use client';
import { useMemo } from 'react';
import { PIPELINE_STAGES, STATUS_LABELS, applicationPipeline, deadlineCalendar, localToday } from '../lib/application-pipeline.mjs';
import styles from './application-pipeline.module.css';

const stageLabel = id => PIPELINE_STAGES.find(stage => stage.id === id)?.label || '';

function downloadCalendar(calendar) {
    const url = URL.createObjectURL(new Blob([calendar.text], { type: 'text/calendar;charset=utf-8' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: 'focused-application-deadlines.ics' });
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Board view of the private shortlist: four stages, nearest deadline first. */
export default function ApplicationPipeline({ shortlist, onStatus, disabled = false }) {
    const today = localToday();
    const board = useMemo(() => applicationPipeline(shortlist, today), [shortlist, today]);
    const calendar = useMemo(() => deadlineCalendar(shortlist, today, new Date(), typeof window === 'undefined' ? undefined : window.location.origin), [shortlist, today]);
    if (!board.total) return null;
    return <section className={styles.pipeline} aria-labelledby="pipeline-title">
        <header className={styles.head}>
            <h3 id="pipeline-title">Application pipeline</h3>
            {board.upcoming.length ? <p className={styles.next}>{board.upcoming[0].due.level === 'overdue' ? 'Check first' : 'Next deadline'}: <strong>{board.upcoming[0].name}</strong> · <span data-level={board.upcoming[0].due.level}>{board.upcoming[0].due.text}</span></p>
                : <p className={styles.next}>No upcoming deadlines recorded.</p>}
            {calendar && <button type="button" className={styles.calendar} onClick={() => downloadCalendar(calendar)} title="Download an .ics file for Google Calendar, Apple Calendar or Outlook, with reminders two weeks and two days before each deadline">
                <svg viewBox="0 0 20 20" aria-hidden="true" width="14" height="14"><rect x="3" y="4.5" width="14" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M3 8.5h14M7 2.5v4M13 2.5v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                Add {calendar.count === 1 ? 'deadline' : `${calendar.count} deadlines`} to calendar
            </button>}
        </header>
        {board.missingDeadline > 0 && <p className={styles.note}>{board.missingDeadline === 1 ? 'One university you have not submitted to has' : `${board.missingDeadline} universities you have not submitted to have`} no deadline yet. Add it below from the official admissions page.</p>}
        <ol className={styles.board}>
            {board.stages.map(stage => <li key={stage.id} className={styles.column} data-stage={stage.id}>
                <h4>{stage.label} <span>{stage.items.length}</span></h4>
                {stage.items.length ? <ul>{stage.items.map(item => <li key={item.id} className={styles.card}>
                    <strong>{item.name}</strong>
                    {item.programme && <small>{item.programme}</small>}
                    <div className={styles.meta}>
                        {stage.statuses.length > 1 && <span className={styles.status}>{STATUS_LABELS[item.status]}</span>}
                        {item.due ? item.due.level !== 'done' && <span className={styles.due} data-level={item.due.level}>{item.due.text}</span> : ['researching', 'drafting'].includes(stage.id) && <span className={styles.due} data-level="none">No deadline</span>}
                    </div>
                    {stage.advanceTo && onStatus && <button type="button" className={styles.advance} disabled={disabled} onClick={() => onStatus(item.id, stage.advanceTo)}>Move to {stageLabel(PIPELINE_STAGES.find(next => next.statuses.includes(stage.advanceTo)).id)}</button>}
                    {stage.id === 'submitted' && <small className={styles.hint}>Record the decision in the list below when it arrives.</small>}
                </li>)}</ul> : <p className={styles.empty}>Nothing here yet</p>}
            </li>)}
        </ol>
    </section>;
}
