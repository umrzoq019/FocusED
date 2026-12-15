'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import AICost from '../components/AICost';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { authFetch } from '../lib/api-client';
import { readExamFiles } from '../lib/exam-files';
import { CURRICULUM_SUBJECTS } from '../lib/exam-curricula.mjs';
import { blankExamQuestion, validateDraftExam, validateCombinedExamFiles, paperText } from '../lib/exam-workspace.mjs';
import { ProductIcon } from '../components/AppIcons';
import StudyMath from '../components/StudyMath';
import AssessmentViewSync from '../components/AssessmentViewSync';
import dynamic from 'next/dynamic';
import styles from './creator.module.css';
import ExamScopePicker from '../components/ExamScopePicker';
import { examBlueprintRequest } from '../lib/exam-blueprint.mjs';
import { canManageClassroom } from '../lib/classroom-controls.mjs';
import { assessmentReadiness } from '../lib/assessment-readiness.mjs';
import { parseStudyAssessment } from '../lib/study-assessment-link.mjs';
const ExamChecker = dynamic(() => import('../components/ExamChecker'), { loading: () => <p>Loading paper checker…</p> });
const CambridgeRubricChecker = dynamic(() => import('../components/CambridgeRubricChecker'), { loading: () => <p>Loading Cambridge marking points…</p> });

const TYPES = { short: 'Short answer', mcq: 'Multiple choice', structured: 'Structured', essay: 'Essay' };
const rubric = id => ({ questionId: id, answers: '', markAllocation: '', totalMarks: 1 });
const field = (label, child) => <label>{label}{child}</label>;
const initialSetup = () => ({ curriculum: 'A-level', subject: 'Mathematics', language: 'en', context: '', title: '', numQuestions: 5, totalMarks: '', courseId: '', chapterIds: [], difficulty: 'medium', questionType: 'mixed' });

export default function ExamCreatorPage() {
    const { isAuthenticated, user } = useAuth();
    const { getMyClasses, assignExam, saveExam, exams, deleteExam, dataReady } = useData();
    const [setup, setSetup] = useState(initialSetup);
    const [files, setFiles] = useState([]), [reading, setReading] = useState(false);
    const [mode, setMode] = useState('setup'), [result, setResult] = useState(null), [index, setIndex] = useState(0), [preview, setPreview] = useState('paper');
    const [busy, setBusy] = useState(''), [error, setError] = useState(''), [notice, setNotice] = useState(''), [search, setSearch] = useState('');
    const [assignment, setAssignment] = useState({ classId: '', timeLimit: '', availableFrom: '', availableUntil: '', timerMode: 'on_open', resultsMode: 'manual', proctoring: false });
    const [published, setPublished] = useState(false), [checkerSource, setCheckerSource] = useState('draft');
    const [routeChecker, setRouteChecker] = useState(null);
    const [studySearch, setStudySearch] = useState(null), [studyStatus, setStudyStatus] = useState(null), [studyApplied, setStudyApplied] = useState(null);
    const studyTouched = useRef(false);
    const actor = user?.id || '', actorRef = useRef(actor), stateOwner = useRef(actor), generation = useRef(0), readLock = useRef(false), upload = useRef(null), questionHeading = useRef(null);
    actorRef.current = actor;
    useEffect(() => {
        generation.current++;
        stateOwner.current = actor;
        const openChecker = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view') === 'checker';
        setFiles([]); setReading(false); readLock.current = false; setResult(null); setMode(openChecker ? 'checker' : 'setup'); setBusy(''); setError(''); setNotice(''); setPublished(false); setCheckerSource(openChecker ? 'other' : 'draft');
        setSetup(initialSetup()); setAssignment(previous => ({ ...previous, classId: '' }));
        studyTouched.current = false; setStudyStatus(null); setStudyApplied(null);
    }, [actor]);
    useEffect(() => {
        if (routeChecker === null) return;
        setMode(routeChecker ? 'checker' : result ? 'review' : 'setup');
        if (routeChecker) setCheckerSource(result ? 'draft' : 'other');
    }, [routeChecker]);
    useEffect(() => () => { generation.current++; }, []);
    const live = (owner, attempt) => actorRef.current === owner && generation.current === attempt;
    const clear = () => { setError(''); setNotice(''); };
    const studyRequest = parseStudyAssessment(studySearch || '');
    const matchingStudyStatus = studyStatus?.owner === actor && studyStatus?.key === studyRequest?.key ? studyStatus : null;
    const studyReady = matchingStudyStatus?.status === 'ready';
    const studyBlocked = studySearch === null || Boolean(studyRequest && (studyRequest.error || !studyReady || studyApplied?.owner !== actor || studyApplied?.key !== studyRequest.key));
    const studyScopeMatches = studyReady && setup.courseId === matchingStudyStatus.scope.courseId && setup.chapterIds.length === 1 && setup.chapterIds[0] === matchingStudyStatus.scope.chapterIds[0];
    const studySignInHref = '/login?next=' + encodeURIComponent(studyRequest?.href || '/exam-creator');
    const applyStudyScope = (explicit = false) => {
        if (actorRef.current !== actor || !studyReady || busy || reading) return;
        if (explicit && result && !result.id && !window.confirm('Replace the current unsaved draft with setup for this topic?')) return;
        const scope = matchingStudyStatus.scope;
        generation.current++;
        setSetup(previous => ({ ...previous, curriculum: scope.curriculum, subject: scope.courseName, courseId: scope.courseId, chapterIds: [...scope.chapterIds], context: `Assess only this selected chapter: ${scope.chapterTitle}.` }));
        setStudyApplied({ owner: actor, key: studyRequest.key }); studyTouched.current = false;
        setMode('setup'); setResult(null); setFiles([]); setPublished(false); clear();
    };
    useEffect(() => {
        if (studyReady && !result && !busy && !reading && !studyTouched.current && (studyApplied?.owner !== actor || studyApplied?.key !== studyRequest.key)) applyStudyScope();
    }, [studyStatus, studyRequest?.key, actor, result, busy, reading, studyApplied]);
    const config = (key, value) => { if (actorRef.current === actor) { studyTouched.current = true; setSetup(previous => ({ ...previous, [key]: value, ...(key === 'subject' ? { courseId: '', chapterIds: [] } : {}) })); } };
    const schedule = (key, value) => { if (actorRef.current === actor) setAssignment(previous => ({ ...previous, [key]: value })); };
    const open = exam => {
        if (actorRef.current !== actor) return;
        setResult({ ...exam, curriculum: exam.curriculum || exam.metadata?.curriculum || 'Other', language: exam.language || exam.metadata?.language || 'en' });
        setIndex(0); setMode('review'); setPreview('paper'); setPublished(false); schedule('classId', ''); clear();
    };
    const edit = update => {
        if (actorRef.current !== actor) return;
        setResult(previous => { const next = update(previous); return { ...next, id: undefined, metadata: { ...next.metadata, reviewStale: true } }; }); setPublished(false); setNotice('Draft changed. Check the chapter alignment and marking before saving a new copy.'); setError('');
    };
    const changeQuestion = updates => edit(previous => {
        const questions = previous.questions.map((q, i) => i === index ? { ...q, ...updates } : q);
        const invalidatesCriteria = Object.keys(updates).some(key => ['text', 'marks', 'parts', 'options', 'type'].includes(key));
        return { ...previous, questions, totalMarks: questions.reduce((sum, q) => sum + Number(q.marks || 0), 0), markScheme: previous.markScheme.map((s, i) => i === index ? { ...s, totalMarks: questions[i].marks, ...(invalidatesCriteria ? { criteria: undefined } : {}) } : s) };
    });
    const changeParts = parts => changeQuestion({ parts: parts.map((part, i) => ({ ...part, label: `(${String.fromCharCode(97 + i)})` })), marks: parts.reduce((sum, part) => sum + Number(part.marks || 0), 0) });
    const changeScheme = (key, value) => edit(previous => ({ ...previous, markScheme: previous.markScheme.map((s, i) => i === index ? { ...s, [key]: value, ...(['answers', 'markAllocation'].includes(key) ? { criteria: undefined } : {}) } : s) }));
    const changeCriteria = rows => changeScheme('criteria', rows.length ? rows : undefined);
    const readFiles = async list => {
        if (actorRef.current !== actor || readLock.current || busy) return;
        studyTouched.current = true;
        const owner = actor, attempt = generation.current;
        readLock.current = true; setReading(true); clear();
        try {
            const incoming = await readExamFiles(list);
            if (!live(owner, attempt)) return;
            validateCombinedExamFiles(files, incoming); setFiles(previous => [...previous, ...incoming]);
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) { readLock.current = false; setReading(false); if (upload.current) upload.current.value = ''; } }
    };
    const build = () => { if (actorRef.current !== actor || studyBlocked) return; if (result && !result.id && !window.confirm('Replace the current unsaved draft?')) return; open({ ...setup, title: setup.title.trim() || `${setup.curriculum} ${setup.subject || 'Practice'} Assessment`, questions: [blankExamQuestion()], markScheme: [rubric(1)], totalMarks: 1, generatedAt: new Date().toISOString(), metadata: { curriculum: setup.curriculum, language: setup.language, source: 'authored', requestedTotalMarks: setup.totalMarks === '' ? null : Number(setup.totalMarks) } }); };
    const generate = async () => {
        if (actorRef.current !== actor || !isAuthenticated || busy || reading || studyBlocked) return;
        if (result && !result.id && !window.confirm('Replace the current unsaved draft with a new AI draft?')) return;
        if (!setup.subject.trim() && !setup.context.trim() && !files.length) { setError('Choose a subject, describe a topic or attach source material.'); return; }
        try { examBlueprintRequest(setup, Number(setup.numQuestions)); } catch (error) { setError(error.message); return; }
        const owner = actor, attempt = ++generation.current; setBusy('generate'); clear();
        try {
            const response = await authFetch('/api/generate-exam', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...setup, numQuestions: Number(setup.numQuestions), files }) });
            const data = await response.json();
            if (!live(owner, attempt)) return;
            if (!response.ok) throw new Error(data.error || 'The assessment could not be generated. Your setup is preserved; retry or build it yourself.');
            open({ ...data, title: setup.title.trim() || data.title, curriculum: setup.curriculum, subject: setup.subject, difficulty: setup.difficulty, language: setup.language, generatedAt: new Date().toISOString() });
            setNotice(`${data.metadata?.automaticCorrections ? 'The draft was corrected automatically and passed' : 'Draft passed'} automated scope, answer and rubric checks. A teacher must still review every question before assigning.`);
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) setBusy(''); }
    };
    let checked = null, validationError = '';
    if (result) { try { checked = validateDraftExam(result); } catch (error) { validationError = error.message; } }
    const save = async () => {
        if (actorRef.current !== actor || !checked || !isAuthenticated || busy || result.id) return;
        const owner = actor, attempt = ++generation.current; setBusy('save'); clear();
        try {
            const saved = await saveExam(checked);
            if (!live(owner, attempt)) return;
            if (!saved?.success) throw new Error(saved?.error || 'The assessment could not be saved.');
            setResult({ ...checked, id: saved.id }); setNotice('Assessment saved. Later edits will create a separate copy.');
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) setBusy(''); }
    };
    const assign = async () => {
        if (actorRef.current !== actor || !checked || !assignment.classId || busy) return;
        clear();
        const { availableFrom, availableUntil, timeLimit, resultsMode } = assignment;
        if (availableFrom && availableUntil && new Date(availableUntil) <= new Date(availableFrom)) { setError('The closing time must be after the opening time.'); return; }
        if (resultsMode === 'after_close' && !availableUntil) { setError('Set a closing time before choosing results after close.'); return; }
        if (timeLimit && (!Number.isInteger(Number(timeLimit)) || Number(timeLimit) < 1 || Number(timeLimit) > 480)) { setError('Choose a time limit from 1 to 480 minutes.'); return; }
        const owner = actor, attempt = ++generation.current; setBusy('assign');
        try {
            const saved = await assignExam(assignment.classId, { ...checked, ...assignment, timeLimit: Number(timeLimit) || null, availableFrom: availableFrom ? new Date(availableFrom).toISOString() : null, availableUntil: availableUntil ? new Date(availableUntil).toISOString() : null });
            if (!live(owner, attempt)) return;
            if (!saved?.success) throw new Error(saved?.error || 'The classroom assignment could not be created.');
            setPublished(true); setNotice('Assessment published to the selected classroom.');
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) setBusy(''); }
    };
    const download = answers => {
        if (!checked) return;
        const url = URL.createObjectURL(new Blob([paperText(checked, answers)], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a'); anchor.href = url; anchor.download = `${checked.title.replace(/[^\p{L}\p{N}_-]/gu, '_').slice(0, 80)}-${answers ? 'mark-scheme' : 'student-paper'}.txt`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const selectQuestion = i => { setIndex(i); requestAnimationFrame(() => questionHeading.current?.focus()); };
    const q = result?.questions?.[index], scheme = result?.markScheme?.[index];
    const readiness = result ? assessmentReadiness(result) : null;
    const classes = getMyClasses().filter(c => canManageClassroom(c, user));
    const teacher = user?.role === 'teacher' || user?.role === 'admin' || classes.length > 0;
    const savedExams = (exams || []).filter(exam => `${exam.title} ${exam.subject || ''} ${exam.curriculum || exam.metadata?.curriculum || ''}`.toLowerCase().includes(search.trim().toLowerCase()));
    const button = (text, onClick, disabled = false, primary = false) => <button type="button" className={`btn ${primary ? 'btn-primary' : 'btn-secondary'}`} onClick={event => { if (actorRef.current === actor) return onClick(event); }} disabled={disabled}>{text}</button>;

    if (stateOwner.current !== actor) return <p role="status">Opening your assessment workspace…</p>;

    return <div className={styles.page}>
        <AssessmentViewSync onChange={setRouteChecker} onStudyChange={setStudySearch} />
        <header className={styles.heading}><span className={styles.eyebrow}><ProductIcon name="document" size={18} /> Assessment workspace</span><h1>Create a paper worth learning from.</h1><p>Build your own assessment or start with an AI draft. Review the questions and mark scheme, then save, print or assign it.</p></header>
        <nav className={styles.tabs} aria-label="Assessment workspace">{button('Your draft', () => setMode(result ? 'review' : 'setup'), !!busy, mode === 'review' || mode === 'setup')}{button(`Saved assessments (${exams?.length || 0})`, () => setMode('saved'), !!busy, mode === 'saved')}{button('Paper checker', () => { setMode('checker'); setCheckerSource(checked ? 'draft' : 'other'); }, !!busy, mode === 'checker')}</nav>
        {error && <p className={styles.error} role="alert">{error}</p>}{notice && <p className={styles.notice} role="status">{notice}</p>}
        {!isAuthenticated && <p className={styles.hint}>{studySearch === null ? <span role="status">Opening worksheet setup…</span> : <><Link href={studySignInHref}>Sign in</Link> to generate, save and assign assessments.</>}</p>}
        {studyRequest && <section className={styles.studyContext} aria-label="Topic worksheet setup">
            <strong>{studyReady ? 'Started from your study topic' : 'Worksheet from your study topic'}</strong>
            {studyReady ? <p>{matchingStudyStatus.scope.courseName} · {matchingStudyStatus.scope.chapterTitle}</p> : <p role="status">{studyRequest.error || matchingStudyStatus?.error || (!isAuthenticated ? 'Sign in to verify this topic and load its source chapter.' : 'Verifying the topic against the available course outline…')}</p>}
            {studyReady && studyBlocked && <p>Your existing draft or setup is preserved. Choose “Use this topic” to apply the selected chapter.</p>}
            {studyReady && !studyBlocked && !studyScopeMatches && <p>You changed the paper scope. The link below returns to the original study topic.</p>}
            <div>{studyRequest.returnHref && <Link href={studyRequest.returnHref}>Back to topic</Link>}{studyReady && (studyBlocked || !studyScopeMatches) && <button type="button" className="btn btn-outline btn-sm" disabled={!!busy || reading} onClick={() => applyStudyScope(true)}>Use this topic</button>}{!studyReady && mode !== 'setup' && <button type="button" className="btn btn-outline btn-sm" disabled={!!busy} onClick={() => setMode('setup')}>Review topic setup</button>}<Link href="/exam-creator">Use manual setup</Link></div>
        </section>}
        {mode === 'setup' && <div className={styles.setupGrid}>
            <section className={styles.card}><h2>1. Set the scope</h2><p className={styles.hint}>Use precise syllabus references, skills and exclusions. AI drafts are original practice, not official past papers.</p><fieldset disabled={!!busy} className={styles.fields}><div className={styles.formGrid}>
                {field('Curriculum', <select className="form-input" value={setup.curriculum} onChange={e => { studyTouched.current = true; setSetup(previous => ({ ...previous, curriculum: e.target.value, subject: CURRICULUM_SUBJECTS[e.target.value]?.[0] || '', courseId: '', chapterIds: [] })); }}>{Object.keys(CURRICULUM_SUBJECTS).map(c => <option key={c}>{c}</option>)}</select>)}
                {field('Subject', CURRICULUM_SUBJECTS[setup.curriculum]?.length ? <select className="form-input" value={setup.subject} onChange={e => config('subject', e.target.value)}>{!CURRICULUM_SUBJECTS[setup.curriculum].includes(setup.subject) && <option>{setup.subject}</option>}{CURRICULUM_SUBJECTS[setup.curriculum].map(s => <option key={s}>{s}</option>)}</select> : <input className="form-input" maxLength={200} value={setup.subject} onChange={e => config('subject', e.target.value)} />)}
                <div className={styles.full}><ExamScopePicker actor={actor} value={setup} disabled={!!busy} studyRequest={studyRequest} onStudyStatus={status => { if (actorRef.current === actor && status.owner === actor && status.key === studyRequest?.key) setStudyStatus(status); }} onChange={scope => { if (actorRef.current === actor) { studyTouched.current = true; setSetup(previous => ({ ...previous, ...scope, curriculum: scope.curriculum || previous.curriculum, subject: scope.courseName || previous.subject })); } }} /></div>
                <label className={styles.full}>Assessment title<input className="form-input" maxLength={200} value={setup.title} onChange={e => config('title', e.target.value)} placeholder={`${setup.curriculum} ${setup.subject} Assessment`} /></label>
                <label className={styles.full}>Topic, learning objectives and source context<textarea className="form-input" rows={6} maxLength={20000} value={setup.context} onChange={e => config('context', e.target.value)} placeholder="For example: Cambridge 9709 P1 differentiation. Include stationary points and tangents, with explicit method marks. Exclude integration." /><span className={styles.hint}>{setup.context.length.toLocaleString(uiLocale())} / 20,000 characters</span></label>
                {field('Draft language', <select className="form-input" value={setup.language} onChange={e => config('language', e.target.value)}><option value="en">English</option><option value="uz">O‘zbek</option><option value="ru">Русский</option></select>)}
                {field('Difficulty', <select className="form-input" value={setup.difficulty} onChange={e => config('difficulty', e.target.value)}><option value="easy">Foundation</option><option value="medium">Standard</option><option value="hard">Challenging</option></select>)}
                {field('Number of AI questions', <input className="form-input" type="number" min={1} max={30} value={setup.numQuestions} onChange={e => config('numQuestions', e.target.value)} />)}
                <label>Total marks (paper maximum)<input className="form-input" type="number" min={Number(setup.numQuestions) || 1} max={(Number(setup.numQuestions) || 30) * 100} value={setup.totalMarks} onChange={e => config('totalMarks', e.target.value)} placeholder="e.g. 40" /><span className={styles.hint}>Optional. The question marks must add to this exact total. Leave blank to let the draft choose.</span></label>
                {field('AI question type', <select className="form-input" value={setup.questionType} onChange={e => config('questionType', e.target.value)}><option value="mixed">Mixed</option>{Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>)}
            </div></fieldset></section>
            <aside className={styles.card}><h2>2. Choose your starting point</h2><p className={styles.hint}><AICost feature="exam" difficulty={setup.difficulty} /> after a valid draft is returned. Building and editing your own paper is free.</p><label className={styles.upload}><ProductIcon name="upload" size={25} /><strong>Attach source material</strong><span>PDF, PNG, JPEG, WebP or text. Up to 5 files, 1.5 MB each and 3 MB combined.</span><input ref={upload} type="file" multiple accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" disabled={reading || !!busy} onChange={e => readFiles(e.target.files)} /></label>
                {reading && <p role="status">Reading attachments…</p>}{files.map((file, i) => <div className={styles.fileRow} key={`${file.name}-${i}`}><span>{file.name} · {Math.ceil(file.base64.length * .75 / 1024)} KB</span><button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${file.name}`} disabled={!!busy || reading} onClick={() => setFiles(previous => previous.filter((_, position) => position !== i))}><ProductIcon name="delete" size={16} /></button></div>)}
                <AICost feature="exam" difficulty={setup.difficulty} /><div className={styles.actions}>{button(busy === 'generate' ? 'Preparing AI draft…' : 'Generate AI draft', generate, studyBlocked || !isAuthenticated || !!busy || reading || !Number.isInteger(Number(setup.numQuestions)) || Number(setup.numQuestions) < 1 || Number(setup.numQuestions) > 30 || !!setup.courseId && !setup.chapterIds.length, true)}{button('Build my own paper', build, studyBlocked || !isAuthenticated || !!busy || reading)}</div>{busy === 'generate' && <p role="status" className={styles.hint}>Writing questions, then checking chapter alignment, solutions and mark allocation…</p>}<p className={styles.hint}>Review first; publishing is a separate step. Attach only material you have permission to use.</p>
            </aside>
        </div>}
        {mode === 'review' && result && <>
            <section className={styles.card}><div className={styles.row}><div><h2>Review your assessment</h2><p className={styles.hint}>{result.questions.length} questions · {result.totalMarks} marks · {result.curriculum} {result.subject} · {result.id ? 'Saved copy' : 'Unsaved draft'}</p></div><div className={styles.inlineActions}>{button(busy === 'save' ? 'Saving…' : result.id ? 'Saved' : 'Save assessment', save, !!busy || !checked || !!result.id, true)}{button('Back to setup', () => setMode('setup'), !!busy)}</div></div>
                <div className={styles.formGrid}>{field('Title', <input className="form-input" value={result.title} maxLength={200} disabled={!!busy} onChange={e => edit(previous => ({ ...previous, title: e.target.value }))} />)}{field('Paper maximum marks', <input className="form-input" type="number" min={1} max={3000} placeholder="Use sum of question marks" value={result.metadata?.requestedTotalMarks ?? ''} disabled={!!busy} onChange={e => edit(previous => ({ ...previous, metadata: { ...previous.metadata, requestedTotalMarks: e.target.value === '' ? null : Number(e.target.value) } }))} />)}</div>
                <p className={styles.hint}>The paper currently contains {result.totalMarks} marks. Question and part marks must add up to your chosen maximum before saving or assigning.</p>
                {result.metadata?.selectedChapters?.length > 0 && <details><summary>Selected chapter scope · {result.metadata.selectedChapters.length} chapters</summary><p>{result.metadata.courseName}</p><ol>{result.metadata.selectedChapters.map(chapter => <li key={chapter.id}>{chapter.title}</li>)}</ol></details>}
                {result.metadata?.automatedReview === 'passed' && <p className={styles.hint}>{result.metadata.reviewStale ? 'This draft has been edited since its automated review. Check every question, source and mark allocation again.' : 'Automated chapter, answer and rubric checks passed. Teacher review is still required.'}</p>}
                {validationError && <p className={styles.hint} role="status">Before saving: {validationError}</p>}
                <div className={styles.readiness} aria-label="Paper completeness"><div><span>{readiness.completeQuestions} / {readiness.totalQuestions}</span><small>questions have complete fields</small></div><div><span>{readiness.allocatedMarks}{readiness.targetMarks != null ? ` / ${readiness.targetMarks}` : ''}</span><small>marks allocated{readiness.marksRemaining > 0 ? ` · ${readiness.marksRemaining} still to allocate` : readiness.marksRemaining < 0 ? ` · ${-readiness.marksRemaining} over maximum` : ''}</small></div><div><span>{readiness.ready ? 'Ready to save' : 'Needs editing'}</span><small>Review wording and solutions before sharing.</small></div></div>
                {!readiness.ready && readiness.rows.some(row => !row.complete) && <div className={styles.fixList}><h3>Continue editing</h3>{readiness.rows.filter(row => !row.complete).map(row => <button type="button" key={row.id} onClick={() => selectQuestion(row.index)} disabled={!!busy}><span>Question {row.index + 1}</span><span>{row.issues[0]}</span><ProductIcon name="arrowRight" size={16}/></button>)}</div>}</section>
            <div className={styles.editorGrid}><aside className={styles.card}><h3>Questions</h3><div className={styles.questionNav}>{result.questions.map((question, i) => <button key={question.id} type="button" aria-current={i === index ? 'step' : undefined} disabled={!!busy} onClick={() => selectQuestion(i)}><span>{i + 1}</span><span>{question.topic || TYPES[question.type]}<small>{question.marks || 0} marks · {readiness.rows[i]?.complete ? 'Fields complete' : 'Needs editing'}</small></span></button>)}</div>{button('Add question', () => { const position = result.questions.length; edit(previous => ({ ...previous, questions: [...previous.questions, blankExamQuestion(position)], markScheme: [...previous.markScheme, rubric(position + 1)], totalMarks: previous.totalMarks + 1 })); setIndex(position); }, !!busy || result.questions.length >= 30)}<p className={styles.hint}>Up to 30 questions. Editing a saved assessment creates a new copy.</p></aside>
                {q && <section className={styles.card}><div className={styles.row}><h3 tabIndex={-1} ref={questionHeading}>Question {index + 1}</h3>{button('Remove question', () => { edit(previous => ({ ...previous, questions: previous.questions.filter((_, i) => i !== index).map((item, i) => ({ ...item, id: i + 1 })), markScheme: previous.markScheme.filter((_, i) => i !== index).map((item, i) => ({ ...item, questionId: i + 1 })), totalMarks: previous.totalMarks - Number(q.marks || 0) })); setIndex(Math.max(0, index - 1)); }, !!busy || result.questions.length === 1)}</div><fieldset disabled={!!busy} className={styles.fields}><div className={styles.formGrid}>
                    {field('Type', <select className="form-input" value={q.type} onChange={e => changeQuestion({ type: e.target.value, options: e.target.value === 'mcq' ? ['', '', '', ''] : null, parts: e.target.value === 'structured' ? [{ label: '(a)', text: '', marks: 1 }] : null, marks: 1 })}>{Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>)}
                    {field('Marks', <input className="form-input" type="number" min={1} max={100} value={q.marks} disabled={q.type === 'structured'} onChange={e => changeQuestion({ marks: e.target.value })} />)}
                    <label className={styles.full}>Topic<input className="form-input" maxLength={200} value={q.topic} onChange={e => changeQuestion({ topic: e.target.value })} /></label><label className={styles.full}>Question text<textarea className="form-input" rows={5} maxLength={15000} value={q.text} onChange={e => changeQuestion({ text: e.target.value })} /></label>
                    {q.type === 'mcq' && <label className={styles.full}>Options — one per line<textarea className="form-input" rows={5} value={(q.options || []).join('\n')} onChange={e => changeQuestion({ options: e.target.value.split('\n') })} /><span className={styles.hint}>Use 2–5 distinct options. Give exactly one correct option in the answer key.</span></label>}
                    {q.type === 'structured' && <div className={styles.full}>{(q.parts || []).map((part, position) => <div className={styles.part} key={position}>{field(`Part ${part.label}`, <textarea className="form-input" rows={2} maxLength={5000} value={part.text} onChange={e => changeParts(q.parts.map((p, i) => i === position ? { ...p, text: e.target.value } : p))} />)}{field('Marks', <input className="form-input" type="number" min={1} max={100} value={part.marks} onChange={e => changeParts(q.parts.map((p, i) => i === position ? { ...p, marks: e.target.value } : p))} />)}<button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove part ${part.label}`} disabled={q.parts.length === 1} onClick={() => changeParts(q.parts.filter((_, i) => i !== position))}><ProductIcon name="delete" size={16} /></button></div>)}{button('Add part', () => changeParts([...(q.parts || []), { text: '', marks: 1 }]), q.parts?.length >= 20)}</div>}
                    {q.sourceQuote && <details className={styles.full}><summary>Source from selected chapters</summary><p>{result.metadata?.selectedChapters?.find(chapter => chapter.id === q.sourceChapterId)?.title || 'Selected chapter'}</p><blockquote>{q.sourceQuote}</blockquote><p className={styles.hint}>Check that the question tests this lesson’s skill. A valid source quote alone does not prove the question is correct.</p></details>}
                    <label className={styles.full}>Expected answer / model response<textarea className="form-input" rows={4} maxLength={20000} value={scheme?.answers || ''} onChange={e => changeScheme('answers', e.target.value)} /></label><label className={styles.full}>Mark allocation and accepted alternatives<textarea className="form-input" rows={4} maxLength={20000} value={scheme?.markAllocation || ''} onChange={e => changeScheme('markAllocation', e.target.value)} placeholder="Explain what earns each mark. For maths, distinguish method and accuracy marks. Do not invent official certificate grades or IELTS bands." /></label>
                    <section className={`${styles.full} ${styles.criteria}`} aria-label="Marking points"><div className={styles.row}><div><h3>Marking points</h3><p className={styles.hint}>Allocate individual marks to evidence of a method or answer. Editing a question or the written rubric clears old points so they cannot silently remain attached to revised work.</p></div><span className={styles.hint}>{(scheme?.criteria || []).reduce((sum, point) => sum + (Number(point.marks) || 0), 0)} / {q.marks} marks</span></div>
                        {(scheme?.criteria || []).map((point, position) => <div className={styles.criterionRow} key={point.id}>{field(`Marking point ${position + 1}`, <textarea className="form-input" rows={2} maxLength={2000} value={point.description} onChange={event => changeCriteria(scheme.criteria.map((item, i) => i === position ? { ...item, description: event.target.value } : item))}/>)}{field(`Point ${position + 1} marks`, <input className="form-input" type="number" min={1} max={100} value={point.marks} onChange={event => changeCriteria(scheme.criteria.map((item, i) => i === position ? { ...item, marks: Number(event.target.value) } : item))}/>)}{q.parts?.length > 0 && field(`Point ${position + 1} part`, <select className="form-input" value={point.partLabel} onChange={event => changeCriteria(scheme.criteria.map((item, i) => i === position ? { ...item, partLabel: event.target.value } : item))}>{q.parts.map(part => <option key={part.label} value={part.label}>{part.label}</option>)}</select>)}<button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove marking point ${position + 1}`} onClick={() => changeCriteria(scheme.criteria.filter((_, i) => i !== position))}><ProductIcon name="delete" size={16}/></button></div>)}
                        {button('Add marking point', () => { const used = new Set((scheme?.criteria || []).map(point => point.id)); let point = 1; while (used.has(`m${point}`)) point++; changeCriteria([...(scheme?.criteria || []), { id: `m${point}`, description: '', marks: 1, partLabel: q.parts?.[0]?.label || '' }]); }, (scheme?.criteria?.length || 0) >= 100)}{!scheme?.criteria?.length && <p className={styles.hint}>This paper currently uses its written mark allocation. Individual points are optional for manually authored papers.</p>}</section>
                </div></fieldset><div className={styles.row}>{button('Previous', () => selectQuestion(index - 1), !!busy || index === 0)}<span className={styles.hint}>{index + 1} of {result.questions.length}</span>{button('Next', () => selectQuestion(index + 1), !!busy || index === result.questions.length - 1)}</div></section>}
            </div>
            <section className={styles.card}><div className={styles.row}><div><h2>Paper preview & export</h2><p className={styles.hint}>The student paper excludes every answer. Export the mark scheme separately.</p></div><div className={styles.inlineActions}>{button('Download student paper', () => download(false), !checked)}{button('Download mark scheme', () => download(true), !checked)}{button(`Print ${preview === 'paper' ? 'student paper' : 'mark scheme'}`, () => window.print(), !checked, true)}</div></div><div className={styles.tabs}>{button('Student paper', () => setPreview('paper'), false, preview === 'paper')}{button('Mark scheme', () => setPreview('scheme'), false, preview === 'scheme')}</div>
                <div className={styles.printable}><h2>{result.title}</h2><p>{result.curriculum} {result.subject} · {result.totalMarks} marks</p>{preview === 'scheme' && <strong>MARK SCHEME — keep separate from the student paper.</strong>}{result.questions.map(question => <article key={question.id} className={styles.previewQuestion}><h3>{question.id}. <StudyMath text={question.text} /> <small>[{question.marks} marks]</small></h3>{question.parts?.map(part => <p key={part.label}>{part.label} <StudyMath text={part.text} /> [{part.marks}]</p>)}{question.options?.map((option, i) => <p key={i}><StudyMath text={option} /></p>)}{preview === 'scheme' && <div className={styles.previewAnswer}><strong>Expected answer</strong><p><StudyMath text={result.markScheme.find(s => String(s.questionId) === String(question.id))?.answers} /></p><strong>Mark allocation</strong><p><StudyMath text={result.markScheme.find(s => String(s.questionId) === String(question.id))?.markAllocation} /></p>{result.markScheme.find(s => String(s.questionId) === String(question.id))?.criteria?.length > 0 && <ol className={styles.previewCriteria}>{result.markScheme.find(s => String(s.questionId) === String(question.id)).criteria.map(point => <li key={point.id}>{point.partLabel && `${point.partLabel} `}<StudyMath text={point.description}/> <strong>[{point.marks}]</strong></li>)}</ol>}</div>}{preview === 'paper' && question.type !== 'mcq' && <div className={styles.workingSpace} style={{minHeight: Math.min(240, Math.max(72, Number(question.marks) * 22))}} aria-label="Answer space" />}</article>)}</div>
            </section>
            {teacher && <section className={styles.card}><h2>Assign to a classroom</h2><p className={styles.hint}>Review timing and answer access before publishing. Browser monitoring records tab/fullscreen events; it cannot prevent cheating.</p><fieldset disabled={!!busy || published} className={styles.fields}><div className={styles.formGrid}>
                {field('Classroom', <select className="form-input" value={assignment.classId} onChange={e => schedule('classId', e.target.value)}><option value="">Choose a classroom</option>{classes.map(c => <option key={c.id} value={c.id}>{c.name} · {c.subject}</option>)}</select>)}
                {field('Time limit (minutes, optional)', <input className="form-input" type="number" min={1} max={480} value={assignment.timeLimit} onChange={e => schedule('timeLimit', e.target.value)} />)}
                {field('Opens (your local time)', <input className="form-input" type="datetime-local" value={assignment.availableFrom} onChange={e => schedule('availableFrom', e.target.value)} />)}
                {field('Closes (your local time)', <input className="form-input" type="datetime-local" value={assignment.availableUntil} onChange={e => schedule('availableUntil', e.target.value)} />)}
                {field('Timer starts', <select className="form-input" value={assignment.timerMode} onChange={e => schedule('timerMode', e.target.value)}><option value="on_open">When the student opens</option><option value="on_assign">At opening / assignment time</option></select>)}
                {field('Release marks and answers', <select className="form-input" value={assignment.resultsMode} onChange={e => schedule('resultsMode', e.target.value)}><option value="manual">When the teacher releases</option><option value="after_close">After the closing time</option><option value="immediate">Immediately after submission</option></select>)}
                <label className={styles.checkbox}><input type="checkbox" checked={assignment.proctoring} onChange={e => schedule('proctoring', e.target.checked)} /> Record browser monitoring events</label>
            </div>{button(published ? 'Published to classroom' : busy === 'assign' ? 'Publishing…' : 'Publish assessment', assign, !checked || !assignment.classId || dataReady === false, true)}</fieldset>{!classes.length && <p className={styles.hint}><Link href="/classes">Create a classroom</Link> before assigning this paper.</p>}</section>}
            <section className={styles.card}><h2>Try the paper before sharing</h2><p className={styles.hint}>Enter a practice attempt using this paper’s questions and mark scheme. Exact multiple-choice answers use the supplied key; written responses receive provisional feedback for teacher review.</p>{button('Open practice attempt', () => { setMode('checker'); setCheckerSource('draft'); }, !checked)}</section>
        </>}
        {mode === 'checker' && <section className={styles.checkerWorkspace}><div className={styles.card}><div className={styles.row}><div><h2>Check student work</h2><p className={styles.hint}>Use your current paper, or supply another paper’s mark scheme and student answers. Your draft stays available in Your draft.</p></div>{result && button('Return to your draft', () => setMode('review'))}</div><div className={styles.inlineActions}>{button('Use current paper', () => setCheckerSource('draft'), !checked, checkerSource === 'draft')}{button('Check another paper', () => setCheckerSource('other'), false, checkerSource === 'other')}{button('Cambridge marking points', () => setCheckerSource('cambridge'), false, checkerSource === 'cambridge')}</div>{checkerSource === 'draft' && !checked && <p className={styles.hint}>Complete the question and mark-scheme fields in Your draft first.</p>}</div>{checkerSource === 'cambridge' ? <CambridgeRubricChecker key={actor} /> : (checkerSource === 'other' || checked) && <ExamChecker key={`${actor}:${checkerSource}`} assessment={checkerSource === 'draft' ? checked : null}/>}</section>}
        {mode === 'saved' && <section className={styles.card}><div className={styles.row}><h2>Your saved assessments</h2>{field('Search assessments', <input className="form-input" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Title, subject or curriculum" />)}</div>{dataReady === false ? <p role="status">Loading saved assessments…</p> : !savedExams.length ? <p className={styles.hint}>{search ? 'No assessments match your search.' : 'No saved assessments yet. Build a paper, review it, then save it here.'}</p> : <div className={styles.savedGrid}>{savedExams.map(exam => <article className={styles.savedCard} key={exam.id}><ProductIcon name="file" size={23} /><h3>{exam.title}</h3><p className={styles.hint}>{exam.subject} · {exam.questions?.length || 0} questions · {exam.totalMarks} marks</p><div className={styles.inlineActions}>{button('Open & review', () => open(exam), !!busy, true)}<button type="button" className="btn btn-ghost" disabled={!!busy} aria-label={`Delete ${exam.title}`} onClick={async () => { if (!window.confirm(`Move “${exam.title}” to your recycle bin?`)) return; const owner = actor, attempt = ++generation.current; setBusy('delete'); clear(); try { await deleteExam(exam.id); if (live(owner, attempt)) { setNotice('Assessment moved to your recycle bin.'); if (result?.id === exam.id) setResult(null); } } catch (error) { if (live(owner, attempt)) setError(error.message); } finally { if (live(owner, attempt)) setBusy(''); } }}><ProductIcon name="delete" size={18} /></button></div></article>)}</div>}</section>}
    </div>;
}
