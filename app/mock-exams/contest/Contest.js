'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/api-client';
import { satPromptBlocks } from '../../lib/sat-module.mjs';
import styles from './contest.module.css';

const StudyMath = dynamic(() => import('../../components/StudyMath'));
const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
const draftKey = (user, week) => `focused:contest-draft:v1:${encodeURIComponent(user)}:${week}`;

async function call(method, body) {
  const response = await authFetch('/api/contest', { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body), cache: 'no-store' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) throw new Error(data.error || 'The contest could not be reached. Please try again.');
  return data;
}

function Prompt({ text }) {
  return satPromptBlocks(text).map((block, index) => block.type === 'table'
    ? <div className={styles.tableScroll} key={index}><table><caption>Question data</caption><thead><tr>{block.headers.map((cell, column) => <th key={column} scope="col"><StudyMath text={cell} /></th>)}</tr></thead><tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, column) => column === 0 ? <th key={column} scope="row"><StudyMath text={cell} /></th> : <td key={column}><StudyMath text={cell} /></td>)}</tr>)}</tbody></table></div>
    : <span key={index}><StudyMath text={block.text} /></span>);
}

function Board({ rows, participants }) {
  if (!rows?.length) return <p className={styles.muted}>Nobody has finished yet this week. Be the first on the board.</p>;
  return <>
    <ol className={styles.board}>{rows.map(row => <li key={row.rank} data-you={row.you || undefined}><span className={styles.rank}>{row.rank}</span><span className={styles.name}>{row.name}{row.you ? ' (you)' : ''}</span><span>{row.score}/10</span><span className={styles.time}>{clock(row.seconds)}</span></li>)}</ol>
    <p className={styles.muted}>{participants} {participants === 1 ? 'student has' : 'students have'} finished this week. Ties are broken by time.</p>
  </>;
}

export default function Contest() {
  const { user, loading } = useAuth();
  const [info, setInfo] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [run, setRun] = useState(null), [answers, setAnswers] = useState({}), [left, setLeft] = useState(0), [result, setResult] = useState(null);
  const submitting = useRef(false), answersRef = useRef({});
  const student = user?.role === 'student';

  useEffect(() => {
    if (!student) return;
    let active = true;
    call('GET').then(data => { if (active) setInfo(data); }).catch(issue => { if (active) setError(issue.message); });
    return () => { active = false; };
  }, [student]);

  const submit = useCallback(async (given) => {
    if (submitting.current) return;
    submitting.current = true; setBusy(true); setError('');
    try {
      const data = await call('POST', { action: 'submit', answers: given });
      setResult(data); setRun(null);
      try { sessionStorage.removeItem(draftKey(user.id, info.week.key)); } catch { /* storage unavailable */ }
      setInfo(previous => ({ ...previous, state: 'done', leaderboard: data.leaderboard ?? previous.leaderboard, participants: data.participants ?? previous.participants, me: data.me ?? previous.me }));
    } catch (issue) { setError(issue.message); submitting.current = false; }
    finally { setBusy(false); }
  }, [user, info]);

  useEffect(() => {
    if (!run) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((run.startedAt + run.minutes * 60000 - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) submit(answersRef.current);
    };
    tick(); const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [run, submit]);
  useEffect(() => {
    answersRef.current = answers;
    if (!run) return;
    try { sessionStorage.setItem(draftKey(user.id, info.week.key), JSON.stringify(answers)); } catch { /* storage unavailable */ }
  }, [answers, run, user, info]);

  async function start() {
    setBusy(true); setError('');
    try {
      const data = await call('POST', { action: 'start' });
      let draft = {};
      try { draft = JSON.parse(sessionStorage.getItem(draftKey(user.id, info.week.key)) || '{}') || {}; } catch { /* storage unavailable */ }
      setAnswers(draft); setRun(data);
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }

  const shell = children => <div className={styles.page}><header className={styles.head}><p className={styles.eyebrow}>Weekly contest</p><h1>Ten SAT questions. One attempt. Resets every Monday.</h1></header>{children}</div>;

  if (loading) return shell(<p role="status" className={styles.muted}>Loading…</p>);
  if (!user) return shell(<div className={styles.card}><p>Sign in with a student account to enter the weekly contest and appear on the leaderboard.</p><Link className={styles.primary} href="/login">Sign in</Link></div>);
  if (!student) return shell(<div className={styles.card}><p>The weekly contest is for student accounts.</p><Link className={styles.secondary} href="/mock-exams">Back to practice</Link></div>);
  if (!info) return shell(error ? <p role="alert" className={styles.error}>{error}</p> : <p role="status" className={styles.muted}>Loading this week’s contest…</p>);

  if (run) {
    const answered = run.questions.filter(question => answers[question.id]?.trim()).length;
    return <div className={styles.page}>
      <div className={styles.timer} role="timer" aria-label={`${left} seconds left`}><strong>{clock(left)}</strong><span>{answered} of {run.questions.length} answered</span></div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <ol className={styles.questions}>{run.questions.map((question, index) => <li key={question.id} className={styles.question}>
        <h2>Question {index + 1}</h2>
        <p className={styles.prompt}><Prompt text={question.prompt} /></p>
        {question.format === 'choice'
          ? <fieldset><legend className={styles.hidden}>Choose one answer for question {index + 1}</legend>{question.choices.map((choice, position) => { const letter = String.fromCharCode(65 + position); return <label key={letter} className={styles.option}><input type="radio" name={question.id} value={letter} checked={answers[question.id] === letter} onChange={() => setAnswers(value => ({ ...value, [question.id]: letter }))} /><span><strong>{letter}.</strong> <StudyMath text={choice} /></span></label>; })}</fieldset>
          : <label className={styles.numeric}>Your answer<input type="text" inputMode="decimal" autoComplete="off" maxLength={20} value={answers[question.id] || ''} onChange={event => setAnswers(value => ({ ...value, [question.id]: event.target.value }))} /></label>}
      </li>)}</ol>
      <div className={styles.actions}><button type="button" className={styles.primary} disabled={busy} onClick={() => submit(answers)}>{busy ? 'Submitting…' : 'Submit my answers'}</button><p className={styles.muted}>You can submit once. Unanswered questions score zero.</p></div>
    </div>;
  }

  if (result) return shell(<>
    <section className={styles.card} aria-live="polite">
      <h2>{result.score} / {result.total} correct · {clock(result.seconds)}</h2>
      {result.late && <p className={styles.error}>Time had run out, so this entry was scored as unanswered.</p>}
      {result.me && <p>You are <strong>#{result.me.rank}</strong> of {result.participants} this week. The board may change until Monday.</p>}
    </section>
    <section className={styles.card}><h2>Leaderboard</h2><Board rows={info.leaderboard} participants={info.participants} /></section>
    <section className={styles.card}><h2>Review</h2><ol className={styles.review}>{result.review.map((row, index) => <li key={row.id}><strong>Question {index + 1} · {row.yours === row.correct ? 'Correct' : row.yours ? 'Not quite' : 'Unanswered'}:</strong> you answered {row.yours || 'nothing'}; correct answer {row.correct}.<div><StudyMath text={row.explanation} /></div></li>)}</ol></section>
    <Link className={styles.secondary} href="/mock-exams">Back to practice</Link>
  </>);

  const ends = new Date(info.week.endsAt).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  return shell(<>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <section className={styles.card}>
      {info.state === 'done'
        ? <><h2>You have entered this week</h2>{info.me && <p>You scored {info.me.score}/10 and sit at <strong>#{info.me.rank}</strong>. A new set opens on {ends}.</p>}</>
        : <><h2>{info.state === 'started' ? 'Your attempt is still running' : 'This week’s set is ready'}</h2><p>{info.size} questions, half maths and half reading and writing, the same for every student. You have {info.minutes} minutes once you start, and you can enter once. Your score is checked on our server, and ties are broken by time. The set resets on {ends}.</p><button type="button" className={styles.primary} disabled={busy} onClick={start}>{busy ? 'Starting…' : info.state === 'started' ? 'Resume my attempt' : 'Start the contest'}</button></>}
    </section>
    <section className={styles.card}><h2>This week’s leaderboard</h2><Board rows={info.leaderboard} participants={info.participants} /></section>
  </>);
}
