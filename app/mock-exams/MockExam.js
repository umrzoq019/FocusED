'use client';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { createMockAttempt, changeMockAttempt, finishMockAttempt, mockAttemptExpired, mockSecondsRemaining, mockResults, mockAnswerCorrect, normalizeMockAnswer, reviewMockWritten } from '../lib/mock-exam.mjs';
import styles from './mock-exams.module.css';

const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const LessonReader = dynamic(() => import('../components/LessonReader'), { loading: () => <p>Opening question text…</p> });

export default function MockExam({ exam }) {
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [now, setNow] = useState(0);
  const [confirm, setConfirm] = useState('');
  const [hideClock, setHideClock] = useState(false);
  const [screenMessage, setScreenMessage] = useState('');
  const [showNavigator, setShowNavigator] = useState(false);
  const [showDirections, setShowDirections] = useState(false);
  const questionNodes = useRef({}), navigationRequested = useRef(false);
  const workspace = useRef(null), heading = useRef(null), promptPane = useRef(null), confirmHeading = useRef(null), submitButton = useRef(null), reviewHeading = useRef(null);
  const active = attempt?.status === 'active';
  const question = exam.questions[attempt?.index || 0];
  const passage = exam.passages?.find(item => item.id === question.passageId);
  const results = attempt ? mockResults(exam, attempt) : null;
  const remaining = attempt ? mockSecondsRemaining(attempt, now) : null;

  useEffect(() => { setReady(true); }, []);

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
    if (!active) return;
    const warn = event => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [active]);
  useEffect(() => {
    if (!attempt) return;
    if (exam.kind === 'reading') {
      const node = questionNodes.current[question.id];
      node?.focus({ preventScroll: true });
      if (navigationRequested.current) node?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      navigationRequested.current = false;
    } else heading.current?.focus();
  }, [attempt?.index, attempt?.startedAt, exam.kind, question.id]);
  useEffect(() => { if (promptPane.current) promptPane.current.scrollTop = 0; }, [passage?.id]);
  useEffect(() => { if (confirm) confirmHeading.current?.focus(); }, [confirm]);
  useEffect(() => {
    if (attempt?.status === 'review') { setConfirm(''); setShowNavigator(true); reviewHeading.current?.focus(); }
  }, [attempt?.status]);

  const start = mode => { const time = Date.now(); setNow(time); setAttempt(createMockAttempt(exam, mode, time)); setConfirm(''); setHideClock(false); setShowNavigator(exam.kind === 'reading'); setShowDirections(false); };
  const update = change => setAttempt(value => changeMockAttempt(value, change));
  const move = index => {
    navigationRequested.current = true;
    setConfirm('');
    setAttempt(value => value ? { ...value, index } : value);
  };
  const cancelConfirm = () => { setConfirm(''); submitButton.current?.focus(); };
  const reset = () => { setAttempt(null); setConfirm(''); setScreenMessage(''); };
  const focusScreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (workspace.current?.requestFullscreen) await workspace.current.requestFullscreen();
      else setScreenMessage('Fullscreen is unavailable in this browser. You can still complete the practice here.');
    } catch { setScreenMessage('Fullscreen could not open. You can still complete the practice here.'); }
  };

  const renderQuestion = (question, index, reading = false) => {
    const answered = Boolean(normalizeMockAnswer(attempt?.answers[question.id]));
    const correct = mockAnswerCorrect(question, attempt?.answers[question.id]);
    return <section key={question.id} id={'exam-question-' + question.id} ref={node => { questionNodes.current[question.id] = node; }} tabIndex={reading ? -1 : undefined} className={styles.answerPanel} aria-label={reading ? 'Question ' + (index + 1) : 'Your answer'} data-current={attempt?.index === index}>

            {reading && <><h2 className={styles.questionHeading} tabIndex={-1}>Question {index + 1}</h2><p className={styles.readingQuestion}>{question.prompt}</p></>}
            {question.answerInstructions && <p className={styles.answerInstructions} id={'instructions-' + question.id}>{question.answerInstructions}</p>}
            {question.type === 'choice' && question.domain === 'Matching headings' ? <div className={styles.textAnswer}><label htmlFor={'answer-' + question.id}>Choose a heading</label><select id={'answer-' + question.id} disabled={!active} value={attempt.answers[question.id] || ''} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }}><option value="">Select a heading</option>{question.options.map(option => <option key={option} value={option}>{option}</option>)}</select></div> : question.type === 'choice' ? <fieldset className={styles.options} disabled={!active}><legend>{active ? 'Choose one answer' : 'Your answer'}</legend>{question.options.map((option, index) => <label className={styles.option} key={option} data-selected={attempt.answers[question.id] === option} data-correct={!active && question.answers.includes(option)}><input type="radio" name={question.id} value={option} checked={attempt.answers[question.id] === option} onChange={() => update(value => ({ ...value, answers: { ...value.answers, [question.id]: option } }))} /><span className={styles.optionLetter} aria-hidden="true">{String.fromCharCode(65 + index)}</span><span>{option}</span></label>)}</fieldset> : <div className={styles.textAnswer}><label htmlFor={'answer-' + question.id}>{question.type === 'numeric' ? 'Numeric answer' : question.type === 'written' ? 'Your answer and working' : 'Your answer'}</label>{question.type === 'written' ? <textarea id={'answer-' + question.id} rows={10} value={attempt.answers[question.id] || ''} disabled={!active} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }} maxLength={20000} /> : <input id={'answer-' + question.id} type="text" autoComplete="off" spellCheck={false} value={attempt.answers[question.id] || ''} disabled={!active} aria-describedby={question.answerInstructions ? 'instructions-' + question.id : undefined} onChange={event => { const answer = event.target.value; update(value => ({ ...value, answers: { ...value.answers, [question.id]: answer } })); }} maxLength={100} />}{question.type === 'numeric' && <p className={styles.small}>Enter a number or fraction, without units.</p>}{question.type === 'written' && <p className={styles.small}>Written working requires self-review after submission; no automatic mark is assigned.</p>}</div>}
            {active && answered && <button className={styles.quiet} onClick={() => update(value => { const answers = { ...value.answers }; delete answers[question.id]; return { ...value, answers }; })}>Clear answer</button>}
            {!active && <section className={styles.explanation} aria-label="Answer and explanation"><h3>{question.type === 'written' ? 'Compare your working' : correct ? 'Correct' : answered ? 'Not quite' : 'Unanswered'}</h3>{question.type === 'written' ? <><LessonReader content={question.explanation} sessionKey={'topic-solution-' + question.id} /><p>Choose your own review status. This does not assign an examination mark.</p><div className={styles.actions}><button className={styles.button} aria-pressed={attempt.reviews?.[question.id] === 'understood'} onClick={() => setAttempt(value => reviewMockWritten(value, question, 'understood'))}>I understand this</button><button className={styles.button} aria-pressed={attempt.reviews?.[question.id] === 'revisit'} onClick={() => setAttempt(value => reviewMockWritten(value, question, 'revisit'))}>Revisit this question</button></div></> : <><p><strong>Your answer:</strong> {attempt.answers[question.id] || 'No answer'}</p><p><strong>Correct answer:</strong> {question.answers[0]}</p><p>{question.explanation}</p></>}</section>}

    {reading && <button type="button" className={styles.quiet} aria-label={'Mark question ' + (index + 1) + ' for review'} aria-pressed={Boolean(attempt?.flags[question.id])} disabled={!active} onClick={() => update(value => ({ ...value, flags: { ...value.flags, [question.id]: !value.flags[question.id] } }))}>{attempt?.flags[question.id] ? '⚑ Marked for review' : 'Mark for review'}</button>}
    </section>;
  };

  if (!attempt) return <div className={styles.page} lang="en">
    <Link className={styles.back} href={exam.originHref || '/mock-exams'}>← {exam.originLabel || 'All mock practice'}</Link>
    <header className={styles.intro}><p className={styles.eyebrow}>{exam.qualification} · {exam.authorLabel || 'Original FocusED practice'}</p><h1>{exam.title}</h1><p className={styles.lead}>{exam.description}</p><p className={styles.scope}>{exam.scope}</p></header>
    <section className={styles.instructions} aria-labelledby="instructions-heading"><h2 id="instructions-heading">Before you begin</h2><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul>
      {exam.kind === 'math' && <p><a href="https://www.desmos.com/testing/cb-digital-sat/graphing" target="_blank" rel="noopener noreferrer">Open the Desmos SAT calculator ↗</a> before starting. The timer continues when you use another tab.</p>}
      <p>There is no pause in timed mode. Your attempt stays in this page session; refreshing or leaving this page clears it. No score is saved to your account.</p>
      <div className={styles.actions}><button className={styles.primary} disabled={!ready} onClick={() => start('timed')}>Start {exam.minutes}-minute practice</button><button className={styles.button} disabled={!ready} onClick={() => start('untimed')}>Start untimed practice</button></div>
    </section>
  </div>;

  return <div ref={workspace} className={styles.workspace} lang="en" data-mock-status={attempt.status} data-exam-kind={exam.kind}>
    <header className={styles.toolbar}><div><span className={styles.eyebrow}>FOCUSED PRACTICE ROOM</span><h1>{exam.title}</h1><p>{active ? attempt.mode === 'timed' ? 'Timed practice' : 'Untimed practice' : 'Answer review'} · {exam.questions.length} questions</p></div>
      <div className={styles.tools}>{active && remaining !== null && <div className={styles.timer} data-urgent={remaining <= 300}><span aria-label="Time remaining">{hideClock && remaining > 300 ? 'Timer running' : clock(remaining)}</span><button className={styles.quiet} onClick={() => setHideClock(value => !value)} aria-pressed={hideClock}>{hideClock ? 'Show' : 'Hide'} clock</button></div>}<button className={styles.button} aria-expanded={showDirections} aria-controls="practice-directions" onClick={() => setShowDirections(value => !value)}>Directions</button><button className={styles.button} onClick={focusScreen}>Toggle fullscreen</button>{exam.kind === 'math' && <a className={styles.button} href="https://www.desmos.com/testing/cb-digital-sat/graphing" target="_blank" rel="noopener noreferrer">Calculator ↗</a>}</div>
    </header>
    {showDirections && <section className={styles.directions} id="practice-directions" aria-label="Practice directions"><h2>Directions</h2><p>{exam.scope}</p><ul>{exam.instructions.map(instruction => <li key={instruction}>{instruction}</li>)}</ul></section>}
    {screenMessage && <p className={styles.notice} role="status">{screenMessage}</p>}
    {!active && <section className={styles.results} aria-labelledby="results-heading"><h2 id="results-heading" ref={reviewHeading} tabIndex={-1}>{results.scoredTotal ? `${results.correct} / ${results.scoredTotal} correct` : 'Your topic practice review'}</h2><p>{attempt.reason === 'expired' ? 'Time expired and your answers were submitted automatically. ' : 'Your practice has been submitted. '}{results.answered} answered · {results.unanswered} unanswered. {exam.resultNote || (exam.kind === 'math' ? 'This is a raw practice mark, not a scaled SAT score.' : 'These raw practice marks do not predict an IELTS band.')}</p>{results.scoredTotal > 0 && <dl>{Object.entries(results.byDomain).filter(([, group]) => group.scored).map(([domain, group]) => <div key={domain}><dt>{domain}</dt><dd>{group.correct} / {group.scored}</dd></div>)}</dl>}{results.manualTotal > 0 && <p>{results.manualTotal} written questions require self-review · {results.understood} marked understood · {results.revisit} marked revisit. No automatic mark is assigned to written responses.</p>}<p>Use the question numbers to review your answers and the explanations.</p></section>}
    <div className={styles.examLayout}>
      <aside className={styles.palette} aria-label="Question navigation" id="practice-question-menu" hidden={!showNavigator}><h2>Questions</h2><p>{results.answered} / {results.total} answered · {results.flagged} marked</p>{exam.passages?.length > 1 && <nav className={styles.passageTabs} aria-label="Choose a passage">{exam.passages.map((item, index) => <button key={item.id} className={styles.button} aria-current={passage?.id === item.id ? 'step' : undefined} onClick={() => { const first = exam.questions.findIndex(question => question.passageId === item.id); if (first >= 0) move(first); }}>Passage {index + 1}<span className={styles.small}>{item.title}</span></button>)}</nav>}<nav className={styles.numbers} aria-label="Choose a question">{exam.questions.map((item, index) => {
        const hasAnswer = Boolean(normalizeMockAnswer(attempt.answers[item.id]));
        const marked = Boolean(attempt.flags[item.id]);
        const status = active ? hasAnswer ? 'Answered' : 'Unanswered' : item.type === 'written' ? attempt.reviews?.[item.id] === 'understood' ? 'Marked understood' : attempt.reviews?.[item.id] === 'revisit' ? 'Marked revisit' : hasAnswer ? 'Awaiting self-review' : 'Unanswered' : mockAnswerCorrect(item, attempt.answers[item.id]) ? 'Correct' : hasAnswer ? 'Incorrect' : 'Unanswered';
        return <button key={item.id} onClick={() => move(index)} aria-current={attempt.index === index ? 'step' : undefined} aria-label={`Question ${index + 1}: ${status}${marked ? ', marked for review' : ''}`} data-answered={hasAnswer} data-marked={marked} data-result={!active ? status.toLowerCase() : undefined}>{index + 1}{marked && <span aria-hidden="true"> ⚑</span>}</button>;
      })}</nav><p className={styles.small}>Filled = answered · ⚑ = marked</p><p className={styles.small}>This session is kept only while this page stays open.</p></aside>
      <div className={styles.questionArea}>
        <div className={styles.questionTop}><span>Question {attempt.index + 1} of {exam.questions.length} · {question.domain}</span><button className={styles.button} aria-pressed={Boolean(attempt.flags[question.id])} disabled={!active} onClick={() => update(value => ({ ...value, flags: { ...value.flags, [question.id]: !value.flags[question.id] } }))}>{attempt.flags[question.id] ? '⚑ Marked for review' : 'Mark for review'}</button></div>
        <div className={passage ? styles.readingSplit : styles.mathSplit}>
          <section ref={promptPane} className={styles.prompt} aria-label={passage ? 'Reading passage' : 'Question prompt'}>
            {passage ? <><p className={styles.eyebrow}>Reading passage {exam.passages.indexOf(passage) + 1} of {exam.passages.length}</p><h2>{passage.title}</h2>{passage.paragraphs.map(paragraph => <p className={styles.passageParagraph} key={paragraph.label}><strong>{paragraph.label}</strong>{paragraph.text}</p>)}</> : <><p className={styles.eyebrow}>{exam.kind === 'math' ? 'Mathematical reasoning' : 'Course topic question'}</p><h2 className={styles.questionHeading} ref={heading} tabIndex={-1}>Question {attempt.index + 1}</h2>{question.type === 'written' ? <LessonReader content={question.prompt} sessionKey={'topic-prompt-' + question.id} /> : <p className={styles.mathPrompt}>{question.prompt}</p>}</>}
          </section>
          {passage ? <div className={styles.readingGroup} aria-label="Questions for this passage">{exam.questions.map((item, index) => item.passageId === passage.id ? renderQuestion(item, index, true) : null)}</div> : renderQuestion(question, attempt.index)}
        </div>
        <footer className={styles.questionFooter}><button className={styles.button} disabled={attempt.index === 0} onClick={() => move(attempt.index - 1)}>← Previous</button><button className={styles.navigatorToggle} aria-expanded={showNavigator} aria-controls="practice-question-menu" onClick={() => setShowNavigator(value => !value)}>Question {attempt.index + 1} of {exam.questions.length} <span aria-hidden="true">▾</span></button>{attempt.index < exam.questions.length - 1 ? <button className={styles.primary} onClick={() => move(attempt.index + 1)}>Next →</button> : <button className={styles.button} onClick={() => move(0)}>Back to question 1</button>}</footer>
      </div>
    </div>
    <div className={styles.sessionActions}>{active ? <><span>Answers remain editable until you submit or time expires.</span><button ref={submitButton} className={styles.primary} onClick={() => setConfirm('submit')}>Finish and review</button></> : <><Link className={styles.button} href={exam.originHref || '/mock-exams'}>{exam.originLabel || 'All mock practice'}</Link><button ref={submitButton} className={styles.primary} onClick={() => setConfirm('reset')}>Start again</button></>}</div>
    {confirm && <section className={styles.confirm} aria-labelledby="confirm-heading"><h2 id="confirm-heading" tabIndex={-1} ref={confirmHeading}>{confirm === 'submit' ? 'Submit this practice?' : 'Clear this attempt and start again?'}</h2><p>{confirm === 'submit' ? `${results.unanswered} unanswered questions and ${results.flagged} marked for review. After submission, answers close and explanations become available.${attempt.mode === 'timed' ? ' Your timer continues while you decide.' : ''}` : 'Your answers and this result will be cleared from the page session.'}</p><div className={styles.actions}><button className={styles.button} onClick={cancelConfirm}>{confirm === 'submit' ? 'Keep working' : 'Keep this result'}</button><button className={styles.primary} onClick={() => confirm === 'submit' ? setAttempt(value => finishMockAttempt(value)) : reset()}>{confirm === 'submit' ? 'Submit answers' : 'Clear and restart'}</button></div></section>}
  </div>;
}
