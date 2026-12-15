'use client';
import { uiLocale } from '../../../../lib/ui-locale.mjs';
import AICost from '../../../../components/AICost';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../../contexts/AuthContext';
import { useData } from '../../../../contexts/DataContext';
import { readExamFiles } from '../../../../lib/exam-files';
import { canViewExamResults, getExamDeadline, isPaperSubmitted } from '../../../../lib/exam-validation.mjs';
import { canManageClassroom } from '../../../../lib/classroom-controls.mjs';
import { createExitCounter, describeExits, watchExamExits } from '../../../../lib/exam-focus.mjs';
import ExamLockTips from '../../../../components/ExamLockTips';

const toLocalInput = value => {
    if (!value) return '';
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export default function SummativePage() {
    const { classId, summativeId } = useParams();
    const { user, loading: authLoading } = useAuth();
    const { getClass, loading: dataLoading, updateSummative, updateMarkScheme, submitAIExam, saveStudentPaper, refreshAll } = useData();
    const cls = getClass(classId);
    const exam = cls?.summatives?.find(item => item.id === summativeId);
    const teacher = canManageClassroom(cls, user);
    const enrolled = cls?.students?.some(student => student.userId === user?.id);
    const paper = exam?.studentPapers?.[user?.id];
    const submitted = isPaperSubmitted(paper);
    const draftKey = `focused_exam_${user?.id}_${summativeId}`;
    const [active, setActive] = useState(false);
    const [answers, setAnswers] = useState({});
    const [localStartedAt, setLocalStartedAt] = useState(null);
    const [now, setNow] = useState(Date.now());
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [warnings, setWarnings] = useState(0);
    const [outOfFullscreen, setOutOfFullscreen] = useState(false);
    const [editing, setEditing] = useState(false);
    const [settings, setSettings] = useState({});
    const [rubricText, setRubricText] = useState('');
    const [rubricFiles, setRubricFiles] = useState([]);
    const submitBusy = useRef(false);
    const expiredSent = useRef(false);
    const answerRef = useRef(answers);
    const actionRef = useRef({ submitAIExam, saveStudentPaper });
    actionRef.current = { submitAIExam, saveStudentPaper };
    answerRef.current = answers;
    const currentPaper = { ...paper, started_at: paper?.started_at || localStartedAt };
    const deadline = getExamDeadline(exam, currentPaper);
    const seconds = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
    const upcoming = !!exam?.available_from && now < new Date(exam.available_from).getTime();
    const closed = !!exam?.available_until && now >= new Date(exam.available_until).getTime();
    const visible = canViewExamResults(exam, paper, teacher, now);

    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
    useEffect(() => {
        if (!user || !exam) return;
        try {
            const stored = JSON.parse(localStorage.getItem(draftKey) || 'null');
            if (stored && !submitted) { setAnswers(stored.answers || {}); setLocalStartedAt(stored.startedAt || null); }
            else if (paper?.answers) setAnswers(paper.answers);
        } catch { /* A damaged local draft does not prevent opening the exam. */ }
    }, [draftKey, !!exam, submitted]);
    useEffect(() => {
        if (!active) return;
        try { localStorage.setItem(draftKey, JSON.stringify({ answers, startedAt: currentPaper.started_at })); }
        catch { setNotice('Local autosave is unavailable. Keep this page open until you submit.'); }
    }, [answers, active, draftKey, currentPaper.started_at]);

    const submit = async (automatic = false) => {
        if (submitBusy.current || submitted) return;
        if (!automatic && !confirm('Submit this assessment? Your answers will be locked.')) return;
        submitBusy.current = true; setBusy(true); setError('');
        try {
            const response = await actionRef.current.submitAIExam(classId, summativeId, answerRef.current, { submitted_at: new Date().toISOString(), violations_count: warnings, auto_submitted: automatic });
            if (!response?.success) throw new Error(response?.error || 'The submission could not be saved.');
            localStorage.removeItem(draftKey);
            setActive(false);
            if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
            setNotice(response.gradingError ? `Your answers are saved and awaiting teacher review. ${response.gradingError}` : 'Your answers were submitted. Automated marks are provisional until reviewed by your teacher.');
        } catch (err) { setError(`Submission failed: ${err.message}. Your draft is kept on this device; use Submit to retry.`); }
        finally { submitBusy.current = false; setBusy(false); }
    };
    useEffect(() => {
        if (active && seconds === 0 && !expiredSent.current) { expiredSent.current = true; submit(true); }
    }, [active, seconds]);
    useEffect(() => {
        if (!active || !exam?.proctoring) return;
        const record = createExitCounter({ onExit: reason => {
            if (submitBusy.current) return;
            setWarnings(value => value + 1);
            setNotice('You left the exam window. This was recorded for your teacher to review.');
            actionRef.current.saveStudentPaper(classId, summativeId, { violation_trigger: reason, violation_time: new Date().toISOString() }).catch(err => setError(`Could not save the exam event: ${err.message}`));
        } });
        const stopWatching = watchExamExits(document, window, record);
        const screen = () => setOutOfFullscreen(!document.fullscreenElement);
        document.addEventListener('fullscreenchange', screen);
        return () => { stopWatching(); document.removeEventListener('fullscreenchange', screen); };
    }, [active, exam?.proctoring, classId, summativeId]);

    const start = async () => {
        if (!enrolled || submitted || upcoming || closed || !exam?.questions?.length) return;
        setBusy(true); setError('');
        try {
            const startedAt = paper?.started_at || localStartedAt || new Date().toISOString();
            await saveStudentPaper(classId, summativeId, { started_at: startedAt, progress: { answeredCount: Object.values(answers).filter(Boolean).length, totalQuestions: exam.questions.length } });
            setLocalStartedAt(startedAt); expiredSent.current = false; setActive(true);
            if (exam.proctoring && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => setNotice('Fullscreen is unavailable on this device. Your teacher can review recorded exam events.'));
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    const openSettings = () => {
        setSettings({ name: exam.name, timeLimit: exam.time_limit || '', availableFrom: toLocalInput(exam.available_from), availableUntil: toLocalInput(exam.available_until), timerMode: exam.timer_mode || 'on_open', resultsMode: exam.results_mode || 'manual', proctoring: !!exam.proctoring });
        setEditing(true); setError('');
    };
    const saveSettings = async event => {
        event.preventDefault();
        if (!settings.name?.trim()) { setError('Enter an assessment title.'); return; }
        if (settings.availableFrom && settings.availableUntil && new Date(settings.availableUntil) <= new Date(settings.availableFrom)) { setError('The closing time must be after the opening time.'); return; }
        if (settings.resultsMode === 'after_close' && !settings.availableUntil) { setError('Set a closing time for results to become visible after close.'); return; }
        if (settings.timeLimit && (!Number.isInteger(Number(settings.timeLimit)) || Number(settings.timeLimit) < 1 || Number(settings.timeLimit) > 480)) { setError('Use a time limit between 1 and 480 minutes.'); return; }
        setBusy(true); setError('');
        try {
            await updateSummative(classId, summativeId, { ...settings, name: settings.name.trim(), timeLimit: Number(settings.timeLimit) || null, availableFrom: settings.availableFrom ? new Date(settings.availableFrom).toISOString() : null, availableUntil: settings.availableUntil ? new Date(settings.availableUntil).toISOString() : null });
            setEditing(false); setNotice('Assessment settings saved.');
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    const saveRubric = async () => {
        if (!rubricFiles.length && !rubricText.trim()) { setError('Paste the marking criteria or attach a mark scheme.'); return; }
        setBusy(true); setError('');
        try { await updateMarkScheme(classId, summativeId, { text: rubricText.trim(), files: rubricFiles }); setNotice('Mark scheme saved.'); }
        catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    if (authLoading || (!cls && dataLoading)) return <div className="container" style={{ padding: '64px', textAlign: 'center' }}><div className="spinner" /></div>;
    if (!exam || (!teacher && !enrolled)) return <div className="container" style={{ padding: '64px' }}><h1>Assessment unavailable</h1><p style={{ margin: '16px 0' }}>This assessment was removed or your account does not have access.</p><Link href="/classes" className="btn btn-primary">My classes</Link></div>;

    return <div className="page-enter"><div className="container" style={{ maxWidth: '1100px', padding: 'var(--space-xl) var(--space-lg)' }}>
        <Link href={`/classroom/${classId}`} style={{ color: 'var(--text-secondary)' }}>← {cls.name}</Link>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', margin: '24px 0' }}><div><h1>{exam.name}</h1><p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{exam.curriculum} {exam.subject} · {exam.totalMarks || exam.total_marks} marks · {exam.time_limit ? `${exam.time_limit} minutes` : 'Untimed'}</p></div>
            {teacher && <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}><Link href={`/classroom/${classId}/summative/${summativeId}/report`} className="btn btn-primary">Class report</Link><button className="btn btn-secondary" onClick={openSettings}>Edit assessment</button><button className="btn btn-outline" disabled={busy} onClick={async () => { setBusy(true); try { await updateSummative(classId, summativeId, { resultsVisible: !(exam.results_visible || exam.resultsVisible) }); } catch (err) { setError(err.message); } finally { setBusy(false); } }}>{exam.results_visible || exam.resultsVisible ? 'Hide results' : 'Release results'}</button><button className="btn btn-ghost" disabled={dataLoading} onClick={() => refreshAll()}>Refresh</button></div>}
        </div>
        {error && <p role="alert" style={{ color: 'var(--color-red)', margin: '16px 0' }}>{error}</p>}
        {notice && <p role="status" style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>{notice}</p>}
        {teacher && editing && <form className="card" onSubmit={saveSettings} style={{ padding: '24px', marginBottom: '24px' }}><h2 style={{ marginBottom: '16px' }}>Assessment settings</h2><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {[['name', 'Title', 'text'], ['timeLimit', 'Time limit (minutes)', 'number'], ['availableFrom', 'Opens at', 'datetime-local'], ['availableUntil', 'Closes at', 'datetime-local']].map(([key, label, type]) => <div key={key}><label className="form-label" htmlFor={`exam-${key}`}>{label}</label><input id={`exam-${key}`} className="form-input" type={type} value={settings[key]} onChange={e => setSettings(prev => ({ ...prev, [key]: e.target.value }))} /></div>)}
            <div><label className="form-label" htmlFor="exam-result-mode">Results visible</label><select id="exam-result-mode" className="form-input" value={settings.resultsMode} onChange={e => setSettings(prev => ({ ...prev, resultsMode: e.target.value }))}><option value="manual">When teacher releases</option><option value="immediate">After submission</option><option value="after_close">After closing time</option></select></div>
            <div><label className="form-label" htmlFor="exam-timer-mode">Timer starts</label><select id="exam-timer-mode" className="form-input" value={settings.timerMode} onChange={e => setSettings(prev => ({ ...prev, timerMode: e.target.value }))}><option value="on_open">When student first opens</option><option value="on_assign">At opening / assignment time</option></select></div>
            <label><input type="checkbox" checked={settings.proctoring} onChange={e => setSettings(prev => ({ ...prev, proctoring: e.target.checked }))} /> Record exam window changes</label>
        </div><div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}><button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button><button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button></div></form>}
        {teacher ? <>
            {!exam.questions?.length && <div className="card" style={{ padding: '24px', marginBottom: '24px' }}><h2>Mark scheme for uploaded papers</h2><p style={{ color: 'var(--text-secondary)', margin: '12px 0' }}>Include questions, expected answers and mark allocations. Current scheme: {exam.markScheme || exam.mark_scheme ? 'saved' : 'missing'}.</p><textarea className="form-input" rows={6} maxLength={40000} value={rubricText} onChange={e => setRubricText(e.target.value)} placeholder="Paste the mark scheme here" aria-label="Mark scheme text" /><input type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" disabled={busy} onChange={async e => { try { setRubricFiles(await readExamFiles(e.target.files)); setError(''); } catch (err) { setError(err.message); } }} style={{ margin: '16px 0', maxWidth: '100%' }} /><p>{rubricFiles.map(file => file.name).join(', ')}</p><button className="btn btn-primary" onClick={saveRubric} disabled={busy}>Save mark scheme</button></div>}
            <div className="card" style={{ padding: '24px', overflowX: 'auto' }}><h2 style={{ marginBottom: '16px' }}>Submissions</h2><table className="data-table" style={{ width: '100%' }}><thead><tr><th>Student</th><th>Status</th><th>Score</th><th>Exam events</th><th>Review</th></tr></thead><tbody>{cls.students?.map(student => { const item = exam.studentPapers?.[student.userId]; return <tr key={student.userId}><td>{student.name}</td><td>{item?.mark != null ? 'Graded' : item?.submitted_at || item?.uploaded_at ? 'Awaiting review' : item?.started_at ? 'In progress' : 'Not started'}</td><td>{item?.mark != null ? `${item.mark} / ${exam.totalMarks || exam.total_marks}` : '—'}</td><td>{describeExits(item?.violations)}</td><td><Link href={`/classroom/${classId}/summative/${summativeId}/student/${student.userId}`} className="btn btn-outline btn-sm">View paper</Link></td></tr>; })}</tbody></table>{!cls.students?.length && <p style={{ padding: '20px' }}>No students are enrolled yet. Share your classroom code.</p>}</div>
            {!!exam.questions?.length && <details className="card" style={{ marginTop: '24px', padding: '24px' }}><summary>Questions and teacher mark scheme</summary>{exam.questions.map((q, index) => <div key={q.id || index} style={{ padding: '16px 0' }}><strong>{index + 1}. {q.text} [{q.marks} marks]</strong><p>{(exam.markScheme || exam.mark_scheme || []).find(m => String(m.questionId) === String(q.id))?.answers}</p></div>)}</details>}
        </> : active ? <>
            {exam.proctoring && outOfFullscreen && document.documentElement.requestFullscreen && <div className="card" role="alert" style={{ padding: '12px 16px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}><span>You are outside full screen. Return to keep the exam locked.</span><button className="btn btn-primary" onClick={() => document.documentElement.requestFullscreen().then(() => setOutOfFullscreen(false)).catch(() => setNotice('Full screen could not open on this device.'))}>Return to full screen</button></div>}
            <div className="card" style={{ position: 'sticky', top: '10px', zIndex: 10, padding: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}><span><AICost feature="grade" /> if AI review is needed; answer-key checks are free.</span><strong>{seconds === null ? 'Untimed assessment' : `Time left: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</strong><span>{Object.values(answers).filter(Boolean).length} answers saved on this device</span><button className="btn btn-primary" disabled={busy} onClick={() => submit(false)}>{busy ? 'Submitting…' : 'Submit answers'}</button></div>
            {exam.questions.map((q, index) => { const id = q.id ?? index + 1; return <div key={id} className="card" style={{ padding: '24px', marginBottom: '20px' }}><h3>Question {index + 1} · {q.marks} marks</h3><p style={{ margin: '16px 0', whiteSpace: 'pre-wrap' }}>{q.text}</p>{q.parts?.length ? q.parts.map(part => <div key={part.label} style={{ margin: '16px 0' }}><label className="form-label" htmlFor={`answer-${id}-${part.label}`}>{part.label} {part.text} [{part.marks}]</label><textarea id={`answer-${id}-${part.label}`} className="form-input" rows={4} maxLength={15000} disabled={busy || seconds === 0} value={answers[`${id}_${part.label}`] || ''} onChange={e => setAnswers(prev => ({ ...prev, [`${id}_${part.label}`]: e.target.value }))} /></div>) : q.options?.length ? <fieldset style={{ border: 0 }}><legend className="sr-only">Choose your answer</legend>{q.options.map((option, i) => <label key={i} style={{ display: 'flex', gap: '12px', padding: '12px', margin: '8px 0', border: '1px solid var(--border-subtle)', borderRadius: '8px', cursor: 'pointer' }}><input type="radio" name={`q-${id}`} disabled={busy || seconds === 0} checked={answers[id] === option} onChange={() => setAnswers(prev => ({ ...prev, [id]: option }))} />{option}</label>)}</fieldset> : <textarea className="form-input" rows={5} maxLength={15000} disabled={busy || seconds === 0} aria-label={`Answer to question ${index + 1}`} value={answers[id] || ''} onChange={e => setAnswers(prev => ({ ...prev, [id]: e.target.value }))} />}</div>; })}
        </> : <div className="card" style={{ padding: '32px' }}>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{exam.questions?.length ? `${exam.questions.length} questions. Your draft is saved on this device. Resuming keeps the original timer.` : 'Upload your scanned work. Your teacher can review and grade the submission.'}</p>
            {exam.proctoring && !submitted && <div style={{ marginBottom: '20px' }}><ExamLockTips recorded="teacher" /></div>}
            <p>Opens: {exam.available_from ? new Date(exam.available_from).toLocaleString(uiLocale()) : 'Now'} · Closes: {exam.available_until ? new Date(exam.available_until).toLocaleString(uiLocale()) : 'No scheduled close'}</p>
            {submitted ? <div style={{ marginTop: '24px' }}><strong>Submission saved{paper?.mark == null ? ' — awaiting review' : ''}.</strong><p style={{ margin: '12px 0' }}>{visible ? 'Your available feedback can be viewed below.' : 'Results will be available when the teacher releases them or the scheduled result window opens.'}</p><Link href={`/classroom/${classId}/summative/${summativeId}/student/${user.id}`} className="btn btn-primary">View my paper</Link></div> : upcoming ? <p style={{ marginTop: '24px' }}>This assessment has not opened yet.</p> : closed || seconds === 0 ? <p style={{ marginTop: '24px', color: 'var(--color-red)' }}>The assessment window has closed. Contact your teacher if you need access.</p> : exam.questions?.length ? <button className="btn btn-primary btn-lg" style={{ marginTop: '24px' }} disabled={busy} onClick={start}>{busy ? 'Opening…' : currentPaper.started_at ? 'Resume assessment' : 'Start assessment'}</button> : <Link href={`/classroom/${classId}/summative/${summativeId}/student/${user.id}`} className="btn btn-primary" style={{ marginTop: '24px' }}>Upload my paper</Link>}
        </div>}
    </div></div>;
}
