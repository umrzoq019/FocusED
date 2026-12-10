'use client';
import AICost from './AICost';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../lib/api-client';
import { readExamFiles } from '../lib/exam-files';
import { normalizeGrade } from '../lib/exam-validation.mjs';
import { validateCombinedExamFiles } from '../lib/exam-workspace.mjs';
import { planStructuredGrading } from '../lib/exam-grading.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { examCheckerCopy } from '../lib/exam-checker-copy.mjs';
import { ProductIcon } from './AppIcons';
import StudyMath from './StudyMath';
import { assessmentInputSummary, assessmentReviewCopy } from '../lib/assessment-readiness.mjs';
import ExamTranscriptionReview, { ExamTranscriptionEvidence } from './ExamTranscriptionReview';
import { examTranscriptionCopy } from '../lib/exam-transcription-copy.mjs';
import styles from './paper-checker.module.css';

export default function ExamChecker({ assessment = null }) {
    const { isAuthenticated, user } = useAuth();
    const { ui, language } = useLanguage();
    const copy = ui.checker, extra = examCheckerCopy[language] || examCheckerCopy.en, reviewCopy = assessmentReviewCopy[language] || assessmentReviewCopy.en;
    const [schemeFiles, setSchemeFiles] = useState([]), [paperFiles, setPaperFiles] = useState([]);
    const [schemeText, setSchemeText] = useState(''), [paperText, setPaperText] = useState('');
    const [answers, setAnswers] = useState({}), [totalMarks, setTotalMarks] = useState(100);
    const [isMarking, setIsMarking] = useState(false), [reading, setReading] = useState(false);
    const [transcriptionReview, setTranscriptionReview] = useState(null), [confirmedTranscript, setConfirmedTranscript] = useState(false);
    const [result, setResult] = useState(null), [error, setError] = useState(''), [filter, setFilter] = useState('all');
    const actor = user?.id || '', actorRef = useRef(actor), generation = useRef(0), lock = useRef(false), fileLock = useRef(false), heading = useRef(null);
    actorRef.current = actor;
    const assessmentKey = assessment ? JSON.stringify([assessment.questions, assessment.markScheme, assessment.totalMarks]) : '';
    const scope = actor + ':' + assessmentKey, stateScope = useRef(scope);
    const transcriptCopy = examTranscriptionCopy[language] || examTranscriptionCopy.en;
    const reset = () => { setTranscriptionReview(null); setConfirmedTranscript(false); setSchemeFiles([]); setPaperFiles([]); setSchemeText(''); setPaperText(''); setAnswers({}); setTotalMarks(assessment?.totalMarks || 100); setResult(null); setError(''); setFilter('all'); };
    useEffect(() => { stateScope.current = scope; generation.current++; lock.current = false; fileLock.current = false; setIsMarking(false); setReading(false); reset(); }, [actor, assessmentKey]);
    useEffect(() => () => { generation.current++; }, []);
    const live = (owner, attempt) => actorRef.current === owner && generation.current === attempt;
    const invalidate = () => { setResult(null); setTranscriptionReview(null); setError(''); };
    const handleFiles = async (kind, list, input) => {
        if (!list.length || lock.current || fileLock.current) return;
        const owner = actor, attempt = generation.current; fileLock.current = true; setReading(true); setError('');
        try {
            const incoming = await readExamFiles(list);
            if (!live(owner, attempt)) return;
            validateCombinedExamFiles(schemeFiles, paperFiles, incoming);
            (kind === 'scheme' ? setSchemeFiles : setPaperFiles)(previous => [...previous, ...incoming]); setConfirmedTranscript(false); invalidate();
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) { fileLock.current = false; setReading(false); input.value = ''; } }
    };
    const total = assessment?.totalMarks ?? Number(totalMarks);
    const validTotal = Number.isInteger(total) && total >= 1 && total <= (assessment ? 3000 : 1000);
    const evidenceFiles = confirmedTranscript ? [] : paperFiles;
    const inputsReady = assessment ? evidenceFiles.length > 0 || Object.values(answers).some(answer => answer.trim()) : (schemeText.trim() || schemeFiles.length) && (paperText.trim() || evidenceFiles.length);
    const gradePaper = async () => {
        if (actorRef.current !== actor || stateScope.current !== scope || lock.current || fileLock.current || transcriptionReview) return;
        if (!isAuthenticated) { setError(copy.signInError); return; }
        if (!inputsReady) { setError(copy.inputError); return; }
        if (!validTotal) { setError(extra.totalError); return; }
        const owner = actor, attempt = ++generation.current; lock.current = true; setIsMarking(true); setError(''); setResult(null);
        try {
            validateCombinedExamFiles(schemeFiles, paperFiles);
            const filesToCheck = confirmedTranscript ? [] : paperFiles;
            const data = await apiRequest('/api/grade-paper', assessment ? { questions: assessment.questions, markScheme: assessment.markScheme, totalMarks: total, curriculum: assessment.curriculum, subject: assessment.subject, ...(assessment.rubricMode ? { rubricMode: assessment.rubricMode } : {}), studentAnswers: answers, paperFiles: filesToCheck } : { schemeFiles, paperFiles: filesToCheck, schemeText, paperText, totalMarks: total });
            if (!live(owner, attempt)) return;
            if (data.requiresTranscriptionReview === true) { setTranscriptionReview(data); requestAnimationFrame(() => heading.current?.focus()); return; }
            const checked = normalizeGrade(data, assessment?.questions || null, total);
            setResult({ ...checked, gradingMethod: data.gradingMethod === 'objective' ? 'objective' : 'ai' }); setFilter('all');
            requestAnimationFrame(() => heading.current?.focus());
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) { lock.current = false; setIsMarking(false); } }
    };
    const exportFeedback = () => {
        if (!result) return;
        const text = [copy.result, `${result.totalAwarded} / ${result.totalAvailable} (${result.percentage}%)`, extra.reviewFirst, '', result.overallFeedback, '', ...result.results.flatMap(item => [`${copy.question} ${item.questionId}: ${item.marksAwarded} / ${item.marksAvailable}\n${item.feedback}${item.evidence ? '\n' + reviewCopy.evidence + ': ' + item.evidence : ''}`, ...(result.transcriptions || []).filter(row => row.questionId === String(item.questionId)).map(row => `${transcriptCopy.original}${row.partLabel ? ' ' + row.partLabel : ''} [${row.status}]\n${row.text}\n${row.note || ''}`), ...(item.criteriaResults || []).map(point => `${point.partLabel ? point.partLabel + ' ' : ''}${point.description || point.criterionId}: ${point.marksAwarded} / ${point.marksAvailable}\n${point.feedback}${point.evidence ? '\n' + reviewCopy.evidence + ': ' + point.evidence : ''}`), ''])].join('\n');
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'focused-provisional-feedback.txt'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const confirmTranscript = ({ answers: corrected, paperText: correctedText }) => {
        if (assessment) setAnswers(corrected); else setPaperText(correctedText);
        setConfirmedTranscript(true); setTranscriptionReview(null); setResult(null); setError('');
    };
    const moveFile = (kind, index, direction) => {
        if (isMarking || reading) return;
        (kind === 'scheme' ? setSchemeFiles : setPaperFiles)(previous => { const next = [...previous], target = index + direction; if (target < 0 || target >= next.length) return previous; [next[index], next[target]] = [next[target], next[index]]; return next; });
        setConfirmedTranscript(false); invalidate();
    };
    const filesUI = kind => {
        const files = kind === 'scheme' ? schemeFiles : paperFiles;
        return <><label className="form-label" htmlFor={'paper-' + kind + '-files'}>{assessment ? extra.fileWork : copy.upload}</label><p className={styles.uploadHint} id={'paper-' + kind + '-hint'}>{kind === 'scheme' ? transcriptCopy.schemeHint : transcriptCopy.pageHint}</p><input id={'paper-' + kind + '-files'} aria-describedby={'paper-' + kind + '-hint'} type="file" accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" multiple disabled={isMarking || reading} onChange={event => handleFiles(kind, event.target.files, event.target)} className={styles.fileInput} />{files.map((file, index) => <div key={file.name + '-' + index} className={styles.fileDocument}><div className={styles.fileRow}><ProductIcon name="file" size={16} /><span><strong>{transcriptCopy.order} {index + 1}</strong> · {file.name} · {Math.ceil(file.base64.length * .75 / 1024)} KB</span><div className={styles.fileActions}><button type="button" className="btn btn-ghost btn-sm" disabled={isMarking || reading || index === 0} aria-label={transcriptCopy.up + ' ' + file.name} onClick={() => moveFile(kind, index, -1)}>↑</button><button type="button" className="btn btn-ghost btn-sm" disabled={isMarking || reading || index === files.length - 1} aria-label={transcriptCopy.down + ' ' + file.name} onClick={() => moveFile(kind, index, 1)}>↓</button><button type="button" className="btn btn-ghost btn-sm" disabled={isMarking || reading} aria-label={copy.remove + ' ' + file.name} onClick={() => { (kind === 'scheme' ? setSchemeFiles : setPaperFiles)(previous => previous.filter((_, i) => i !== index)); setConfirmedTranscript(false); invalidate(); }}>{copy.remove}</button></div></div>{['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && <details className={styles.filePreview}><summary>{transcriptCopy.preview}</summary><img src={`data:${file.type};base64,${file.base64}`} alt={file.name} /></details>}</div>)}</>;

    };
    let objectiveEligible = false;
    if (assessment) {
        try { objectiveEligible = planStructuredGrading({ questions: assessment.questions, markScheme: assessment.markScheme, studentAnswers: answers, hasAttachments: evidenceFiles.length > 0 }).pendingQuestions.length === 0; }
        catch { /* Invalid paper inputs remain blocked by the grading API. */ }
    }
    const coverage = assessmentInputSummary(assessment, answers, paperFiles.length);
    const mixedReview = result?.gradingMethod === 'ai' && result.results.some(item => item.gradingMethod === 'objective');
    const renderFeedback = item => <article key={item.questionId} className={styles.question}><div><strong>{copy.question} {item.questionId}</strong><span>{item.marksAwarded} / {item.marksAvailable}</span></div><p><StudyMath text={item.feedback}/></p>{item.evidence && <blockquote className={styles.questionEvidence}><small>{reviewCopy.evidence}</small><br/><StudyMath text={item.evidence}/></blockquote>}<ExamTranscriptionEvidence evidenceSource={result.evidenceSource} rows={result.transcriptions?.filter(row => row.questionId === String(item.questionId)) || []} language={language}/>{item.criteriaResults?.length > 0 && <details className={styles.criterionFeedback}><summary>{reviewCopy.criteria} · {item.criteriaResults.length}</summary><ol>{item.criteriaResults.map(point => <li key={point.criterionId}><div><strong>{point.partLabel && `${point.partLabel} `}<StudyMath text={point.description || point.criterionId}/></strong><span>{point.marksAwarded} / {point.marksAvailable}</span></div><p><StudyMath text={point.feedback}/></p>{point.evidence && <blockquote><small>{reviewCopy.evidence}</small><br/><StudyMath text={point.evidence}/></blockquote>}</li>)}</ol></details>}</article>;
    const feedback = result?.results.filter(item => filter === 'all' || item.marksAwarded < item.marksAvailable) || [];
    if (stateScope.current !== scope) return <p role="status">{extra.reading}</p>;
    return <section className={styles.checker}>
        <header className={styles.heading}><span className={styles.eyebrow}><ProductIcon name="check" size={17} /> {assessment ? extra.attempt : copy.title}</span><h2>{assessment ? assessment.title : copy.title}</h2><p>{assessment ? extra.typed : copy.description}</p></header>
        <ol className={styles.reviewStages} aria-label={transcriptCopy.steps}>{[transcriptCopy.inputStage, transcriptCopy.readingStage, transcriptCopy.resultStage].map((label, index) => <li key={label} aria-current={(result ? 2 : transcriptionReview ? 1 : 0) === index ? 'step' : undefined}><span>{index + 1}</span>{label}</li>)}</ol>
        {!isAuthenticated && <p className={styles.signIn}><Link href="/login" className="btn btn-primary">{copy.signIn}</Link></p>}
        {assessment && <section className={styles.coverage} aria-label={reviewCopy.typedCoverage}><h3>{reviewCopy.typedCoverage}</h3><div>{[[reviewCopy.complete, coverage.complete], [reviewCopy.partial, coverage.partial], [reviewCopy.blank, coverage.blank], [reviewCopy.attachments, coverage.attachments]].map(([label, count]) => <span key={label}><strong>{count}</strong>{label}</span>)}</div><p>{reviewCopy.coverageHint}</p></section>}
        {assessment ? <div className={styles.typedQuestions}>{assessment.questions.map((q, index) => <article className={styles.inputCard} key={q.id}><h3>{copy.question} {assessment.rubricMode === 'cambridge' ? q.id : index + 1} <small>{q.marks} {extra.score}</small></h3><p className={styles.prompt}><StudyMath text={q.text} /></p>{q.type === 'mcq' ? <fieldset disabled={isMarking || reading} className={styles.options}><legend className={styles.srOnly}>{copy.question} {index + 1}</legend>{q.options.map((option, i) => <label key={i}><input type="radio" name={`checker-${q.id}`} checked={answers[q.id] === option} onChange={() => { setAnswers(previous => ({ ...previous, [q.id]: option })); invalidate(); }} /><StudyMath text={option} /></label>)}<button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAnswers(previous => ({ ...previous, [q.id]: '' })); invalidate(); }}>{copy.remove}</button></fieldset> : (q.parts?.length ? q.parts.map(part => ({ key: `${q.id}_${part.label}`, text: `${part.label} ${part.text} [${part.marks}]` })) : [{ key: q.id, text: copy.paper }]).map(part => <label className={styles.answerLabel} key={part.key}><StudyMath text={part.text}/><textarea className="form-input" rows={4} maxLength={15000} value={answers[part.key] || ''} disabled={isMarking || reading} onChange={event => { const value = event.target.value; setAnswers(previous => ({ ...previous, [part.key]: value })); invalidate(); }} /></label>)}</article>)}<div className={styles.inputCard}>{filesUI('paper')}</div></div> : <div className={styles.inputGrid}>{['scheme', 'paper'].map((kind, index) => <div key={kind} className={styles.inputCard}><h3><span className={styles.step}>{index + 1}</span>{kind === 'scheme' ? copy.scheme : copy.paper}</h3>{filesUI(kind)}<label className={'form-label ' + styles.pasteLabel} htmlFor={'paper-' + kind + '-text'}>{kind === 'scheme' ? copy.pasteScheme : copy.pastePaper}</label>{kind === 'paper' && <p className={styles.uploadHint}>{transcriptCopy.typedHint}</p>}<textarea id={'paper-' + kind + '-text'} className="form-input" rows={7} maxLength={40000} value={kind === 'scheme' ? schemeText : paperText} disabled={isMarking || reading} onChange={event => { (kind === 'scheme' ? setSchemeText : setPaperText)(event.target.value); invalidate(); }} placeholder={kind === 'scheme' ? copy.schemePlaceholder : copy.paperPlaceholder} /></div>)}</div>}
        {transcriptionReview && <ExamTranscriptionReview key={scope + ':' + generation.current} review={transcriptionReview} assessment={assessment} language={language} busy={isMarking || reading} onConfirm={confirmTranscript} onCancel={() => setTranscriptionReview(null)}/>}
        {confirmedTranscript && <p className={styles.transcriptionReady} role="status">{transcriptCopy.confirmed} <button type="button" className="btn btn-ghost btn-sm" disabled={isMarking || reading} onClick={() => { setConfirmedTranscript(false); invalidate(); }}>{transcriptCopy.scans}</button></p>}
        <p className={styles.hint}>{extra.budget}</p>{reading && <p role="status">{extra.reading}</p>}{error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.gradingControls}><AICost feature={objectiveEligible ? 'objective' : 'grade'} />{!assessment && <div><label className="form-label" htmlFor="paper-total-marks">{copy.total}</label><input id="paper-total-marks" className={'form-input ' + styles.totalMarks} type="number" min="1" max="1000" value={totalMarks} disabled={isMarking || reading} onChange={event => { setTotalMarks(event.target.value); invalidate(); }} /></div>}<div className={styles.ready}><span>{inputsReady && validTotal ? extra.ready : extra.missing}</span><small>{objectiveEligible ? extra.objective : extra.ai}</small></div><button type="button" className="btn btn-primary" disabled={!isAuthenticated || isMarking || reading || !!transcriptionReview || !inputsReady || !validTotal} onClick={gradePaper}>{isMarking ? copy.grading : copy.grade}</button><button type="button" className="btn btn-secondary" disabled={isMarking || reading} onClick={() => { if (window.confirm(extra.clearConfirm)) reset(); }}>{extra.reset}</button></div>
        {result && <div className={styles.result} aria-live="polite"><div className={styles.resultHeader}><div><p className={styles.eyebrow}>{result.gradingMethod === 'objective' ? extra.objective : mixedReview ? reviewCopy.mixed : extra.ai}</p><h3 tabIndex={-1} ref={heading}>{copy.result}: {result.totalAwarded} / {result.totalAvailable} ({result.percentage}%)</h3></div><button type="button" className="btn btn-secondary" onClick={exportFeedback}><ProductIcon name="download" size={16} />{extra.export}</button></div><p className={styles.feedback}>{result.overallFeedback}</p><p className={styles.hint}>{extra.reviewFirst}</p><ExamTranscriptionEvidence evidenceSource={result.evidenceSource} rows={result.transcriptions?.filter(row => row.questionId === 'paper') || []} language={language}/><div className={styles.resultStats}>{['correct', 'partial', 'incorrect'].map(status => <span key={status}>{extra[status]} <strong>{result.results.filter(item => item.status === status).length}</strong></span>)}</div><label className={styles.filter}>{extra.filter}<select className="form-input" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">{extra.all}</option><option value="missed">{extra.missed}</option></select></label>{!feedback.length && <p className={styles.hint}>{extra.empty}</p>}{feedback.map(renderFeedback)}<p className={styles.hint}>{extra.temporary}</p></div>}
    </section>;
}
