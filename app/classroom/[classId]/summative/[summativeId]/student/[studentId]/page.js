'use client';
import AICost from '../../../../../../components/AICost';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../../../../../contexts/AuthContext';
import { useData } from '../../../../../../contexts/DataContext';
import { apiRequest, authFetch } from '../../../../../../lib/api-client';
import { readExamFiles } from '../../../../../../lib/exam-files';
import { canViewExamResults, isPaperSubmitted, normalizeAnswers } from '../../../../../../lib/exam-validation.mjs';
import { canManageClassroom } from '../../../../../../lib/classroom-controls.mjs';
import { useLanguage } from '../../../../../../contexts/LanguageContext';
import ExamTranscriptionReview, { ExamTranscriptionEvidence } from '../../../../../../components/ExamTranscriptionReview';
import { examTranscriptionCopy } from '../../../../../../lib/exam-transcription-copy.mjs';

function downloadFile(file) {
    if (!file.base64) return;
    const bytes = Uint8Array.from(atob(file.base64), char => char.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: file.type }));
    const link = document.createElement('a'); link.href = url; link.download = file.name || 'student-paper'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export default function StudentSummativePage() {
    const { classId, summativeId, studentId } = useParams();
    const { user, loading: authLoading } = useAuth();
    const { language } = useLanguage();
    const transcriptCopy = examTranscriptionCopy[language] || examTranscriptionCopy.en;
    const { getClass, loading: dataLoading, uploadStudentPaper, updateStudentMark, saveStudentPaper, refreshAll } = useData();
    const cls = getClass(classId), exam = cls?.summatives?.find(item => item.id === summativeId);
    const teacher = canManageClassroom(cls, user);
    const student = cls?.students?.find(item => item.userId === studentId);
    const ownPaper = studentId === user?.id && !!student;
    const paper = exam?.studentPapers?.[studentId];
    const [busy, setBusy] = useState(false);
    const [transcriptionReview, setTranscriptionReview] = useState(null);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [mark, setMark] = useState('');
    const [feedback, setFeedback] = useState('');
    const [now, setNow] = useState(Date.now());
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const [sending, setSending] = useState(false);
    const fileInput = useRef(null);
    const reviewScope = `${user?.id || ''}:${classId}:${summativeId}:${studentId}`, scopeRef = useRef(reviewScope);
    scopeRef.current = reviewScope;
    useEffect(() => { setTranscriptionReview(null); setError(''); setNotice(''); }, [reviewScope]);
    const visible = canViewExamResults(exam, paper, teacher, now);
    const closed = !!exam?.available_until && now >= new Date(exam.available_until).getTime();
    const upcoming = !!exam?.available_from && now < new Date(exam.available_from).getTime();
    const submitted = isPaperSubmitted(paper);
    const total = Number(exam?.totalMarks || exam?.total_marks || 100);
    const displayMark = teacher ? paper?.provisional_mark ?? paper?.mark : paper?.mark;
    useEffect(() => { setMark(displayMark ?? ''); setFeedback(paper?.feedback || ''); }, [displayMark, paper?.feedback]);
    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);

    const grade = async (files, correction = null) => {
        const owner = reviewScope;
        const request = { classId, summativeId, studentId, paperFiles: files, studentAnswers: paper?.answers || {} };
        if (correction && teacher) Object.assign(request, { confirmedTranscription: true, studentAnswers: correction.answers, paperText: correction.paperText });
        const response = await apiRequest('/api/grade-paper', request);
        if (scopeRef.current !== owner) return { stale: true };
        setTranscriptionReview(response.requiresTranscriptionReview === true ? response : null);
        await refreshAll();
        return response;
    };
    const upload = async fileList => {
        if (!fileList?.length || busy || (!teacher && (submitted || closed || upcoming))) return;
        setBusy(true); setError(''); setNotice('');
        try {
            const files = await readExamFiles(fileList);
            const saved = await uploadStudentPaper(classId, summativeId, studentId, { files });
            if (!saved?.success) throw new Error(saved?.error || 'The paper could not be saved.');
            // Preserve the original document even when AI is unavailable or the rubric is missing.
            try { const response = await grade(files); if (response.stale) return; setNotice(response.requiresTranscriptionReview ? 'Paper saved. Its handwriting needs teacher review before a provisional mark can be produced.' : 'Paper saved and provisionally graded. AI marks need teacher review.'); }
            catch (gradingError) { setNotice(`Paper saved and awaiting teacher review. ${gradingError.message}`); }
        } catch (err) { setError(err.message); }
        finally { setBusy(false); if (fileInput.current) fileInput.current.value = ''; }
    };
    const regrade = async () => {
        setBusy(true); setError('');
        try { const response = await grade((paper?.files || []).filter(file => file.base64)); if (response.stale) return; setNotice(response.requiresTranscriptionReview ? 'Review and correct the extracted work before requesting a provisional mark.' : 'Provisional automated marks saved for teacher review.'); }
        catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    const confirmTranscription = async correction => {
        if (!teacher || busy) return;
        setBusy(true); setError(''); setNotice('');
        try { const response = await grade([], correction); if (response.stale) return; setNotice(response.requiresTranscriptionReview ? 'The work still needs review. Check the original submission.' : 'Corrected reading provisionally marked. Original submitted files and answers are preserved. Confirm the final mark in teacher review.'); }
        catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    const saveReview = async event => {
        event.preventDefault();
        const value = Number(mark);
        if (mark === '' || !Number.isInteger(value) || value < 0 || value > total) { setError(`Enter a whole-number mark between 0 and ${total}.`); return; }
        setBusy(true); setError('');
        try { await updateStudentMark(classId, summativeId, studentId, value); await saveStudentPaper(classId, summativeId, { feedback: feedback.trim(), submitted_at: paper?.submitted_at || new Date().toISOString() }, studentId); setNotice('Teacher review saved.'); }
        catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };
    const ask = async event => {
        event.preventDefault();
        if (!chatInput.trim() || sending || !visible) return;
        const message = { role: 'user', content: chatInput.trim() };
        const context = `Help explain this student's published exam feedback. Assessment: ${exam.name}. Score: ${paper?.mark}/${total}. Feedback: ${paper?.feedback || paper?.grading_results?.overallFeedback || 'None'}. Per-question feedback: ${JSON.stringify(paper?.grading_results?.results || [])}. You cannot change marks. Refer grading disputes to the teacher.`;
        setChatMessages(prev => [...prev, message]); setChatInput(''); setSending(true);
        try {
            const response = await authFetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: context }, ...chatMessages, message] }) });
            if (!response.ok) { const data = await response.json(); throw new Error(data.error || 'The tutor is unavailable.'); }
            const data = await response.json();
            if (!data.response?.trim()) throw new Error('The tutor returned an empty response. Please retry.');
            setChatMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
        } catch (err) { setChatMessages(prev => [...prev, { role: 'assistant', content: err.message }]); }
        finally { setSending(false); }
    };

    if (authLoading || (!cls && dataLoading)) return <div className="container" style={{ padding: '64px' }}><div className="spinner" /></div>;
    if (!exam || !student || (!teacher && !ownPaper)) return <div className="container" style={{ padding: '64px' }}><h1>Paper unavailable</h1><p style={{ margin: '16px 0' }}>This paper was removed or your account does not have access.</p><Link href="/classes" className="btn btn-primary">My classes</Link></div>;
    let answerList = [];
    try { if (paper?.answers && exam.questions?.length) answerList = normalizeAnswers(paper.answers, exam.questions); } catch {}
    return <div className="page-enter"><div className="container" style={{ maxWidth: '950px', padding: 'var(--space-xl) var(--space-lg)' }}>
        <Link href={`/classroom/${classId}/summative/${summativeId}`} style={{ color: 'var(--text-secondary)' }}>← {exam.name}</Link>
        <div style={{ margin: '24px 0', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}><div><h1>{teacher ? `${student.name}'s paper` : 'My assessment paper'}</h1><p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>{exam.name} · {total} marks</p></div>{visible && displayMark != null && <div className="card" style={{ padding: '16px 24px' }}><span style={{ color: 'var(--text-secondary)' }}>{paper.provisional_mark != null ? 'Provisional AI mark — confirm in teacher review' : paper.grading_results?.reviewRequired ? paper.grading_results.gradingMethod === 'objective' ? 'Provisional answer-key mark' : 'Provisional AI mark' : 'Teacher mark'}</span><h2>{displayMark} / {total}</h2></div>}</div>
        {error && <p role="alert" style={{ color: 'var(--color-red)', margin: '16px 0' }}>{error}</p>}
        {notice && <p role="status" style={{ margin: '16px 0' }}>{notice}</p>}
        {submitted && <p style={{ marginBottom: '20px' }}>Submission saved{paper?.mark == null ? ' — awaiting teacher review.' : '.'}</p>}
        {!teacher && submitted && !visible && <div className="card" style={{ padding: '24px', marginBottom: '24px' }}><h2>Results under review</h2><p style={{ marginTop: '12px', color: 'var(--text-secondary)' }}>Your submission is saved. Marks and examiner feedback will appear when your teacher releases them or the result window opens.</p></div>}
        {(teacher || (!submitted && !closed && !upcoming)) && <div className="card" style={{ padding: '24px', marginBottom: '24px' }}><h2>Upload scanned work</h2><p><AICost feature="grade" /> for AI review; answer-key checks are free.</p><p style={{ color: 'var(--text-secondary)', margin: '12px 0' }}>PDF, JPEG, PNG, WebP or text. Up to 5 documents, 1.5 MB each and 3 MB combined. The original work is saved even if AI grading fails.</p><p style={{ color: 'var(--text-secondary)', margin: '12px 0', lineHeight: 1.8 }}>{transcriptCopy.pageHint}</p><input ref={fileInput} type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" disabled={busy} onChange={e => upload(e.target.files)} style={{ maxWidth: '100%' }} />{busy && <p role="status" style={{ marginTop: '12px' }}>Saving and reviewing the paper…</p>}</div>}
        {teacher && transcriptionReview && <ExamTranscriptionReview key={`${classId}:${summativeId}:${studentId}`} review={transcriptionReview} assessment={exam} language={language} busy={busy} confirmLabel={transcriptCopy.confirmAndCheck} onConfirm={confirmTranscription} onCancel={() => setTranscriptionReview(null)}/>}
        {!!paper?.files?.length && <div className="card" style={{ padding: '24px', marginBottom: '24px' }}><h2 style={{ marginBottom: '16px' }}>Submitted documents</h2>{paper.files.map((file, index) => <div key={index} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', padding: '12px 0' }}><span>{file.name}</span>{file.base64 ? <button className="btn btn-outline btn-sm" onClick={() => downloadFile(file)}>Download original</button> : file.url?.startsWith('https://') ? <a href={file.url} className="btn btn-outline btn-sm" target="_blank" rel="noopener noreferrer">Open document</a> : <span style={{ color: 'var(--text-tertiary)' }}>Document content unavailable</span>}</div>)}</div>}
        {visible && paper?.feedback && <div className="card" style={{ padding: '24px', marginBottom: '24px' }}><h2>Examiner feedback</h2><p style={{ marginTop: '12px', whiteSpace: 'pre-wrap' }}>{paper.feedback}</p></div>}
        {visible && <ExamTranscriptionEvidence evidenceSource={paper?.grading_results?.evidenceSource} rows={paper?.grading_results?.transcriptions?.filter(row => row.questionId === 'paper') || []} language={language}/> }
        {answerList.map(item => { const question = exam.questions.find(q => String(q.id) === String(item.questionId)); const result = visible ? paper?.grading_results?.results?.find(r => String(r.questionId) === String(item.questionId)) : null; return <div className="card" key={item.questionId} style={{ padding: '24px', marginBottom: '20px' }}><h3>Question {item.questionId}{result ? ` · ${result.marksAwarded} / ${result.marksAvailable}` : ''}</h3><p style={{ margin: '12px 0' }}>{question?.text}</p><p style={{ whiteSpace: 'pre-wrap', padding: '16px', background: 'var(--bg-secondary)', borderRadius: '8px' }}>{item.answer}</p>{result && <p style={{ marginTop: '16px', whiteSpace: 'pre-wrap', color: 'var(--text-secondary)' }}>{result.feedback}</p>}{visible && <ExamTranscriptionEvidence evidenceSource={paper?.grading_results?.evidenceSource} rows={paper?.grading_results?.transcriptions?.filter(row => row.questionId === String(item.questionId)) || []} language={language}/>}</div>; })}
        {visible && !answerList.length && paper?.grading_results?.results?.map(item => <div className="card" key={item.questionId} style={{ padding: '24px', marginBottom: '16px' }}><h3>Question {item.questionId} · {item.marksAwarded} / {item.marksAvailable}</h3><p style={{ marginTop: '12px' }}>{item.feedback}</p><ExamTranscriptionEvidence evidenceSource={paper?.grading_results?.evidenceSource} rows={paper?.grading_results?.transcriptions?.filter(row => row.questionId === String(item.questionId)) || []} language={language}/></div>)}
        {teacher && <form className="card" style={{ padding: '24px', marginTop: '24px' }} onSubmit={saveReview}><h2>Teacher review</h2><div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'end', margin: '16px 0' }}><div><label className="form-label" htmlFor="review-mark">Mark (out of {total})</label><input id="review-mark" className="form-input" type="number" min="0" max={total} value={mark} onChange={e => setMark(e.target.value)} /></div><AICost feature="grade" /><button type="button" className="btn btn-outline" disabled={busy || !paper} onClick={regrade}>Retry automated grading</button></div><p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>Exact multiple-choice marking is free. The displayed token cost applies when AI review is needed.</p><label className="form-label" htmlFor="review-feedback">Feedback to the student</label><textarea id="review-feedback" className="form-input" rows={5} maxLength={20000} value={feedback} onChange={e => setFeedback(e.target.value)} /><button className="btn btn-primary" disabled={busy} style={{ marginTop: '16px' }}>{busy ? 'Saving…' : 'Save teacher review'}</button></form>}
        {!teacher && visible && paper?.grading_results && <div className="card" style={{ padding: '24px', marginTop: '24px' }}><h2>Understand your feedback</h2><AICost feature="chat" /><p style={{ color: 'var(--text-secondary)', margin: '12px 0' }}>Ask about the concepts and marking feedback. Questions use AI credits. Grade disputes should go to your teacher.</p><div aria-live="polite">{chatMessages.map((message, index) => <p key={index} style={{ padding: '12px', whiteSpace: 'pre-wrap', background: message.role === 'user' ? 'var(--bg-secondary)' : 'transparent' }}><strong>{message.role === 'user' ? 'You' : 'Tutor'}: </strong>{message.content || 'Thinking…'}</p>)}</div><form onSubmit={ask} style={{ display: 'flex', gap: '12px', marginTop: '16px' }}><input className="form-input" aria-label="Question about feedback" maxLength={2000} value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Why did I lose a mark on question 2?" disabled={sending} /><button className="btn btn-primary" disabled={sending || !chatInput.trim()}>{sending ? 'Thinking…' : 'Ask'}</button></form></div>}
    </div></div>;
}
