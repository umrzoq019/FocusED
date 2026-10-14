'use client';
import { useState } from 'react';
import { ADMISSIONS_ROADMAP, ADMISSIONS_TASK_IDS, ADMISSIONS_SOURCES } from '../../content/admissions-roadmap.mjs';
import styles from '../university/university.module.css';
export default function AdmissionsRoadmap({ applicant }) {
    const [phaseId, setPhaseId] = useState(ADMISSIONS_ROADMAP[0].id);
    const phase = ADMISSIONS_ROADMAP.find(item => item.id === phaseId);
    const complete = ADMISSIONS_TASK_IDS.filter(id => applicant.draft.checklist[id]).length;
    const disabled = applicant.loading || applicant.busy || !applicant.workspace;
    return <div className={styles.roadmap}>
        <aside className={styles.phaseMenu}>
            <div className={styles.progressBox}><strong>{complete} / {ADMISSIONS_TASK_IDS.length} steps</strong><span>Personal preparation progress</span><progress value={complete} max={ADMISSIONS_TASK_IDS.length} /></div>
            <nav aria-label="Admissions phases">{ADMISSIONS_ROADMAP.map((item, index) => <button key={item.id} className={phaseId === item.id ? styles.selectedPhase : ''} aria-current={phaseId === item.id ? 'step' : undefined} onClick={() => setPhaseId(item.id)}><span className={styles.phaseNumber}>{String(index + 1).padStart(2, '0')}</span><span>{item.title}<small>{item.tasks.filter(task => applicant.draft.checklist[task.id]).length} / {item.tasks.length} complete</small></span></button>)}</nav>
        </aside>
        <section className={styles.phaseContent}>
            <div className={styles.sectionHeading}><div><span className={styles.eyebrow}>{phase.timing}</span><h2>{phase.title}</h2><p>Produce: {phase.outcome}</p></div><button className="btn btn-primary" disabled={disabled || !applicant.dirty.includes('checklist')} onClick={() => applicant.save('checklist')}>Save checklist</button></div>
            <p className={styles.explainer}>Use these steps in order, adapt them to your programme, and record the current rules for your entry year. Times are planning ranges; your university sets the actual deadlines.</p>
            <div className={styles.taskList}>{phase.tasks.map((task, index) => <article className={`${styles.taskCard} ${applicant.draft.checklist[task.id] ? styles.completeTask : ''}`} key={task.id}>
                <label className={styles.taskTitle}><input type="checkbox" checked={!!applicant.draft.checklist[task.id]} disabled={disabled} onChange={event => applicant.change('checklist', previous => ({ ...previous, [task.id]: event.target.checked }))} /><span>{index + 1}. {task.title}</span></label>
                <p>{task.detail}</p><div className={styles.deliverable}><span>Keep as evidence</span><strong>{task.evidence}</strong></div>
            </article>)}</div>
            <details className={styles.sourceDetails}><summary>Official application guidance</summary><p>The roadmap is an original planning guide. Verify institution-specific requirements in the official system.</p>{ADMISSIONS_SOURCES.map(source => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>)}</details>
        </section>
    </div>;
}
