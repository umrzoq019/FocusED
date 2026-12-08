'use client';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../../../contexts/AuthContext';
import { useData } from '../../../../../contexts/DataContext';
import { canManageClassroom } from '../../../../../lib/classroom-controls.mjs';
import { buildClassroomReport, sanitizeTagOverrides } from '../../../../../lib/classroom-report.mjs';
import { REPORT_LANGUAGES, SKILLS } from '../../../../../lib/mock-report.mjs';
import ReportResults from '../../../../../mock-exams/report/ReportResults';
import styles from '../../../../../mock-exams/report/report.module.css';

const LANGUAGE_NAMES = { en: 'English', uz: 'Oʻzbekcha', ru: 'Русский' };
const SKILL_LABELS = { knowledge: 'Knowledge', application: 'Application', reasoning: 'Reasoning' };
const ABSENT_TEXT = { notStarted: 'Has not started', notSubmitted: 'Not submitted', awaitingMark: 'Submitted, no mark yet' };

export default function ClassroomReportPage() {
    const { classId, summativeId } = useParams();
    const { user, loading: authLoading } = useAuth();
    const { getClass, loading: dataLoading, refreshAll } = useData();
    const cls = getClass(classId);
    const exam = cls?.summatives?.find(item => item.id === summativeId);
    const teacher = canManageClassroom(cls, user);
    const storageKey = `focused_report_tags_${user?.id || 'guest'}_${summativeId}`;
    const [language, setLanguage] = useState('en');
    const [showRank, setShowRank] = useState(true);
    const [overrides, setOverrides] = useState({});
    const [status, setStatus] = useState('');

    useEffect(() => {
        try { setOverrides(sanitizeTagOverrides(JSON.parse(localStorage.getItem(storageKey) || 'null'))); } catch { setOverrides({}); }
    }, [storageKey]);
    const saveOverrides = next => {
        const clean = sanitizeTagOverrides(next);
        setOverrides(clean);
        try { localStorage.setItem(storageKey, JSON.stringify(clean)); } catch { setStatus('Tags work on this page but could not be remembered on this device.'); }
    };
    const setTag = (label, field, value) => saveOverrides({ ...overrides, [label]: { ...(overrides[label] || {}), [field]: value } });

    const report = useMemo(() => (exam && teacher ? buildClassroomReport(exam, cls.students || [], { overrides }) : null), [exam, teacher, cls?.students, overrides]);

    if (authLoading || (!cls && dataLoading)) return <div className="container" style={{ padding: '64px', textAlign: 'center' }}><div className="spinner" /></div>;
    if (!exam || !teacher) return <div className="container" style={{ padding: '64px' }}><h1>Report unavailable</h1><p style={{ margin: '16px 0' }}>This report is only available to the teachers of this class.</p><Link href="/classes" className="btn btn-primary">My classes</Link></div>;

    const notes = <div>
        {report.provisionalCount > 0 && <p className={styles.warnings} role="status">{report.provisionalCount} student{report.provisionalCount === 1 ? ' has' : 's have'} a provisional mark that you have not confirmed yet. The report updates when you confirm or change it.</p>}
        {report.adjustedCount > 0 && <p className={styles.warnings} role="status">{report.adjustedCount} total mark{report.adjustedCount === 1 ? ' was' : 's were'} changed by a teacher. Ranks use the final total. Topic and skill figures use the marks recorded for each question.</p>}
        {report.noBreakdownCount > 0 && <p className={styles.warnings} role="status">{report.noBreakdownCount} paper{report.noBreakdownCount === 1 ? ' has' : 's have'} a total but no question-by-question marks, so {report.noBreakdownCount === 1 ? 'it is' : 'they are'} ranked without a topic breakdown.</p>}
        {report.absent.length > 0 && <details className={styles.message}><summary>{report.absent.length} student{report.absent.length === 1 ? '' : 's'} not in this report</summary><ul>{report.absent.map(item => <li key={item.id}>{item.name} — {ABSENT_TEXT[item.status]}</li>)}</ul></details>}
    </div>;

    return <div className={styles.page} lang="en">
        <nav className={styles.breadcrumbs} aria-label="Report navigation"><Link href={`/classroom/${classId}/summative/${summativeId}`}>← {exam.name}</Link><Link href={`/classroom/${classId}`}>{cls.name}</Link></nav>
        <header className={styles.header}>
            <p className={styles.eyebrow}>CLASS REPORT</p>
            <h1>{exam.name}</h1>
            <p>Marks, weak topics and subtopics, how well each student knows and applies the material, and their rank in {cls.name}. Built from the marks saved in this classroom, so it stays available after the summative is assigned, submitted and marked.</p>
        </header>
        <div className={styles.tool}>
            <section className={styles.panel} aria-labelledby="options-heading">
                <div className={styles.panelHead}><div><p className={styles.eyebrow}>OPTIONS</p><h2 id="options-heading">Language, ranking and tags</h2></div><div className={styles.row}><button type="button" className={styles.secondary} onClick={() => refreshAll()} disabled={dataLoading}>Refresh marks</button></div></div>
                <p className={styles.privacy}><strong>Teachers only.</strong> Ranks and other students' names are never shown to students. Reports are built in your browser from marks already saved in this class.</p>
                <div className={styles.fields}>
                    <label>Report and message language<select value={language} onChange={event => setLanguage(event.target.value)}>{REPORT_LANGUAGES.map(code => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}</select></label>
                </div>
                <label className={styles.check}><input type="checkbox" checked={showRank} onChange={event => setShowRank(event.target.checked)} /> Show each student's class rank in their report and parent message</label>
                {report.questions.length > 0 && <details className={styles.message}>
                    <summary>Question tags: topic, subtopic and skill{report.key.hasSubtopics || report.key.hasSkills ? '' : ' (none yet)'}</summary>
                    <p className={styles.hint}>Newly generated exams are tagged automatically. For older exams or uploaded papers, add tags here to get subtopic and knowledge-versus-application results. They are saved on this device only and do not change the assessment.</p>
                    <div style={{ overflowX: 'auto' }}><table className={styles.topicTable}><thead><tr><th scope="col">Question</th><th scope="col">Topic</th><th scope="col">Subtopic</th><th scope="col">Skill</th></tr></thead>
                        <tbody>{report.questions.map(question => {
                            const own = overrides[question.label] || {};
                            return <tr key={question.label}>
                                <th scope="row">{question.label}<small className={styles.parentTopic}>{question.marks} mark{question.marks === 1 ? '' : 's'}</small></th>
                                <td><input aria-label={`Topic for question ${question.label}`} value={own.topic ?? ''} placeholder={question.topic} maxLength={120} onChange={event => setTag(question.label, 'topic', event.target.value)} /></td>
                                <td><input aria-label={`Subtopic for question ${question.label}`} value={own.subtopic ?? ''} placeholder={question.subtopic || 'Subtopic'} maxLength={120} onChange={event => setTag(question.label, 'subtopic', event.target.value)} /></td>
                                <td><select aria-label={`Skill for question ${question.label}`} value={own.skill ?? ''} onChange={event => setTag(question.label, 'skill', event.target.value)}><option value="">{question.skill ? `${SKILL_LABELS[question.skill]} (from exam)` : 'Not set'}</option>{SKILLS.map(skill => <option key={skill} value={skill}>{SKILL_LABELS[skill]}</option>)}</select></td>
                            </tr>;
                        })}</tbody></table></div>
                    <div className={styles.row}><button type="button" className={styles.ghost} onClick={() => saveOverrides({})}>Clear my tags</button></div>
                </details>}
                <p className={styles.status} role="status" aria-live="polite">{status}</p>
            </section>
            {report.graded.length > 0
                ? <ReportResults graded={report.graded} keyData={report.key} centre={cls.name} test={exam.name} language={language} showRank={showRank} onStatus={setStatus} fileName="class-report.csv" stepLabel="RESULTS" notes={notes} />
                : <section className={styles.panel}><h2>No marked papers yet</h2><p className={styles.hint}>The report appears as soon as at least one student has submitted and has a mark, including a provisional one. Students who have not submitted are never counted as zero.</p>{notes}</section>}
        </div>
    </div>;
}
