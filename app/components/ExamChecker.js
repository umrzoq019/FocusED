'use client';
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
import styles from './paper-checker.module.css';

export default function ExamChecker({ assessment = null }) {
    const { isAuthenticated, user } = useAuth();
    const { ui, language } = useLanguage();
    const copy = ui.checker, extra = examCheckerCopy[language] || examCheckerCopy.en, reviewCopy = assessmentReviewCopy[language] || assessmentReviewCopy.en;
    const [schemeFiles, setSchemeFiles] = useState([]), [paperFiles, setPaperFiles] = useState([]);
    const [schemeText, setSchemeText] = useState(''), [paperText, setPaperText] = useState('');
    const [answers, setAnswers] = useState({}), [totalMarks, setTotalMarks] = useState(100);
    const [isMarking, setIsMarking] = useState(false), [reading, setReading] = useState(false);
    const [result, setResult] = useState(null), [error, setError] = useState(''), [filter, setFilter] = useState('all');
    const actor = user?.id || '', actorRef = useRef(actor), generation = useRef(0), lock = useRef(false), fileLock = useRef(false), heading = useRef(null);
    actorRef.current = actor;
    const assessmentKey = assessment ? JSON.stringify([assessment.questions, assessment.markScheme, assessment.totalMarks]) : '';
    const scope = actor + ':' + assessmentKey, stateScope = useRef(scope);
    const reset = () => { setSchemeFiles([]); setPaperFiles([]); setSchemeText(''); setPaperText(''); setAnswers({}); setTotalMarks(assessment?.totalMarks || 100); setResult(null); setError(''); setFilter('all'); };
    useEffect(() => { stateScope.current = scope; generation.current++; lock.current = false; fileLock.current = false; setIsMarking(false); setReading(false); reset(); }, [actor, assessmentKey]);
    useEffect(() => () => { generation.current++; }, []);
    const live = (owner, attempt) => actorRef.current === owner && generation.current === attempt;
    const invalidate = () => { setResult(null); setError(''); };
    const handleFiles = async (kind, list, input) => {
        if (!list.length || lock.current || fileLock.current) return;
        const owner = actor, attempt = generation.current; fileLock.current = true; setReading(true); setError('');
        try {
            const incoming = await readExamFiles(list);
            if (!live(owner, attempt)) return;
            validateCombinedExamFiles(schemeFiles, paperFiles, incoming);
            (kind === 'scheme' ? setSchemeFiles : setPaperFiles)(previous => [...previous, ...incoming]); invalidate();
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) { fileLock.current = false; setReading(false); input.value = ''; } }
    };
    const total = assessment?.totalMarks ?? Number(totalMarks);
    const validTotal = Number.isInteger(total) && total >= 1 && total <= (assessment ? 3000 : 1000);
    const inputsReady = assessment ? paperFiles.length > 0 || Object.values(answers).some(answer => answer.trim()) : (schemeText.trim() || schemeFiles.length) && (paperText.trim() || paperFiles.length);
    const gradePaper = async () => {
        if (actorRef.current !== actor || stateScope.current !== scope || lock.current || fileLock.current) return;
        if (!isAuthenticated) { setError(copy.signInError); return; }
        if (!inputsReady) { setError(copy.inputError); return; }
        if (!validTotal) { setError(extra.totalError); return; }
        const owner = actor, attempt = ++generation.current; lock.current = true; setIsMarking(true); setError(''); setResult(null);
        try {
            validateCombinedExamFiles(schemeFiles, paperFiles);
            const data = await apiRequest('/api/grade-paper', assessment ? { questions: assessment.questions, markScheme: assessment.markScheme, totalMarks: total, curriculum: assessment.curriculum, subject: assessment.subject, studentAnswers: answers, paperFiles } : { schemeFiles, paperFiles, schemeText, paperText, totalMarks: total });
            if (!live(owner, attempt)) return;
            const checked = normalizeGrade(data, assessment?.questions || null, total);
            setResult({ ...checked, gradingMethod: data.gradingMethod === 'objective' ? 'objective' : 'ai' }); setFilter('all');
            requestAnimationFrame(() => heading.current?.focus());
        } catch (error) { if (live(owner, attempt)) setError(error.message); }
        finally { if (live(owner, attempt)) { lock.current = false; setIsMarking(false); } }
    };
    const exportFeedback = () => {
        if (!result) return;
        const text = [copy.result, `${result.totalAwarded} / ${result.totalAvailable} (${result.percentage}%)`, extra.reviewFirst, '', result.overallFeedback, '', ...result.results.flatMap(item => [`${copy.question} ${item.questionId}: ${item.marksAwarded} / ${item.marksAvailable}\n${item.feedback}`, ...(item.criteriaResults || []).map(point => `${point.partLabel ? point.partLabel + ' ' : ''}${point.description || point.criterionId}: ${point.marksAwarded} / ${point.marksAvailable}\n${point.feedback}${point.evidence ? '\n' + reviewCopy.evidence + ': ' + point.evidence : ''}`), ''])].join('\n');
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'focused-provisional-feedback.txt'; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const filesUI = kind => {
        const files = kind === 'scheme' ? schemeFiles : paperFiles;
        return <><label className="form-label" htmlFor={'paper-' + kind + '-files'}>{assessment ? extra.fileWork : copy.upload}</label><input id={'paper-' + kind + '-files'} type="file" accept="application/pdf,image/jpeg,image/png,image/webp,text/plain" multiple disabled={isMarking || reading} onChange={event => handleFiles(kind, event.target.files, event.target)} className={styles.fileInput} />{files.map((file, index) => <div key={file.name + '-' + index} className={styles.fileRow}><ProductIcon name="file" size={16} /><span>{file.name} · {Math.ceil(file.base64.length * .75 / 1024)} KB</span><button type="button" className="btn btn-ghost btn-sm" disabled={isMarking || reading} aria-label={copy.remove + ' ' + file.name} onClick={() => { (kind === 'scheme' ? setSchemeFiles : setPaperFiles)(previous => previous.filter((_, i) => i !== index)); invalidate(); }}>{copy.remove}</button></div>)}</>;
    };
    let objectiveEligible = false;
    if (assessment) {
        try { objectiveEligible = planStructuredGrading({ questions: assessment.questions, markScheme: assessment.markScheme, studentAnswers: answers, hasAttachments: paperFiles.length > 0 }).pendingQuestions.length === 0; }
        catch { /* Invalid paper inputs remain blocked by the grading API. */ }
    }
    const coverage = assessmentInputSummary(assessment, answers, paperFiles.length);
    const mixedReview = result?.gradingMethod === 'ai' && result.results.some(item => item.gradingMethod === 'objective');
    const renderFeedback = item => <article key={item.questionId} className={styles.question}><div><strong>{copy.question} {item.questionId}</strong><span>{item.marksAwarded} / {item.marksAvailable}</span></div><p><StudyMath text={item.feedback}/></p>{item.criteriaResults?.length > 0 && <details className={styles.criterionFeedback}><summary>{reviewCopy.criteria} · {item.criteriaResults.length}</summary><ol>{item.criteriaResults.map(point => <li key={point.criterionId}><div><strong>{point.partLabel && `${point.partLabel} `}<StudyMath text={point.description || point.criterionId}/></strong><span>{point.marksAwarded} / {point.marksAvailable}</span></div><p><StudyMath text={point.feedback}/></p>{point.evidence && <blockquote><small>{reviewCopy.evidence}</small><br/><StudyMath text={point.evidence}/></blockquote>}</li>)}</ol></details>}</article>;
    const feedback = result?.results.filter(item => filter === 'all' || item.marksAwarded < item.marksAvailable) || [];
    if (stateScope.current !== scope) return <p role="status">{extra.reading}</p>;
    return <section className={styles.checker}>
        <header className={styles.heading}><span className={styles.eyebrow}><ProductIcon name="check" size={17} /> {assessment ? extra.attempt : copy.title}</span><h2>{assessment ? assessment.title : copy.title}</h2><p>{assessment ? extra.typed : copy.description}</p></header>
        {!isAuthenticated && <p className={styles.signIn}><Link href="/login" className="btn btn-primary">{copy.signIn}</Link></p>}
        {assessment && <section className={styles.coverage} aria-label={reviewCopy.typedCoverage}><h3>{reviewCopy.typedCoverage}</h3><div>{[[reviewCopy.complete, coverage.complete], [reviewCopy.partial, coverage.partial], [reviewCopy.blank, coverage.blank], [reviewCopy.attachments, coverage.attachments]].map(([label, count]) => <span key={label}><strong>{count}</strong>{label}</span>)}</div><p>{reviewCopy.coverageHint}</p></section>}
        {assessment ? <div className={styles.typedQuestions}>{assessment.questions.map((q, index) => <article className={styles.inputCard} key={q.id}><h3>{copy.question} {index + 1} <small>{q.marks} {extra.score}</small></h3><p className={styles.prompt}><StudyMath text={q.text} /></p>{q.type === 'mcq' ? <fieldset disabled={isMarking || reading} className={styles.options}><legend className={styles.srOnly}>{copy.question} {index + 1}</legend>{q.options.map((option, i) => <label key={i}><input type="radio" name={`checker-${q.id}`} checked={answers[q.id] === option} onChange={() => { setAnswers(previous => ({ ...previous, [q.id]: option })); invalidate(); }} /><StudyMath text={option} /></label>)}<button type="button" className="btn btn-ghost btn-sm" onClick={() => { setAnswers(previous => ({ ...previous, [q.id]: '' })); invalidate(); }}>{copy.remove}</button></fieldset> : (q.parts?.length ? q.parts.map(part => ({ key: `${q.id}_${part.label}`, text: `${part.label} ${part.text} [${part.marks}]` })) : [{ key: q.id, text: copy.paper }]).map(part => <label className={styles.answerLabel} key={part.key}>{part.text}<textarea className="form-input" rows={4} maxLength={15000} value={answers[part.key] || ''} disabled={isMarking || reading} onChange={event => { const value = event.target.value; setAnswers(previous => ({ ...previous, [part.key]: value })); invalidate(); }} /></label>)}</article>)}<div className={styles.inputCard}>{filesUI('paper')}</div></div> : <div className={styles.inputGrid}>{['scheme', 'paper'].map((kind, index) => <div key={kind} className={styles.inputCard}><h3><span className={styles.step}>{index + 1}</span>{kind === 'scheme' ? copy.scheme : copy.paper}</h3>{filesUI(kind)}<label className={'form-label ' + styles.pasteLabel} htmlFor={'paper-' + kind + '-text'}>{kind === 'scheme' ? copy.pasteScheme : copy.pastePaper}</label><textarea id={'paper-' + kind + '-text'} className="form-input" rows={7} maxLength={40000} value={kind === 'scheme' ? schemeText : paperText} disabled={isMarking || reading} onChange={event => { (kind === 'scheme' ? setSchemeText : setPaperText)(event.target.value); invalidate(); }} placeholder={kind === 'scheme' ? copy.schemePlaceholder : copy.paperPlaceholder} /></div>)}</div>}
        <p className={styles.hint}>{extra.budget}</p>{reading && <p role="status">{extra.reading}</p>}{error && <p role="alert" className={styles.error}>{error}</p>}
        <div className={styles.gradingControls}>{!assessment && <div><label className="form-label" htmlFor="paper-total-marks">{copy.total}</label><input id="paper-total-marks" className={'form-input ' + styles.totalMarks} type="number" min="1" max="1000" value={totalMarks} disabled={isMarking || reading} onChange={event => { setTotalMarks(event.target.value); invalidate(); }} /></div>}<div className={styles.ready}><span>{inputsReady && validTotal ? extra.ready : extra.missing}</span><small>{objectiveEligible ? extra.objective : extra.ai}</small></div><button type="button" className="btn btn-primary" disabled={!isAuthenticated || isMarking || reading || !inputsReady || !validTotal} onClick={gradePaper}>{isMarking ? copy.grading : copy.grade}</button><button type="button" className="btn btn-secondary" disabled={isMarking || reading} onClick={() => { if (window.confirm(extra.clearConfirm)) reset(); }}>{extra.reset}</button></div>
        {result && <div className={styles.result} aria-live="polite"><div className={styles.resultHeader}><div><p className={styles.eyebrow}>{result.gradingMethod === 'objective' ? extra.objective : mixedReview ? reviewCopy.mixed : extra.ai}</p><h3 tabIndex={-1} ref={heading}>{copy.result}: {result.totalAwarded} / {result.totalAvailable} ({result.percentage}%)</h3></div><button type="button" className="btn btn-secondary" onClick={exportFeedback}><ProductIcon name="download" size={16} />{extra.export}</button></div><p className={styles.feedback}>{result.overallFeedback}</p><p className={styles.hint}>{extra.reviewFirst}</p><div className={styles.resultStats}>{['correct', 'partial', 'incorrect'].map(status => <span key={status}>{extra[status]} <strong>{result.results.filter(item => item.status === status).length}</strong></span>)}</div><label className={styles.filter}>{extra.filter}<select className="form-input" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">{extra.all}</option><option value="missed">{extra.missed}</option></select></label>{!feedback.length && <p className={styles.hint}>{extra.empty}</p>}{feedback.map(renderFeedback)}<p className={styles.hint}>{extra.temporary}</p></div>}
    </section>;
}
