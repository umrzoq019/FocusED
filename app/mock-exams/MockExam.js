'use client';
import Link from 'next/link';
import { createExitCounter, watchExamExits } from '../lib/exam-focus.mjs';
import ExamLockTips from '../components/ExamLockTips';
import PracticeReportButton from './report/PracticeReportButton';
import { objectiveReportItems } from '../lib/practice-report.mjs';
import IeltsReadingExam from './IeltsReadingExam';
import useExamRoom from '../lib/useExamRoom';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SAT_CALCULATOR_URL } from '../lib/sat-module.mjs';
import { examSelectionRange } from '../lib/exam-selection.mjs';
import SelectionHighlightPopup from '../components/SelectionHighlightPopup';
import { createMockAttempt, changeMockAttempt, finishMockAttempt, mockAttemptExpired, mockSecondsRemaining, mockResults, mockAnswerCorrect, normalizeMockAnswer, reviewMockWritten } from '../lib/mock-exam.mjs';
import { mockExamRevision, mockAttemptStorageKey, serializeMockAttempt, restoreMockAttempt, mockHighlightTexts, mergeMockHighlight, mockTextSegments } from '../lib/mock-attempt-storage.mjs';
import styles from './mock-exams.module.css';
import StudyNext from './StudyNext';
import PerformanceAnalysis from './PerformanceAnalysis';
import { saveResult } from '../lib/practice-history.mjs';
import { recordSkills } from '../lib/skill-progress.mjs';
import { recordMistakes } from '../lib/mistake-log.mjs';
import { sendPracticeXp } from '../lib/practice-xp-client';
import PracticeXpNote from '../components/PracticeXpNote';
import DrillWeakTopics from '../components/DrillWeakTopics';
import { recordCoachAttempt, weakestDomain } from '../lib/coach-attempts.mjs';
import { recordPracticeRecall, wrongMockItems } from '../lib/practice-recall.mjs';
import { satStudyHref } from '../lib/sat-study-links.mjs';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const StudyMath = dynamic(() => import('../components/StudyMath'));
const SatReferenceSheet = dynamic(() => import('../components/SatReferenceSheet'));
const EmbeddedDesmos = dynamic(() => import('../components/EmbeddedDesmos'), { ssr: false });
const LessonReader = dynamic(() => import('../components/LessonReader'), { loading: () => <p>Opening question text…</p> });

export default function MockExam({ exam, timedSession }) {
  return exam.kind === 'reading' ? <IeltsReadingExam exam={exam}/> : <GenericMockExam exam={exam} timedSession={timedSession}/>;
}

function GenericMockExam({ exam, timedSession }) {
  const { user, loading } = useAuth();
  const actor = loading ? null : user?.id || 'guest';
  const revision = useMemo(() => mockExamRevision(exam), [exam]);
  return <ExamSession key={`${actor || 'opening'}:${exam.slug}:${revision}`} exam={exam} actor={actor} revision={revision} timedSession={timedSession} />;
}

function ExamSession({ exam, actor, revision, timedSession }) {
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
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [lineReader, setLineReader] = useState(false);
  const [lineTop, setLineTop] = useState(0);
  const passageText = useRef(null);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const referenceButton = useRef(null);
  const calculatorButton = useRef(null);
  const [highlightPhrase, setHighlightPhrase] = useState('');
  const [annotationMessage, setAnnotationMessage] = useState('');
  const questionNodes = useRef({}), navigationRequested = useRef(false);
  const workspace = useRef(null), toolbar = useRef(null), heading = useRef(null), promptPane = useRef(null), confirmHeading = useRef(null), submitButton = useRef(null), reviewHeading = useRef(null);
  const active = attempt?.status === 'active';
  const satLike = exam.kind === 'math' || exam.kind === 'rw';
  const originHome = satLike ? '/mock-exams/sat' : exam.kind === 'reading' ? '/mock-exams/ielts' : '/mock-exams';
  const originLabel = satLike ? 'All SAT practice' : exam.kind === 'reading' ? 'All IELTS practice' : 'All mock practice';
  useExamRoom(Boolean(attempt && focusMode && satLike), 'sat');
  const question = exam.questions[attempt?.index || 0];
  const passage = exam.passages?.find(item => item.id === question.passageId);
  const results = useMemo(() => attempt ? mockResults(exam, attempt) : null, [exam, attempt]);
  const previousStatus = useRef(null);
  const { user: xpUser } = useAuth();
  const [xpState, setXpState] = useState(null);
  // Students earn league XP for first-attempt correct answers; the server grades and records them.
  const awardXp = answers => {
    if (xpUser?.role !== 'student') return;
    setXpState({ status: 'saving' });
    sendPracticeXp(exam, answers).then(result => setXpState(result ? { status: 'done', result } : null), error => setXpState({ status: 'error', message: error.message }));
  };
  useEffect(() => {
    const status = attempt?.status ?? null;
    if (timedSession && status === 'review' && previousStatus.current !== 'review') {
      previousStatus.current = status;
      try { recordPracticeRecall(localStorage, actor, wrongMockItems(exam, attempt.answers), attempt.endedAt); } catch { /* storage unavailable */ }
      awardXp(attempt.answers);
      timedSession.onComplete(attempt);
      return;
    }
    if (previousStatus.current === 'active' && status === 'review' && results && results.scoredTotal > 0 && actor) {
      try { saveResult(localStorage, actor, exam.slug, { correct: results.correct, total: results.scoredTotal, mode: attempt.mode }); } catch { /* storage unavailable */ }
      try { if (exam.kind === 'math' || exam.kind === 'rw') recordSkills(localStorage, actor, exam.kind, Object.fromEntries(Object.entries(results.byDomain).map(([domain, group]) => [domain, { correct: group.correct, total: group.scored }]))); } catch { /* storage unavailable */ }
      try { if (satLike) recordMistakes(localStorage, actor, exam, item => mockAnswerCorrect(item, attempt.answers[item.id])); } catch { /* storage unavailable */ }
      try { recordPracticeRecall(localStorage, actor, wrongMockItems(exam, attempt.answers), attempt.endedAt); } catch { /* storage unavailable */ }
      try { recordCoachAttempt(localStorage, actor, { title: exam.title, score: results.correct, total: results.scoredTotal, weakest: weakestDomain(results.byDomain) }); } catch { /* storage unavailable */ }
      awardXp(attempt.answers);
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
      if (restored && (!timedSession || restored.startedAt === timedSession.startedAt)) {
        setAttempt(restored); setNow(Date.now()); setShowNavigator(false);
        setRecoveryMessage(restored.reason === 'expired' ? 'Recovered your answers. The original deadline has passed, so this attempt is submitted.' : 'Recovered your attempt in this tab. Timed deadlines continue while you are away.');
      } else if (raw && !timedSession) {
        sessionStorage.removeItem(storageKey);
        setRecoveryMessage('The previous draft is out of date or unavailable. Start a new attempt with the current questions.');
      }
      if (timedSession && (!restored || restored.startedAt !== timedSession.startedAt)) {
        setNow(Date.now());
        setAttempt(createMockAttempt(exam, 'timed', timedSession.startedAt));
      }
    } catch {
      setStorageFailed(true);
      if (timedSession) {
        setNow(Date.now());
        setAttempt(createMockAttempt(exam, 'timed', timedSession.startedAt));
      }
    }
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
        else if(referenceOpen){setReferenceOpen(false);referenceButton.current?.focus();}
        else if(calculatorOpen){setCalculatorOpen(false);calculatorButton.current?.focus();}
        else setFocusMode(false);
      }
      if (event.key !== 'Tab') return;
      const focusRoot = confirm ? confirmHeading.current?.closest('section') : referenceOpen ? workspace.current?.querySelector('[aria-modal="true"]') : workspace.current;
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
  }, [Boolean(attempt), focusMode, confirm, referenceOpen, calculatorOpen]);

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
  useEffect(() => { setLineTop(0); }, [passage?.id, textScale]);
  useEffect(() => { setSelection(null); setHighlightPhrase(''); setAnnotationMessage(''); }, [passage?.id, question.id]);
  useEffect(() => { if (confirm) confirmHeading.current?.focus(); }, [confirm]);
  useEffect(() => {
    if (attempt?.status === 'review') { setConfirm(''); setShowNavigator(false); reviewHeading.current?.focus(); }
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
  const moveLine = direction => {
    const text = passageText.current;
    const paragraph = text?.querySelector('p');
    if (!paragraph) return;
    const lineHeight = parseFloat(window.getComputedStyle(paragraph).lineHeight) || 24;
    setLineTop(top => Math.max(0, Math.min(text.offsetHeight - lineHeight, top + direction * lineHeight)));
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

  const renderQuestion = (question, index, reading = false) => {
    const answered = Boolean(normalizeMockAnswer(attempt?.answers[question.id]));
    const correct = mockAnswerCorrect(question, attempt?.answers[question.id]);
    return <section key={question.id} id={'exam-question-' + question.id} ref={node => { questionNodes.current[question.id] = node; }} tabIndex={reading ? -1 : undefined} className={styles.answerPanel} aria-label={reading ? 'Question ' + (index + 1) : 'Your answer'} data-current={attempt?.index === index}>

            {reading && <><h2 className={styles.questionHeading} tabIndex={-1}>Question {index + 1}</h2><p className={styles.readingQuestion}>{question.prompt}</p></>}
            {question.answerInstructions && <p className={styles.answerInstructions} id={'instructions-' + question.id}>{question.answerInstructions}</p>}
            {question.type === 'choice' && question.domain === 'Matching headings' ? <div className={styles.textAnswer}><label htmlFor={'answer-' + question.id}>Choose a heading</label><select id={'answer-' + question.id} disabled={!active} value={attempt.answers[question.id] || ''} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }}><option value="">Select a heading</option>{question.options.map(option => <option key={option} value={option}>{option}</option>)}</select></div> : question.type === 'choice' ? <fieldset className={styles.options} disabled={!active}><legend>{active ? 'Choose one answer' : 'Your answer'}</legend>{question.options.map((option, optionIndex) => {
              const excluded = Boolean(attempt.eliminated?.[question.id]?.includes(optionIndex));
              const letter = String.fromCharCode(65 + optionIndex);
              return <div className={styles.optionRow} key={option}>
                <label className={styles.option} data-selected={attempt.answers[question.id] === option} data-correct={!active && question.answers.includes(option)} data-excluded={excluded}>
                  <input type="radio" name={question.id} value={option} disabled={!active || excluded} checked={attempt.answers[question.id] === option} onChange={() => update(value => ({ ...value, answers: { ...value.answers, [question.id]: option } }))} />
                  <span className={styles.optionLetter} aria-hidden="true">{letter}</span><span>{exam.kind === 'math' ? <StudyMath text={option}/> : option}</span>
                </label>
                {satLike && <button type="button" className={styles.eliminate} aria-label={`${excluded ? 'Restore' : 'Eliminate'} option ${letter}`} aria-pressed={excluded} disabled={!active} onClick={() => toggleElimination(question, optionIndex)}><span aria-hidden="true">{excluded ? '↶' : '×'}</span></button>}
              </div>;
            })}</fieldset> : <div className={styles.textAnswer}><label htmlFor={'answer-' + question.id}>{question.type === 'numeric' ? 'Numeric answer' : question.type === 'written' ? 'Your answer and working' : 'Your answer'}</label>{question.type === 'written' ? <textarea id={'answer-' + question.id} rows={10} value={attempt.answers[question.id] || ''} disabled={!active} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }} maxLength={20000} /> : <input id={'answer-' + question.id} type="text" autoComplete="off" spellCheck={false} value={attempt.answers[question.id] || ''} disabled={!active} aria-describedby={question.answerInstructions ? 'instructions-' + question.id : undefined} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }} maxLength={100} />}{question.type === 'numeric' && <p className={styles.small}>Enter a number or fraction, without units.</p>}{question.type === 'written' && <p className={styles.small}>Written working requires self-review after submission; no automatic mark is assigned.</p>}</div>}
            {active && answered && <button className={styles.quiet} onClick={() => update(value => { const answers = { ...value.answers }; delete answers[question.id]; return { ...value, answers }; })}>Clear answer</button>}
            {!active && <section className={styles.explanation} aria-label="Answer and explanation"><h3>{question.type === 'written' ? 'Compare your working' : correct ? 'Correct' : answered ? 'Not quite' : 'Unanswered'}</h3>{question.type === 'written' ? <><LessonReader content={question.explanation} sessionKey={'topic-solution-' + question.id} /><p>Choose your own review status. This does not assign an examination mark.</p><div className={styles.actions}><button className={styles.button} aria-pressed={attempt.reviews?.[question.id] === 'understood'} onClick={() => setAttempt(value => reviewMockWritten(value, question, 'understood'))}>I understand this</button><button className={styles.button} aria-pressed={attempt.reviews?.[question.id] === 'revisit'} onClick={() => {
              setAttempt(value => reviewMockWritten(value, question, 'revisit'));
              try { recordPracticeRecall(localStorage, actor, [{
                kind: 'topic', unitId: exam.unitId, subject: exam.qualification, domain: question.domain, questionId: question.id,
                question: question.prompt, answer: attempt.answers[question.id], solution: question.explanation,
              }]); } catch { /* storage unavailable */ }
            }}>Revisit this question</button></div></> : <>{question.skill && <p><strong>Skill:</strong> {question.skill}</p>}<p><strong>Your answer:</strong> {exam.kind === 'math' ? <StudyMath text={attempt.answers[question.id] || 'No answer'}/> : attempt.answers[question.id] || 'No answer'}</p><p><strong>Correct answer:</strong> {exam.kind === 'math' ? <StudyMath text={question.answers[0]}/> : question.answers[0]}</p><p>{exam.kind === 'math' ? <StudyMath text={question.explanation}/> : question.explanation}</p>{satLike && <p><Link href={satStudyHref(exam.kind, question.domain)}>Study this domain: {question.domain} →</Link></p>}</>}</section>}

    {reading && !satLike && <button type="button" className={styles.quiet} aria-label={'Mark question ' + (index + 1) + ' for review'} aria-pressed={Boolean(attempt?.flags[question.id])} disabled={!active} onClick={() => update(value => ({ ...value, flags: { ...value.flags, [question.id]: !value.flags[question.id] } }))}>{attempt?.flags[question.id] ? '⚑ Marked for review' : 'Mark for review'}</button>}
    </section>;
  };

  if (timedSession && (!attempt || attempt.status === 'review')) {
    return <p className={styles.page} role="status">{attempt ? 'Submitting this module…' : 'Opening your timed module…'}</p>;
  }
  if (!attempt) return <div className={styles.page} lang="en">
    <Link className={styles.back} href={exam.originHref || originHome}>← {exam.originLabel || originLabel}</Link>
    <header className={styles.intro}><p className={styles.eyebrow}>{exam.qualification} · {exam.authorLabel || 'Original FocusED practice'}</p><h1>{exam.title}</h1><p className={styles.lead}>{exam.description}</p><p className={styles.scope}>{exam.scope}</p></header>
    <section className={styles.instructions} aria-labelledby="instructions-heading"><h2 id="instructions-heading">Before you begin</h2><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>
      {exam.kind === 'math' && <p>The Calculator button opens the official Desmos SAT calculator inside your practice. You can also <a href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">open the Desmos SAT calculator ↗</a> in a separate tab. Your timer continues while you use it.</p>}
      <p>There is no pause in timed mode. Answers, flags, highlights and notes recover after a refresh in this tab; the original deadline keeps running. Drafts expire after 24 hours and are cleared when this tab closes. No score is saved to your account.</p>
      {recoveryMessage && <p className={styles.notice} role="status">{recoveryMessage}</p>}{storageFailed && <p className={styles.notice} role="status">{storageMessage}</p>}
      <div className={styles.actions}><button className={styles.primary} disabled={!ready} onClick={() => start('timed')}>Start {exam.minutes}-minute practice</button><button className={styles.button} disabled={!ready} onClick={() => start('untimed')}>Start untimed practice</button></div><ExamLockTips recorded />
    </section>
  </div>;

  return <div ref={workspace} className={styles.workspace} lang={exam.lang || 'en'} role={focusMode ? 'dialog' : undefined} aria-modal={focusMode || undefined} aria-labelledby={focusMode ? 'exam-room-title' : undefined} data-mock-status={attempt.status} data-exam-kind={exam.kind} data-focus-mode={focusMode} style={{ '--exam-text-scale': textScale }}>
    <header ref={toolbar} className={styles.toolbar}>{satLike ? <>
      <div className={styles.satSectionTitle}><span className={styles.eyebrow}>DIGITAL SAT · PRACTICE</span><h1 id="exam-room-title">{timedSession ? exam.title : exam.kind === 'rw' ? 'Reading and Writing' : 'Math'}</h1><button type="button" className={styles.quiet} aria-expanded={showDirections} aria-controls="practice-directions" onClick={()=>setShowDirections(value=>!value)}>Directions <span aria-hidden="true">⌄</span></button></div>
      <div className={styles.timer} data-urgent={remaining !== null && remaining <= 300}>{active && remaining !== null ? <><span aria-label="Time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button className={styles.quiet} onClick={()=>setHideClock(value=>!value)} aria-pressed={hideClock}>{hideClock ? 'Show timer' : 'Hide timer'}</button></> : <span>{active ? 'Untimed' : 'Answer review'}</span>}</div>
      <div className={styles.tools}>{exam.kind === 'math' && <><button type="button" ref={referenceButton} className={styles.satToolButton} onClick={()=>setReferenceOpen(true)}><span aria-hidden="true">▤</span>Reference</button><button type="button" ref={calculatorButton} className={styles.satToolButton} aria-expanded={calculatorOpen} onClick={()=>setCalculatorOpen(value=>!value)}><span aria-hidden="true">▦</span>Calculator</button></>}<details className={styles.satMore}><summary>More</summary><div><button className={styles.button} aria-pressed={focusMode} onClick={()=>setFocusMode(value=>!value)}>{focusMode ? 'Exit exam view' : 'Enter exam view'}</button><button className={styles.button} onClick={focusScreen}>Toggle fullscreen</button><label className={styles.textScale}>Text size<select aria-label="Exam text size" value={textScale} onChange={event=>setTextScale(event.target.value)}><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Larger</option></select></label><button type="button" className={styles.button} onClick={()=>setConfirm('submit')}>Review and submit</button></div></details></div>
    </> : <><div><span className={styles.eyebrow}>{exam.kind === 'reading' ? 'IELTS · READING' : exam.kind === 'math' ? 'DIGITAL SAT · MATH' : 'FOCUSED PRACTICE ROOM'}</span><h1 id="exam-room-title">{exam.title}</h1><p>{active ? attempt.mode === 'timed' ? 'Timed practice' : 'Untimed practice' : 'Answer review'} · {exam.questions.length} questions</p></div>
      <div className={styles.tools}>{active && remaining !== null && <div className={styles.timer} data-urgent={remaining <= 300}><span aria-label="Time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button className={styles.quiet} onClick={() => setHideClock(value => !value)} aria-pressed={hideClock}>{hideClock ? 'Show' : 'Hide'} clock</button></div>}<button className={styles.button} aria-expanded={showDirections} aria-controls="practice-directions" onClick={() => setShowDirections(value => !value)}>Directions</button><button className={styles.button} aria-pressed={focusMode} onClick={() => setFocusMode(value => !value)}>{focusMode ? 'Exit focus view' : 'Focus view'}</button><button className={styles.button} onClick={focusScreen}>Toggle fullscreen</button><label className={styles.textScale}>Text size<select aria-label="Exam text size" value={textScale} onChange={event => setTextScale(event.target.value)}><option value="1">Standard</option><option value="1.15">Large</option><option value="1.3">Larger</option></select></label>{exam.kind === 'math' && <button type="button" ref={calculatorButton} className={styles.button} aria-expanded={calculatorOpen} onClick={() => setCalculatorOpen(value => !value)}>Calculator</button>}</div>
    </>}</header>
    {showDirections && <section className={styles.directions} id="practice-directions" aria-label="Practice directions"><h2>Directions</h2><p>{exam.scope}</p><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>{active && exam.kind === 'reading' && <button type="button" className={styles.button} onClick={() => setConfirm('reset')}>Clear attempt</button>}</section>}
    {screenMessage && <p className={styles.notice} role="status">{screenMessage}</p>}{recoveryMessage && <p className={styles.recovery} role="status">{recoveryMessage}</p>}{storageFailed && <p className={styles.notice} role="status">{storageMessage}</p>}
    {!active && <section className={styles.results} aria-labelledby="results-heading"><h2 id="results-heading" ref={reviewHeading} tabIndex={-1}>{results.maxPoints ? `${results.points} / ${results.maxPoints} ball · ${results.correct} / ${results.scoredTotal} to‘g‘ri` : results.scoredTotal ? `${results.correct} / ${results.scoredTotal} correct` : 'Your topic practice review'}</h2>{results.scoredTotal > 0 && <PracticeReportButton actor={actor} finishedAt={attempt.endedAt} title={exam.title} getItems={() => objectiveReportItems(exam, attempt.answers)} />}<p>{attempt.reason === 'expired' ? 'Time expired and your answers were submitted automatically. ' : 'Your practice has been submitted. '}{results.answered} answered · {results.unanswered} unanswered. {exam.resultNote || (satLike ? 'This is a raw practice mark, not a scaled SAT score.' : 'These raw practice marks do not predict an IELTS band.')}</p>{attempt.mode === 'timed' && <p>{attempt.exits ? `You left the exam window ${attempt.exits} ${attempt.exits === 1 ? 'time' : 'times'} during this attempt.` : 'You stayed in the exam window for the whole attempt.'}</p>}{results.scoredTotal > 0 && <dl>{Object.entries(results.byDomain).filter(([, group]) => group.scored).map(([domain, group]) => <div key={domain}><dt>{domain}</dt><dd>{group.correct} / {group.scored}{group.maxPoints ? ` · ${group.points} / ${group.maxPoints} ball` : ''}</dd></div>)}</dl>}{results.manualTotal > 0 && <p>{results.manualTotal} written questions require self-review · {results.understood} marked understood · {results.revisit} marked revisit. No automatic mark is assigned to written responses.</p>}<PracticeXpNote state={xpState} />{results.scoredTotal > 0 && results.correct < results.scoredTotal && xpUser && <DrillWeakTopics topic={weakestDomain(results.byDomain)} />}<p>Open the question map at the bottom of the screen to review each answer and its explanation.</p>{results.scoredTotal > 0 && exam.lang !== 'uz' && <PerformanceAnalysis exam={exam} attempt={attempt} />}<StudyNext exam={exam} results={results} /></section>}
    <div className={styles.examLayout}>
      <aside className={styles.palette} aria-label="Question navigation" id="practice-question-menu" data-reading-map={exam.kind === 'reading'} hidden={!showNavigator}><h2>Questions</h2><p>{results.answered} / {results.total} answered · {results.flagged} marked</p><nav className={styles.numbers} aria-label="Choose a question">{exam.questions.map((item, index) => {
        const hasAnswer = Boolean(normalizeMockAnswer(attempt.answers[item.id]));
        const marked = Boolean(attempt.flags[item.id]);
        const status = active ? hasAnswer ? 'Answered' : 'Unanswered' : item.type === 'written' ? attempt.reviews?.[item.id] === 'understood' ? 'Marked understood' : attempt.reviews?.[item.id] === 'revisit' ? 'Marked revisit' : hasAnswer ? 'Awaiting self-review' : 'Unanswered' : mockAnswerCorrect(item, attempt.answers[item.id]) ? 'Correct' : hasAnswer ? 'Incorrect' : 'Unanswered';
        return <button key={item.id} onClick={() => move(index)} aria-current={attempt.index === index ? 'step' : undefined} aria-label={`${exam.kind === 'reading' ? 'Map question' : 'Question'} ${index + 1}: ${status}${marked ? ', marked for review' : ''}`} data-answered={hasAnswer} data-marked={marked} data-result={!active ? status.toLowerCase() : undefined}>{index + 1}{marked && <span aria-hidden="true"> ⚑</span>}</button>;
      })}</nav><p className={styles.small}>Filled = answered · ⚑ = marked</p><p className={styles.small}>{storageMessage}</p></aside>
      <div className={styles.questionArea}>
        <div className={styles.questionTop}><span>{satLike ? <><b className={styles.satQuestionBadge}>{attempt.index+1}</b><span className={styles.srOnly}>Question {attempt.index+1} of {exam.questions.length}{active ? '' : ' · ' + question.domain}</span></> : <>Question {attempt.index+1} of {exam.questions.length} · {question.domain}</>}</span><button className={styles.button} aria-pressed={Boolean(attempt.flags[question.id])} disabled={!active} onClick={() => update(value => ({ ...value, flags: { ...value.flags, [question.id]: !value.flags[question.id] } }))}>{attempt.flags[question.id] ? '⚑ Marked for review' : 'Mark for review'}</button></div>
        <div className={passage ? styles.readingSplit : styles.mathSplit}>
          <section ref={promptPane} className={styles.prompt} aria-label={passage ? 'Reading passage' : 'Question prompt'} tabIndex={0} onMouseUp={captureSelection} onKeyUp={captureSelection}>
            {passage ? <>{exam.kind === 'rw' ? <p className={styles.eyebrow}>Read the text</p> : <><p className={styles.eyebrow}>Reading passage {exam.passages.indexOf(passage) + 1} of {exam.passages.length}</p><h2>{passage.title}</h2></>}<div className={styles.passageText} ref={passageText} data-line-reader={exam.kind === 'rw' && lineReader}>
                {passage.paragraphs.map(paragraph => <p className={styles.passageParagraph} key={paragraph.label}>{exam.kind !== 'rw' && <strong>{paragraph.label}</strong>}{highlightedText(`passage:${passage.id}:${paragraph.label}`, paragraph.text)}</p>)}
                {exam.kind === 'rw' && lineReader && <span className={styles.lineReaderBand} style={{ top: lineTop }} aria-hidden="true" />}
              </div></> : <><p className={styles.eyebrow}>{exam.kind === 'math' ? 'Mathematical reasoning' : exam.lang === 'uz' ? question.domain : 'Course topic question'}</p><h2 className={styles.questionHeading} ref={heading} tabIndex={-1}>{exam.lang === 'uz' ? `${attempt.index + 1}-savol` : `Question ${attempt.index + 1}`}</h2>{question.type === 'written' ? <LessonReader content={question.prompt} sessionKey={'topic-prompt-' + question.id} /> : <p className={styles.mathPrompt}>{highlightedText(`question:${question.id}`, question.prompt)}</p>}</>}
            {exam.kind === 'rw' && passage && <div className={styles.lineReaderControls}>
              <button type="button" className={styles.quiet} aria-pressed={lineReader} onClick={() => setLineReader(value => !value)}>Line reader</button>
              {lineReader && <><button type="button" className={styles.quiet} onClick={() => moveLine(-1)}>Previous line</button><button type="button" className={styles.quiet} onClick={() => moveLine(1)}>Next line</button></>}
            </div>}
            {question.type !== 'written' && <div className={styles.annotationTools}>
              <div className={styles.annotationActions}><button type="button" className={styles.quiet} disabled={!active || !selection} onClick={() => selection && highlight(selection)}>Highlight selection</button><button type="button" className={styles.quiet} disabled={!active || !passageHighlightKeys.some(key => attempt.highlights?.[key]?.length)} onClick={() => update(value => { const highlights = { ...value.highlights }; passageHighlightKeys.forEach(key => { delete highlights[key]; }); return { ...value, highlights }; })}>Clear highlights</button></div>
              <details><summary>Highlight using the keyboard</summary><label htmlFor="highlight-phrase">Type a phrase from this {passage ? 'passage' : 'question'}</label><input id="highlight-phrase" value={highlightPhrase} onChange={event => setHighlightPhrase(event.target.value)} maxLength={300} disabled={!active} /><button type="button" className={styles.button} disabled={!active} onClick={highlightTypedPhrase}>Highlight phrase</button><p className={styles.small}>Highlights the first matching phrase. You can also select text, then choose Highlight selection.</p></details>
              {annotationMessage && <p className={styles.small} role="status">{annotationMessage}</p>}
            </div>}
            <details className={styles.notes} key={noteKey}><summary>My notes</summary><label htmlFor="exam-notes">{passage ? 'Notes for this passage' : 'Notes for this question'}</label><textarea id="exam-notes" rows={4} maxLength={10000} disabled={!active} value={attempt.notes?.[noteKey] || ''} onChange={event => { const note = event.target.value; update(value => ({ ...value, notes: { ...value.notes, [noteKey]: note } })); }} /><p className={styles.small}>Your notes are unmarked and stay with this tab’s draft.</p></details>
          </section>
          {passage ? <div className={styles.readingGroup} aria-label="Questions for this passage">{exam.questions.map((item, index) => item.passageId === passage.id ? renderQuestion(item, index, true) : null)}</div> : renderQuestion(question, attempt.index)}
        </div>
        {exam.kind !== 'reading' && <footer className={styles.questionFooter}><button className={styles.button} disabled={attempt.index === 0} onClick={() => move(attempt.index - 1)}>← Previous</button><button className={styles.navigatorToggle} aria-expanded={showNavigator} aria-controls="practice-question-menu" onClick={() => setShowNavigator(value => !value)}>Question {attempt.index + 1} of {exam.questions.length} <span aria-hidden="true">▾</span></button>{attempt.index < exam.questions.length - 1 ? <button className={styles.primary} onClick={() => move(attempt.index + 1)}>Next →</button> : active && satLike ? <button className={styles.primary} onClick={()=>setConfirm('submit')}>Review and submit</button> : <button className={styles.button} onClick={() => move(0)}>Back to question 1</button>}</footer>}
      </div>
    </div>
    {exam.kind === 'reading' && passage && <nav className={styles.readingDock} aria-label="Reading parts and questions">
      <div className={styles.dockParts}>{exam.passages.map((item, index) => {
        const partQuestions = exam.questions.filter(question => question.passageId === item.id);
        const count = partQuestions.filter(question => normalizeMockAnswer(attempt.answers[question.id])).length;
        return <button type="button" key={item.id} className={styles.partButton} aria-current={passage.id === item.id ? 'step' : undefined} aria-label={`Passage ${index + 1}: ${item.title}`} onClick={() => move(exam.questions.findIndex(question => question.passageId === item.id))}><strong>Part {index + 1}</strong><span>{count} of {partQuestions.length} answered</span></button>;
      })}<button type="button" className={styles.dockMap} aria-expanded={showNavigator} aria-controls="practice-question-menu" onClick={() => setShowNavigator(value => !value)}>Question map</button></div>
      <div className={styles.dockBottom}><div className={styles.dockNumbers} aria-label="Questions in the current part">{exam.questions.map((item, index) => item.passageId === passage.id ? <button type="button" key={item.id} aria-current={index === attempt.index ? 'step' : undefined} aria-label={`Question ${index + 1}: ${normalizeMockAnswer(attempt.answers[item.id]) ? 'Answered' : 'Unanswered'}${attempt.flags[item.id] ? ', marked for review' : ''}`} data-answered={Boolean(normalizeMockAnswer(attempt.answers[item.id]))} data-marked={Boolean(attempt.flags[item.id])} onClick={() => move(index)}>{index + 1}{attempt.flags[item.id] && <span aria-hidden="true">•</span>}</button> : null)}</div><div className={styles.dockArrows}><button type="button" disabled={!attempt.index} aria-label="Previous question" onClick={() => move(attempt.index - 1)}>←</button><button type="button" disabled={attempt.index === exam.questions.length - 1} aria-label="Next question" onClick={() => move(attempt.index + 1)}>→</button></div>{active && <button type="button" ref={submitButton} className={styles.primary} onClick={() => setConfirm('submit')}>{timedSession ? 'Submit module' : 'Finish and review'}</button>}</div>
    </nav>}
    {!(exam.kind === 'reading' && active) && <div className={styles.sessionActions} data-reading-actions={exam.kind === 'reading'}>{active ? <><span>Answers remain editable until you submit or time expires.</span>{!timedSession && <button className={styles.quiet} onClick={() => setConfirm('reset')}>Clear attempt</button>}<button ref={submitButton} className={styles.primary} onClick={() => setConfirm('submit')}>Finish and review</button></> : <><Link className={styles.button} href={exam.originHref || '/mock-exams'}>{exam.originLabel || 'All mock practice'}</Link><button ref={submitButton} className={styles.primary} onClick={() => setConfirm('reset')}>Start again</button></>}</div>}
    {selection && active && <SelectionHighlightPopup selection={selection} onHighlight={() => highlight(selection)} onDismiss={() => setSelection(null)}/> }
    {exam.kind === 'math' && referenceOpen && <SatReferenceSheet onClose={()=>{setReferenceOpen(false);referenceButton.current?.focus();}}/>}
    {exam.kind === 'math' && <EmbeddedDesmos open={calculatorOpen} onClose={() => setCalculatorOpen(false)} returnFocusRef={calculatorButton}/>}
    {confirm && <section className={styles.confirm} aria-labelledby="confirm-heading"><h2 id="confirm-heading" tabIndex={-1} ref={confirmHeading}>{confirm === 'submit' ? 'Submit this practice?' : 'Clear this attempt and start again?'}</h2><p>{confirm === 'submit' ? `${results.unanswered} unanswered questions and ${results.flagged} marked for review. ${timedSession ? 'After submission, this module closes. You can review it at the end of the mock.' : 'After submission, answers close and explanations become available.'}${attempt.mode === 'timed' ? ' Your timer continues while you decide.' : ''}` : 'Your answers, notes, highlights and saved draft will be cleared from this tab.'}</p><div className={styles.actions}><button className={styles.button} onClick={cancelConfirm}>{confirm === 'submit' || active ? 'Keep working' : 'Keep this result'}</button><button className={styles.primary} onClick={() => confirm === 'submit' ? setAttempt(value => finishMockAttempt(value)) : reset()}>{confirm === 'submit' ? 'Submit answers' : 'Clear and restart'}</button></div></section>}
  </div>;
}
