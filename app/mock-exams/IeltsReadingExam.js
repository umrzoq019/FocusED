'use client';
import Link from 'next/link';
import { createExitCounter, watchExamExits } from '../lib/exam-focus.mjs';
import ExamLockTips from '../components/ExamLockTips';
import PracticeReportButton from './report/PracticeReportButton';
import { objectiveReportItems } from '../lib/practice-report.mjs';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useExamRoom from '../lib/useExamRoom';
import { examSelectionRange } from '../lib/exam-selection.mjs';
import SelectionHighlightPopup from '../components/SelectionHighlightPopup';
import { createMockAttempt, changeMockAttempt, finishMockAttempt, mockAttemptExpired, mockSecondsRemaining, mockResults, mockAnswerCorrect, normalizeMockAnswer, reviewMockWritten } from '../lib/mock-exam.mjs';
import { mockExamRevision, mockAttemptStorageKey, serializeMockAttempt, restoreMockAttempt, mockHighlightTexts, mergeMockHighlight, mockTextSegments } from '../lib/mock-attempt-storage.mjs';
import { inlineAnswerParts, readingResponseKind, readingQuestionGroups } from '../lib/ielts-exam-layout.mjs';
import styles from './ielts-exam-room.module.css';
import StudyNext from './StudyNext';
import PerformanceAnalysis from './PerformanceAnalysis';
import { saveResult } from '../lib/practice-history.mjs';
import { recordPracticeRecall, wrongMockItems } from '../lib/practice-recall.mjs';
import { sendPracticeXp } from '../lib/practice-xp-client';
import PracticeXpNote from '../components/PracticeXpNote';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const StudyMath = dynamic(() => import('../components/StudyMath'));
const LessonReader = dynamic(() => import('../components/LessonReader'), { loading: () => <p>Opening question text…</p> });

export default function IeltsReadingExam({ exam }) {
  const { user, loading } = useAuth();
  const actor = loading ? null : user?.id || 'guest';
  const revision = useMemo(() => mockExamRevision(exam), [exam]);
  return <ExamSession key={`${actor || 'opening'}:${exam.slug}:${revision}`} exam={exam} actor={actor} revision={revision} />;
}

function ExamSession({ exam, actor, revision }) {
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [now, setNow] = useState(0);
  const [confirm, setConfirm] = useState('');
  const [hideClock, setHideClock] = useState(false);
  const [screenMessage, setScreenMessage] = useState('');
  const [showNavigator, setShowNavigator] = useState(false);
  const [showDirections, setShowDirections] = useState(false);
  const [focusMode, setFocusMode] = useState(true);
  const [textScale, setTextScale] = useState('1');
  const [storageFailed, setStorageFailed] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState('');
  const [selection, setSelection] = useState(null);
  const [highlightPhrase, setHighlightPhrase] = useState('');
  const [annotationMessage, setAnnotationMessage] = useState('');
  const questionNodes = useRef({}), navigationRequested = useRef(false);
  const workspace = useRef(null), toolbar = useRef(null), heading = useRef(null), promptPane = useRef(null), confirmHeading = useRef(null), submitButton = useRef(null), reviewHeading = useRef(null);
  const active = attempt?.status === 'active';
  useExamRoom(Boolean(attempt) && focusMode, 'ielts');
  const question = exam.questions[attempt?.index || 0];
  const passage = exam.passages?.find(item => item.id === question.passageId);
  const results = useMemo(() => attempt ? mockResults(exam, attempt) : null, [exam, attempt]);
  const previousStatus = useRef(null);
  const { user: xpUser } = useAuth();
  const [xpState, setXpState] = useState(null);
  useEffect(() => {
    const status = attempt?.status ?? null;
    if (previousStatus.current === 'active' && status === 'review' && results && results.scoredTotal > 0 && actor) {
      try { saveResult(localStorage, actor, exam.slug, { correct: results.correct, total: results.scoredTotal, mode: attempt.mode }); } catch { /* storage unavailable */ }
      try { recordPracticeRecall(localStorage, actor, wrongMockItems(exam, attempt.answers), attempt.endedAt); } catch { /* storage unavailable */ }
      // Students earn league XP for first-attempt correct answers; the server grades and records them.
      if (xpUser?.role === 'student') {
        setXpState({ status: 'saving' });
        sendPracticeXp(exam, attempt.answers).then(result => setXpState(result ? { status: 'done', result } : null), error => setXpState({ status: 'error', message: error.message }));
      }
    }
    previousStatus.current = status;
  }, [attempt?.status]);
  const remaining = attempt ? mockSecondsRemaining(attempt, now) : null;
  const storageKey = mockAttemptStorageKey(actor, exam);
  const highlightTexts = useMemo(() => mockHighlightTexts(exam), [exam]);
  const noteKey = passage ? `passage:${passage.id}` : `question:${question.id}`;
  const passageHighlightKeys = Object.keys(highlightTexts).filter(key => passage ? key.startsWith(`passage:${passage.id}:`) : key === `question:${question.id}`);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = sessionStorage.getItem(storageKey);
      const restored = restoreMockAttempt(raw, exam);
      if (restored) {
        setAttempt(restored); setNow(Date.now()); setShowNavigator(exam.kind !== 'reading' && restored.status === 'review');
        setRecoveryMessage(restored.reason === 'expired' ? 'Recovered your answers. The original deadline has passed, so this attempt is submitted.' : 'Recovered your attempt in this tab. Timed deadlines continue while you are away.');
      } else if (raw) {
        sessionStorage.removeItem(storageKey);
        setRecoveryMessage('The previous draft is out of date or unavailable. Start a new attempt with the current questions.');
      }
    } catch { setStorageFailed(true); }
    setReady(true);
  }, [storageKey, revision]);
  useEffect(() => {
    if (!ready || !attempt || !storageKey) return;
    try {
      const raw = serializeMockAttempt(exam, attempt, Date.now(), revision);
      if (raw.length > 2_000_000) throw new Error('Draft too large');
      sessionStorage.setItem(storageKey, raw);
    } catch { setStorageFailed(true); }
  }, [attempt, ready, storageKey, revision]);
  useEffect(() => {
    if (!attempt || !focusMode) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [Boolean(attempt), focusMode]);
  useEffect(() => {
    const room = workspace.current, bar = toolbar.current;
    if (!room || !bar) return;
    const measure = () => room.style.setProperty('--exam-toolbar-height', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
    measure();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(bar);
    return () => observer?.disconnect();
  }, [Boolean(attempt)]);
  useEffect(() => {
    if (!attempt || !focusMode) return;
    const keyboard = event => {
      if (event.key === 'Escape' && !document.fullscreenElement) {
        event.preventDefault();
        if (confirm) { setConfirm(''); submitButton.current?.focus(); }
        else setFocusMode(false);
      }
      if (event.key !== 'Tab') return;
      const focusRoot = confirm ? confirmHeading.current?.closest('section') : workspace.current;
      if (!focusRoot) return;
      const nodes = [...focusRoot.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, iframe, [tabindex="0"]')].filter(node => node.getClientRects().length > 0);
      const first = nodes[0], last = nodes.at(-1);
      if (!first) return;
      if (!focusRoot.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [Boolean(attempt), focusMode, confirm]);

  useEffect(() => {
    if (!active || attempt.mode !== 'timed') return;
    const tick = () => {
      const time = Date.now(); setNow(time);
      setAttempt(value => mockAttemptExpired(value, time) ? finishMockAttempt(value, time) : value);
    };
    tick();
    const timer = setInterval(tick, 500);
    document.addEventListener('visibilitychange', tick); window.addEventListener('focus', tick);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick); window.removeEventListener('focus', tick); };
  }, [active, attempt?.mode, attempt?.startedAt]);
  useEffect(() => {
    if (!active || attempt.mode !== 'timed') return;
    const record = createExitCounter({ onExit: () => setAttempt(value => value && value.status !== 'review' ? { ...value, exits: (value.exits || 0) + 1 } : value) });
    return watchExamExits(document, window, record, { fullscreen: false });
  }, [active, attempt?.mode, attempt?.startedAt]);
  useEffect(() => {
    if (!active || !storageFailed) return;
    const warn = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active, storageFailed]);
  useEffect(() => {
    if (!attempt) return;
    if (exam.kind === 'reading') {
      const node = questionNodes.current[question.id];
      node?.focus({ preventScroll: true });
      if (navigationRequested.current && node) {
        // Scroll the heading inside its question pane, then keep it clear of
        // the sticky toolbar when an outer scroll container also moves.
        const anchor = node.querySelector('h2') || node;
        const room = workspace.current, bar = toolbar.current;
        if (room && bar) room.style.setProperty('--exam-toolbar-height', `${Math.ceil(bar.getBoundingClientRect().height)}px`);
        anchor.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        const clearance = Math.max(0, bar?.getBoundingClientRect().bottom || 0) + 12;
        const hiddenBy = clearance - anchor.getBoundingClientRect().top;
        if (hiddenBy > 0) {
          if (focusMode && room) room.scrollTop = Math.max(0, room.scrollTop - hiddenBy);
          else window.scrollBy({ top: -hiddenBy, behavior: 'instant' });
        }
      }
      navigationRequested.current = false;
    } else heading.current?.focus();
  }, [attempt?.index, attempt?.startedAt, exam.kind, question.id, focusMode]);
  useEffect(() => { if (promptPane.current) promptPane.current.scrollTop = 0; }, [passage?.id]);
  useEffect(() => { setSelection(null); setHighlightPhrase(''); setAnnotationMessage(''); }, [passage?.id, question.id]);
  useEffect(() => { if (confirm) confirmHeading.current?.focus(); }, [confirm]);
  useEffect(() => {
    if (attempt?.status === 'review') { setConfirm(''); setShowNavigator(exam.kind !== 'reading'); reviewHeading.current?.focus(); }
  }, [attempt?.status]);

  const start = mode => { const time = Date.now(); setNow(time); setAttempt(createMockAttempt(exam, mode, time)); setConfirm(''); setHideClock(false); setShowNavigator(false); setShowDirections(false); setFocusMode(true); setRecoveryMessage(''); };
  const update = change => setAttempt(value => changeMockAttempt(value, change));
  const move = index => {
    navigationRequested.current = true;
    if (exam.kind === 'reading') setShowNavigator(false);
    setSelection(null);
    setConfirm('');
    setAttempt(value => value ? { ...value, index } : value);
  };
  const cancelConfirm = () => { setConfirm(''); submitButton.current?.focus(); };
  const reset = () => {
    try { if (storageKey) sessionStorage.removeItem(storageKey); } catch { setStorageFailed(true); }
    setAttempt(null); setConfirm(''); setScreenMessage(''); setRecoveryMessage(''); setSelection(null);
  };
  const focusScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (workspace.current?.requestFullscreen) await workspace.current.requestFullscreen();
      else setScreenMessage('Fullscreen is unavailable in this browser. You can still complete the practice here.');
    } catch { setScreenMessage('Fullscreen could not open. You can still complete the practice here.'); }
  };

  const highlight = selected => {
    const ranges = selected.ranges || [selected];
    update(value => {
      const highlights = { ...value.highlights };
      for (const { key, start, end } of ranges) {
        const text = highlightTexts[key];
        if (text) highlights[key] = mergeMockHighlight(highlights[key], start, end, text.length);
      }
      return { ...value, highlights };
    });
    window.getSelection()?.removeAllRanges();
    setSelection(null); setAnnotationMessage('Text highlighted.');
  };
  const captureSelection = () => {
    const selected = window.getSelection();
    if (!active || !selected?.rangeCount || selected.isCollapsed) { setSelection(null); return; }
    const range = selected.getRangeAt(0), pane = promptPane.current;
    if (!pane?.contains(range.startContainer) || !pane.contains(range.endContainer) || selected.toString().length > 10000) { setSelection(null); return; }
    const ranges = [];
    for (const element of pane.querySelectorAll('[data-highlight-key]')) {
      if (!range.intersectsNode(element)) continue;
      const local = document.createRange(); local.selectNodeContents(element);
      if (element.contains(range.startContainer)) local.setStart(range.startContainer, range.startOffset);
      if (element.contains(range.endContainer)) local.setEnd(range.endContainer, range.endOffset);
      const prefix = local.cloneRange(); prefix.selectNodeContents(element); prefix.setEnd(local.startContainer, local.startOffset);
      const key = element.dataset.highlightKey;
      const offsets = examSelectionRange(highlightTexts[key], local.toString(), prefix.toString().length);
      if (offsets) ranges.push({ key, start: offsets[0], end: offsets[1] });
    }
    const rect = [...range.getClientRects()].find(rect => rect.bottom > 0 && rect.top < innerHeight) || range.getBoundingClientRect();
    setSelection(ranges.length ? { ranges, anchor: { left: rect.left, top: rect.top, bottom: rect.bottom, width: rect.width } } : null);
  };
  useEffect(() => {
    if (!selection) return;
    const dismiss = event => { if (!event.target.closest?.('[data-selection-popup]') && !promptPane.current?.contains(event.target)) setSelection(null); };
    const scrolling = () => setSelection(null);
    document.addEventListener('pointerdown', dismiss); document.addEventListener('scroll', scrolling, true);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('scroll', scrolling, true); };
  }, [selection]);
  const highlightTypedPhrase = () => {
    const phrase = highlightPhrase.trim();
    if (!phrase) { setAnnotationMessage('Type a phrase from the passage or question.'); return; }
    for (const key of passageHighlightKeys) {
      const start = highlightTexts[key].toLocaleLowerCase('en').indexOf(phrase.toLocaleLowerCase('en'));
      if (start >= 0) { highlight({ key, start, end: start + phrase.length }); return; }
    }
    setAnnotationMessage('That phrase was not found in this passage or question.');
  };
  const highlightedText = (key, text) => <span data-highlight-key={key}>{mockTextSegments(text, attempt?.highlights?.[key]).map((segment, index) => segment.highlighted ? <mark key={index}>{exam.kind === 'math' ? <StudyMath text={segment.text}/> : segment.text}</mark> : <span key={index}>{exam.kind === 'math' ? <StudyMath text={segment.text}/> : segment.text}</span>)}</span>;
  const toggleElimination = (question, index) => update(value => {
    const previous = value.eliminated?.[question.id] || [];
    const removing = previous.includes(index);
    const answers = { ...value.answers };
    if (!removing && answers[question.id] === question.options[index]) delete answers[question.id];
    return { ...value, answers, eliminated: { ...value.eliminated, [question.id]: removing ? previous.filter(item => item !== index) : [...previous, index] } };
  });
  const storageMessage = storageFailed ? 'Browser draft storage is unavailable. Keep this page open; refreshing may lose this attempt.' : 'Saved in this tab for up to 24 hours, separated by account. Closing the tab clears its draft; no account or cross-device score is saved.';

  const renderQuestion = (question, index) => {
    const answered = Boolean(normalizeMockAnswer(attempt?.answers[question.id]));
    const correct = mockAnswerCorrect(question, attempt?.answers[question.id]);
    const kind = readingResponseKind(question);
    const parts = inlineAnswerParts(question.prompt);
    const answer = attempt.answers[question.id] || '';
    const setAnswer = answer => update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } }));
    const input = <input id={'answer-' + question.id} className={styles.inlineInput} aria-label={'Question ' + (index + 1) + ' answer'} type="text" autoComplete="off" spellCheck={false} value={answer} disabled={!active} aria-describedby={'group-instructions-' + question.id} onChange={event => setAnswer(event.target.value)} maxLength={100} />;
    return <section key={question.id} id={'exam-question-' + question.id} ref={node => { questionNodes.current[question.id] = node; }} tabIndex={-1} className={styles.answerPanel} aria-label={'Question ' + (index + 1)} data-current={attempt?.index === index}>
      <h3 className={styles.visuallyHidden}>Question {index + 1}</h3>
      <div className={styles.questionLine}><span className={styles.inlineNumber} aria-hidden="true">{index + 1}</span><div className={styles.questionContent}>
        {kind === 'completion' ? <label className={styles.inlineSentence} htmlFor={'answer-' + question.id}>{parts.before}{input}{parts.after}</label> : kind === 'short' ? <label className={styles.inlineSentence} htmlFor={'answer-' + question.id}>{question.prompt} {input}</label> : kind === 'heading' || kind === 'judgement' ? <label className={styles.inlineSentence} htmlFor={'answer-' + question.id}>{question.prompt} <select id={'answer-' + question.id} className={kind === 'heading' ? styles.headingSelect : styles.inlineSelect} aria-label={'Question ' + (index + 1) + ' answer'} value={answer} disabled={!active} onChange={event => setAnswer(event.target.value)}><option value="">{kind === 'heading' ? 'Select heading' : 'Select response'}</option>{question.options.map(option => <option key={option} value={option}>{kind === 'heading' ? option.split('.')[0] : option}</option>)}</select></label> : <><p className={styles.readingQuestion}>{question.prompt}</p><fieldset className={styles.options} disabled={!active}><legend className={styles.visuallyHidden}>Choose one answer for question {index + 1}</legend>{question.options.map((option, optionIndex) => <label className={styles.option} key={option} data-selected={answer === option} data-correct={!active && question.answers.includes(option)}><input type="radio" name={question.id} value={option} checked={answer === option} onChange={() => setAnswer(option)} /><span><strong>{String.fromCharCode(65 + optionIndex)}.</strong> {option}</span></label>)}</fieldset></>}
        <span id={'group-instructions-' + question.id} className={styles.visuallyHidden}>{question.answerInstructions || 'Follow the instructions for this question group.'}</span>
        {active && answered && <button type="button" className={styles.clearAnswer} aria-label={'Clear answer ' + (index + 1)} onClick={() => update(value => { const answers = { ...value.answers }; delete answers[question.id]; return { ...value, answers }; })}>Clear</button>}
      </div><button type="button" className={styles.flagQuestion} aria-label={'Mark question ' + (index + 1) + ' for review'} aria-pressed={Boolean(attempt?.flags[question.id])} disabled={!active} onClick={() => update(value => ({ ...value, flags: { ...value.flags, [question.id]: !value.flags[question.id] } }))}><span aria-hidden="true">⚑</span></button></div>
      {!active && <section className={styles.explanation} aria-label="Answer and explanation"><h3>{correct ? 'Correct' : answered ? 'Not quite' : 'Unanswered'}</h3><p><strong>Your answer:</strong> {answer || 'No answer'}</p><p><strong>Correct answer:</strong> {question.answers[0]}</p><p>{question.explanation}</p></section>}
    </section>;
  };

  if (!attempt) return <div className={styles.page} lang="en">
    <Link className={styles.back} href={exam.originHref || '/mock-exams/ielts'}>← {exam.originLabel || 'All IELTS practice'}</Link>
    <header className={styles.intro}><p className={styles.eyebrow}>{exam.qualification} · {exam.authorLabel || 'Original FocusED practice'}</p><h1>{exam.title}</h1><p className={styles.lead}>{exam.description}</p><p className={styles.scope}>{exam.scope}</p></header>
    <section className={styles.instructions} aria-labelledby="instructions-heading"><h2 id="instructions-heading">Before you begin</h2><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>
      <p>There is no pause in timed mode. Answers, flags, highlights and notes recover after a refresh in this tab; the original deadline keeps running. Drafts expire after 24 hours and are cleared when this tab closes. No score is saved to your account.</p>
      {recoveryMessage && <p className={styles.notice} role="status">{recoveryMessage}</p>}{storageFailed && <p className={styles.notice} role="status">{storageMessage}</p>}
      <div className={styles.actions}><button className={styles.primary} disabled={!ready} onClick={() => start('timed')}>Start {exam.minutes}-minute practice</button><button className={styles.button} disabled={!ready} onClick={() => start('untimed')}>Start untimed practice</button></div><ExamLockTips recorded />
    </section>
  </div>;

  return <div ref={workspace} className={styles.workspace} lang="en" role={focusMode ? 'dialog' : undefined} aria-modal={focusMode || undefined} aria-labelledby={focusMode ? 'exam-room-title' : undefined} data-mock-status={attempt.status} data-exam-kind={exam.kind} data-ielts-exam="reading" data-focus-mode={focusMode} style={{ '--exam-text-scale': textScale }}>
    <header ref={toolbar} className={styles.toolbar}>
      <div className={styles.roomIdentity}><strong>FocusED</strong><div><h1 id="exam-room-title">IELTS Academic Reading</h1><span>{exam.title} · {exam.questions.length} questions</span></div></div>
      <div className={styles.timer} data-urgent={remaining !== null && remaining <= 300}><span aria-label="Time remaining">{active && remaining !== null ? hideClock && remaining > 300 ? 'Timer running' : clock(remaining) : active ? 'Untimed practice' : 'Answer review'}</span>{active && remaining !== null && <button className={styles.quiet} onClick={() => setHideClock(value => !value)} aria-pressed={hideClock}>{hideClock ? 'Show' : 'Hide'} time</button>}</div>
      <div className={styles.tools}><button className={styles.button} aria-expanded={showDirections} aria-controls="practice-directions" onClick={() => setShowDirections(value => !value)}>Instructions</button><details className={styles.settings}><summary>Settings</summary><div><label className={styles.textScale}>Text size<select aria-label="Exam text size" value={textScale} onChange={event => setTextScale(event.target.value)}><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Larger</option></select></label><button className={styles.button} aria-pressed={focusMode} onClick={() => setFocusMode(value => !value)}>{focusMode ? 'Exit exam view' : 'Exam view'}</button><button className={styles.button} onClick={focusScreen}>Toggle fullscreen</button></div></details></div>
    </header>
    {showDirections && <section className={styles.directions} id="practice-directions" aria-label="Practice directions"><h2>Directions</h2><p>{exam.scope}</p><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>{active && exam.kind === 'reading' && <button type="button" className={styles.button} onClick={() => setConfirm('reset')}>Clear attempt</button>}</section>}
    {screenMessage && <p className={styles.notice} role="status">{screenMessage}</p>}{recoveryMessage && <p className={styles.recovery} role="status">{recoveryMessage}</p>}{storageFailed && <p className={styles.notice} role="status">{storageMessage}</p>}
    {!active && <section className={styles.results} aria-labelledby="results-heading"><h2 id="results-heading" ref={reviewHeading} tabIndex={-1}>{results.scoredTotal ? `${results.correct} / ${results.scoredTotal} correct` : 'Your topic practice review'}</h2>{results.scoredTotal > 0 && <PracticeReportButton actor={actor} finishedAt={attempt.endedAt} title={exam.title} getItems={() => objectiveReportItems(exam, attempt.answers)} />}<p>{attempt.reason === 'expired' ? 'Time expired and your answers were submitted automatically. ' : 'Your practice has been submitted. '}{results.answered} answered · {results.unanswered} unanswered. {exam.resultNote || (exam.kind === 'math' ? 'This is a raw practice mark, not a scaled SAT score.' : 'These raw practice marks do not predict an IELTS band.')}</p>{attempt.mode === 'timed' && <p>{attempt.exits ? `You left the exam window ${attempt.exits} ${attempt.exits === 1 ? 'time' : 'times'} during this attempt.` : 'You stayed in the exam window for the whole attempt.'}</p>}{results.scoredTotal > 0 && <dl>{Object.entries(results.byDomain).filter(([, group]) => group.scored).map(([domain, group]) => <div key={domain}><dt>{domain}</dt><dd>{group.correct} / {group.scored}</dd></div>)}</dl>}{results.manualTotal > 0 && <p>{results.manualTotal} written questions require self-review · {results.understood} marked understood · {results.revisit} marked revisit. No automatic mark is assigned to written responses.</p>}<PracticeXpNote state={xpState} /><p>Use the question numbers to review your answers and the explanations.</p>{results.scoredTotal > 0 && <PerformanceAnalysis exam={exam} attempt={attempt} />}<StudyNext exam={exam} results={results} /></section>}
    <div className={styles.examLayout}>
      <aside className={styles.palette} aria-label="Question navigation" id="practice-question-menu" data-reading-map={exam.kind === 'reading'} hidden={!showNavigator}><h2>Questions</h2><p>{results.answered} / {results.total} answered · {results.flagged} marked</p><nav className={styles.numbers} aria-label="Choose a question">{exam.questions.map((item, index) => {
        const hasAnswer = Boolean(normalizeMockAnswer(attempt.answers[item.id]));
        const marked = Boolean(attempt.flags[item.id]);
        const status = active ? hasAnswer ? 'Answered' : 'Unanswered' : item.type === 'written' ? attempt.reviews?.[item.id] === 'understood' ? 'Marked understood' : attempt.reviews?.[item.id] === 'revisit' ? 'Marked revisit' : hasAnswer ? 'Awaiting self-review' : 'Unanswered' : mockAnswerCorrect(item, attempt.answers[item.id]) ? 'Correct' : hasAnswer ? 'Incorrect' : 'Unanswered';
        return <button key={item.id} onClick={() => move(index)} aria-current={attempt.index === index ? 'step' : undefined} aria-label={`${exam.kind === 'reading' ? 'Map question' : 'Question'} ${index + 1}: ${status}${marked ? ', marked for review' : ''}`} data-answered={hasAnswer} data-marked={marked} data-result={!active ? status.toLowerCase() : undefined}>{index + 1}{marked && <span aria-hidden="true"> ⚑</span>}</button>;
      })}</nav><p className={styles.small}>Filled = answered · ⚑ = marked</p><p className={styles.small}>{storageMessage}</p></aside>
      <div className={styles.questionArea}>
        <div className={styles.questionTop}><strong>Part {exam.passages.indexOf(passage) + 1}</strong><span>Read the passage and answer questions {exam.questions.findIndex(item => item.passageId === passage.id) + 1}–{exam.questions.findLastIndex(item => item.passageId === passage.id) + 1}.</span></div>
        <div className={passage ? styles.readingSplit : styles.mathSplit}>
          <section ref={promptPane} className={styles.prompt} aria-label={passage ? 'Reading passage' : 'Question prompt'} tabIndex={0} onMouseUp={captureSelection} onKeyUp={captureSelection}>
            {passage ? <><p className={styles.eyebrow}>Reading passage {exam.passages.indexOf(passage) + 1} of {exam.passages.length}</p><h2>{passage.title}</h2>{passage.paragraphs.map(paragraph => <p className={styles.passageParagraph} key={paragraph.label}><strong>{paragraph.label}</strong>{highlightedText(`passage:${passage.id}:${paragraph.label}`, paragraph.text)}</p>)}</> : <><p className={styles.eyebrow}>{exam.kind === 'math' ? 'Mathematical reasoning' : 'Course topic question'}</p><h2 className={styles.questionHeading} ref={heading} tabIndex={-1}>Question {attempt.index + 1}</h2>{question.type === 'written' ? <LessonReader content={question.prompt} sessionKey={'topic-prompt-' + question.id} /> : <p className={styles.mathPrompt}>{highlightedText(`question:${question.id}`, question.prompt)}</p>}</>}
            {question.type !== 'written' && <div className={styles.annotationTools}>
              <div className={styles.annotationActions}><button type="button" className={styles.quiet} disabled={!active || !selection} onClick={() => selection && highlight(selection)}>Highlight selection</button><button type="button" className={styles.quiet} disabled={!active || !passageHighlightKeys.some(key => attempt.highlights?.[key]?.length)} onClick={() => update(value => { const highlights = { ...value.highlights }; passageHighlightKeys.forEach(key => { delete highlights[key]; }); return { ...value, highlights }; })}>Clear highlights</button></div>
              <details><summary>Highlight using the keyboard</summary><label htmlFor="highlight-phrase">Type a phrase from this {passage ? 'passage' : 'question'}</label><input id="highlight-phrase" value={highlightPhrase} onChange={event => setHighlightPhrase(event.target.value)} maxLength={300} disabled={!active} /><button type="button" className={styles.button} disabled={!active} onClick={highlightTypedPhrase}>Highlight phrase</button><p className={styles.small}>Highlights the first matching phrase. You can also select text, then choose Highlight selection.</p></details>
              {annotationMessage && <p className={styles.small} role="status">{annotationMessage}</p>}
            </div>}
            <details className={styles.notes} key={noteKey}><summary>My notes</summary><label htmlFor="exam-notes">{passage ? 'Notes for this passage' : 'Notes for this question'}</label><textarea id="exam-notes" rows={4} maxLength={10000} disabled={!active} value={attempt.notes?.[noteKey] || ''} onChange={event => { const note = event.target.value; update(value => ({ ...value, notes: { ...value.notes, [noteKey]: note } })); }} /><p className={styles.small}>Your notes are unmarked and stay with this tab’s draft.</p></details>
          </section>
          {passage ? <div className={styles.readingGroup} aria-label="Questions for this passage">{readingQuestionGroups(exam, passage.id).map(group => <div className={styles.questionGroup} key={group.from}><header><h2>Questions {group.from}{group.to !== group.from ? '–' + group.to : ''}</h2><p>{group.instructions}</p>{group.options.length > 0 && <div className={styles.headingList}><h3>List of headings</h3><ul>{group.options.map(option => <li key={option}>{option}</li>)}</ul></div>}</header>{group.items.map(({ question, index }) => renderQuestion(question, index))}</div>)}</div> : renderQuestion(question, attempt.index)}
        </div>
        {exam.kind !== 'reading' && <footer className={styles.questionFooter}><button className={styles.button} disabled={attempt.index === 0} onClick={() => move(attempt.index - 1)}>← Previous</button><button className={styles.navigatorToggle} aria-expanded={showNavigator} aria-controls="practice-question-menu" onClick={() => setShowNavigator(value => !value)}>Question {attempt.index + 1} of {exam.questions.length} <span aria-hidden="true">▾</span></button>{attempt.index < exam.questions.length - 1 ? <button className={styles.primary} onClick={() => move(attempt.index + 1)}>Next →</button> : <button className={styles.button} onClick={() => move(0)}>Back to question 1</button>}</footer>}
      </div>
    </div>
    {exam.kind === 'reading' && passage && <nav className={styles.readingDock} aria-label="Reading parts and questions">
      <div className={styles.dockParts}>{exam.passages.map((item, index) => {
        const partQuestions = exam.questions.filter(question => question.passageId === item.id);
        const count = partQuestions.filter(question => normalizeMockAnswer(attempt.answers[question.id])).length;
        return <button type="button" key={item.id} className={styles.partButton} aria-current={passage.id === item.id ? 'step' : undefined} aria-label={`Passage ${index + 1}: ${item.title}`} onClick={() => move(exam.questions.findIndex(question => question.passageId === item.id))}><strong>Part {index + 1}</strong><span>{count} of {partQuestions.length} answered</span></button>;
      })}<button type="button" className={styles.dockMap} aria-expanded={showNavigator} aria-controls="practice-question-menu" onClick={() => setShowNavigator(value => !value)}>Question map</button></div>
      <div className={styles.dockBottom}><div className={styles.dockNumbers} aria-label="Questions in the current part">{exam.questions.map((item, index) => item.passageId === passage.id ? <button type="button" key={item.id} aria-current={index === attempt.index ? 'step' : undefined} aria-label={`Question ${index + 1}: ${normalizeMockAnswer(attempt.answers[item.id]) ? 'Answered' : 'Unanswered'}${attempt.flags[item.id] ? ', marked for review' : ''}`} data-answered={Boolean(normalizeMockAnswer(attempt.answers[item.id]))} data-marked={Boolean(attempt.flags[item.id])} onClick={() => move(index)}>{index + 1}{attempt.flags[item.id] && <span aria-hidden="true">•</span>}</button> : null)}</div><div className={styles.dockArrows}><button type="button" disabled={!attempt.index} aria-label="Previous question" onClick={() => move(attempt.index - 1)}>←</button><button type="button" disabled={attempt.index === exam.questions.length - 1} aria-label="Next question" onClick={() => move(attempt.index + 1)}>→</button></div>{active && <button type="button" ref={submitButton} className={styles.primary} onClick={() => setConfirm('submit')}>Finish and review</button>}</div>
    </nav>}
    {!(exam.kind === 'reading' && active) && <div className={styles.sessionActions} data-reading-actions={exam.kind === 'reading'}>{active ? <><span>Answers remain editable until you submit or time expires.</span><button className={styles.quiet} onClick={() => setConfirm('reset')}>Clear attempt</button><button ref={submitButton} className={styles.primary} onClick={() => setConfirm('submit')}>Finish and review</button></> : <><Link className={styles.button} href={exam.originHref || '/mock-exams'}>{exam.originLabel || 'All mock practice'}</Link><button ref={submitButton} className={styles.primary} onClick={() => setConfirm('reset')}>Start again</button></>}</div>}
    {selection && active && <SelectionHighlightPopup selection={selection} onHighlight={() => highlight(selection)} onDismiss={() => setSelection(null)}/> }
    {confirm && <section className={styles.confirm} aria-labelledby="confirm-heading"><h2 id="confirm-heading" tabIndex={-1} ref={confirmHeading}>{confirm === 'submit' ? 'Submit this practice?' : 'Clear this attempt and start again?'}</h2><p>{confirm === 'submit' ? `${results.unanswered} unanswered questions and ${results.flagged} marked for review. After submission, answers close and explanations become available.${attempt.mode === 'timed' ? ' Your timer continues while you decide.' : ''}` : 'Your answers, notes, highlights and saved draft will be cleared from this tab.'}</p><div className={styles.actions}><button className={styles.button} onClick={cancelConfirm}>{confirm === 'submit' || active ? 'Keep working' : 'Keep this result'}</button><button className={styles.primary} onClick={() => confirm === 'submit' ? setAttempt(value => finishMockAttempt(value)) : reset()}>{confirm === 'submit' ? 'Submit answers' : 'Clear and restart'}</button></div></section>}
  </div>;
}
