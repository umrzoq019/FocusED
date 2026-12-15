'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/api-client';
import { satPromptBlocks } from '../../lib/sat-module.mjs';
import { LEAGUES, PROMOTION_MIN_SCORE, TOP_TIER, leaguePrizes, ordinal, timeLeft } from '../../lib/contest-league.mjs';
import { AI_CREDIT_CHANGED } from '../../lib/ai-costs.mjs';
import TokenIcon from '../../components/TokenIcon';
import styles from './contest.module.css';

const StudyMath = dynamic(() => import('../../components/StudyMath'));
const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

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

function Shield({ tier, size = 56, muted = false }) {
  return <svg className={styles.shield} data-tier={LEAGUES[tier]?.id} data-muted={muted || undefined} width={size} height={size * 1.12} viewBox="0 0 50 56" aria-hidden="true">
    <path d="M25 2 46 9v17c0 13.5-9 23.5-21 28C13 49.5 4 39.5 4 26V9Z" className={styles.shieldBody} />
    <path d="M25 8 40 13v13c0 10-6.5 17.5-15 21-8.5-3.5-15-11-15-21V13Z" className={styles.shieldInner} />
    <text x="25" y="33" textAnchor="middle" className={styles.shieldText}>{tier + 1}</text>
  </svg>;
}

function Ladder({ tier }) {
  return <ol className={styles.ladder} aria-label="Leagues">{LEAGUES.map((league, index) => <li key={league.id} aria-current={index === tier ? 'true' : undefined}>
    <Shield tier={index} size={index === tier ? 40 : 28} muted={index > tier} /><span>{league.name}</span>
  </li>)}</ol>;
}

function Prizes({ tier }) {
  const prizes = leaguePrizes(tier);
  return <div className={styles.prizes}>
    <ol className={styles.prizeList} aria-label={`${LEAGUES[tier].name} prizes in AI credits`}>
      {prizes.map((credits, index) => <li key={index} className={styles.prize} data-place={index + 1}><span>{ordinal(index + 1)}</span><strong><TokenIcon size={16} />{credits}</strong></li>)}
    </ol>
    <p className={styles.prizeNote}>AI credits for the final top {prizes.length} with at least {PROMOTION_MIN_SCORE} correct, paid when the week ends on Monday. Prize credits do not reset with your monthly allowance.</p>
  </div>;
}

function Board({ rows, participants, zones, tier }) {
  if (!rows?.length) return <p className={styles.muted}>Nobody in your league has finished yet this week. The first finisher leads the board.</p>;
  const next = LEAGUES[tier + 1]?.name, previous = LEAGUES[tier - 1]?.name;
  return <>
    <ol className={styles.board}>{rows.flatMap((row, index) => [
      zones.promote > 0 && index === 0 && tier < TOP_TIER && <li key="promote" className={styles.zoneLabel} data-zone="promote">Promotion zone · top {zones.promote} with {PROMOTION_MIN_SCORE}+ correct move up to {next}</li>,
      zones.demote > 0 && index === participants - zones.demote && tier > 0 && <li key="demote" className={styles.zoneLabel} data-zone="demote">Demotion zone · bottom {zones.demote} move down to {previous}</li>,
      <li key={row.rank} className={styles.row} data-you={row.you || undefined} data-zone={row.zone}><span className={styles.rank}>{row.rank}</span><span className={styles.who}><span className={styles.name}>{row.name}{row.you ? ' (you)' : ''}</span>{row.prize > 0 && <span className={styles.prizeChip} title={`${row.prize} AI credits if this place holds until Monday`}><TokenIcon size={14} />{row.prize}</span>}</span><span className={styles.xp}>{row.xp} XP</span><span className={styles.time}>{row.score}/10 · {clock(row.seconds)}</span></li>,
    ].filter(Boolean))}</ol>
    <p className={styles.muted}>{participants} {participants === 1 ? 'student has' : 'students have'} finished in this league. Ranked by correct answers, then time.</p>
  </>;
}

function Run({ run, onCheck, onFinish, busy, error }) {
  const [index, setIndex] = useState(() => Math.max(0, run.questions.findIndex(question => !run.checked[question.id])));
  const [draft, setDraft] = useState(''), [left, setLeft] = useState(0);
  const question = run.questions[index], result = run.checked[question.id];
  const done = run.questions.filter(item => run.checked[item.id]).length;
  const finishing = useRef(false);
  const finish = useCallback(() => { if (!finishing.current) { finishing.current = true; onFinish(); } }, [onFinish]);
  useEffect(() => {
    const tick = () => { const remaining = Math.max(0, Math.ceil((run.startedAt + run.minutes * 60000 - Date.now()) / 1000)); setLeft(remaining); if (!remaining) finish(); };
    tick(); const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [run.startedAt, run.minutes, finish]);
  useEffect(() => { setDraft(''); }, [index]);
  const nextOpen = () => {
    const order = [...run.questions.slice(index + 1), ...run.questions.slice(0, index)];
    const target = order.find(item => !run.checked[item.id]);
    if (target) setIndex(run.questions.indexOf(target)); else finish();
  };
  const check = async () => { if (draft.trim()) await onCheck(question.id, draft.trim()); };
  const letterOf = position => String.fromCharCode(65 + position);
  const shown = value => question.format === 'choice' ? `${value}. ${question.choices[value.charCodeAt(0) - 65] || ''}` : value;

  return <div className={styles.run}>
    <div className={styles.runTop}>
      <ol className={styles.progress} aria-label={`${done} of ${run.questions.length} answered`}>{run.questions.map((item, position) => <li key={item.id}><button type="button" aria-label={`Question ${position + 1}${run.checked[item.id] ? (run.checked[item.id].correct ? ', correct' : ', incorrect') : ''}`} aria-current={position === index ? 'step' : undefined} data-state={run.checked[item.id] ? (run.checked[item.id].correct ? 'right' : 'wrong') : undefined} onClick={() => setIndex(position)} /></li>)}</ol>
      <div className={styles.timer} role="timer" aria-label={`${left} seconds left`} data-low={left < 120 || undefined}>{clock(left)}</div>
    </div>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <section className={styles.stage} aria-labelledby="contest-question">
      <p className={styles.counter}>Question {index + 1} of {run.questions.length} · {question.section === 'math' ? 'Math' : 'Reading and Writing'}</p>
      <h2 id="contest-question" className={styles.prompt}><Prompt text={question.prompt} /></h2>
      {question.format === 'choice'
        ? <div className={styles.choices} role="radiogroup" aria-labelledby="contest-question">{question.choices.map((choice, position) => { const letter = letterOf(position), picked = (result?.answer || draft) === letter; return <button type="button" role="radio" aria-checked={picked} key={letter} disabled={Boolean(result)} className={styles.choice} data-state={result ? (letter === result.correctAnswer ? 'right' : picked ? 'wrong' : undefined) : undefined} onClick={() => setDraft(letter)}><span className={styles.letter}>{letter}</span><span><StudyMath text={choice} /></span></button>; })}</div>
        : <label className={styles.numeric}>Your answer<input type="text" inputMode="decimal" autoComplete="off" maxLength={20} disabled={Boolean(result)} value={result?.answer ?? draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') check(); }} /></label>}
    </section>
    <div className={styles.dock} data-state={result ? (result.correct ? 'right' : 'wrong') : undefined} aria-live="polite">
      {result ? <div className={styles.feedback}>
        <strong>{result.correct ? 'Correct' : `Not quite. The answer is ${shown(result.correctAnswer)}`}</strong>
        <details><summary>Why</summary><StudyMath text={result.explanation} /></details>
      </div> : <button type="button" className={styles.skip} onClick={nextOpen} disabled={busy}>Skip for now</button>}
      {result
        ? <button type="button" className={styles.primary} onClick={nextOpen} disabled={busy}>{done === run.questions.length ? 'See my result' : 'Continue'}</button>
        : <button type="button" className={styles.primary} onClick={check} disabled={busy || !draft.trim()}>{busy ? 'Checking…' : 'Check'}</button>}
    </div>
    <p className={styles.muted}>Each answer is locked once you check it. {done < run.questions.length ? <button type="button" className={styles.link} onClick={finish} disabled={busy}>Finish now with {run.questions.length - done} unanswered</button> : null}</p>
  </div>;
}

export default function Contest() {
  const { user, loading } = useAuth();
  const [info, setInfo] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [run, setRun] = useState(null), [result, setResult] = useState(null);
  const student = user?.role === 'student';

  useEffect(() => {
    if (!student) return;
    let active = true;
    call('GET').then(data => {
      if (!active) return;
      setInfo(data);
      // A paid prize changes the AI credit balance shown in the sidebar.
      if (data.lastPrize) window.dispatchEvent(new Event(AI_CREDIT_CHANGED));
    }).catch(issue => { if (active) setError(issue.message); });
    return () => { active = false; };
  }, [student]);

  const start = async () => {
    setBusy(true); setError('');
    try { const data = await call('POST', { action: 'start' }); setRun({ ...data, checked: Object.fromEntries((data.checked || []).map(row => [row.id, row])) }); }
    catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };
  const check = async (questionId, answer) => {
    setBusy(true); setError('');
    try { const data = await call('POST', { action: 'check', questionId, answer }); setRun(previous => ({ ...previous, checked: { ...previous.checked, [data.id]: data } })); }
    catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };
  const finish = useCallback(async () => {
    setBusy(true); setError('');
    try {
      const data = await call('POST', { action: 'submit' });
      setResult(data); setRun(null);
      setInfo(previous => ({ ...previous, state: 'done', streak: data.streak ?? previous.streak, leaderboard: data.leaderboard ?? previous.leaderboard, participants: data.participants ?? previous.participants, zones: data.zones ?? previous.zones, me: data.me ?? previous.me }));
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }, []);

  const tier = info?.league?.tier ?? 0, league = LEAGUES[tier];
  const ends = useMemo(() => info ? timeLeft(info.week.endsAt) : '', [info]);
  const shell = children => <div className={styles.page}>{children}</div>;

  if (loading) return shell(<p role="status" className={styles.muted}>Loading…</p>);
  if (!user) return shell(<><Intro /><div className={styles.card}><p>Sign in with a student account to join a league, earn XP and appear on the weekly board.</p><Link className={styles.primary} href="/login?next=%2Fmock-exams%2Fcontest">Sign in</Link></div></>);
  if (!student) return shell(<><Intro /><div className={styles.card}><p>The weekly contest is for student accounts.</p><Link className={styles.secondary} href="/mock-exams">Back to practice</Link></div></>);
  if (!info) return shell(error ? <p role="alert" className={styles.error}>{error}</p> : <p role="status" className={styles.muted}>Loading your league…</p>);
  if (run) return shell(<Run run={run} onCheck={check} onFinish={finish} busy={busy} error={error} />);

  const header = <header className={styles.league} data-tier={league.id}>
    <Shield tier={tier} size={72} />
    <div className={styles.leagueText}>
      <p className={styles.kicker}>Weekly contest · ends in {ends}</p>
      <h1>{league.name} league</h1>
      <p>{tier < TOP_TIER ? `Finish in the top 20% with at least ${PROMOTION_MIN_SCORE} correct to reach ${LEAGUES[tier + 1].name}.` : 'The top league. Hold your place on the board.'}</p>
    </div>
    <dl className={styles.stats}>
      <div><dt>Streak</dt><dd>{info.streak} {info.streak === 1 ? 'week' : 'weeks'}</dd></div>
      <div><dt>This week</dt><dd>{info.me ? `${info.me.xp} XP` : '—'}</dd></div>
    </dl>
  </header>;

  if (result) return shell(<>
    {header}
    <section className={styles.result} aria-live="polite">
      <p className={styles.bigXp}>+{result.xp}<span>XP</span></p>
      <p className={styles.resultLine}>{result.score} of {result.total} correct · {clock(result.seconds)}{result.me ? ` · #${result.me.rank} of ${result.participants} in ${league.name}` : ''}</p>
      {result.late && <p className={styles.error}>Time ran out before you finished. Answers checked in time still count.</p>}
      <p className={styles.zoneNote} data-zone={result.zone}>{result.zone === 'promote' ? `You are in the promotion zone. Stay there until Monday to move up to ${LEAGUES[tier + 1]?.name}.` : result.zone === 'demote' ? `You are in the demotion zone for now. Others may finish below you before Monday.` : 'You are holding your place in this league. The board can change until Monday.'}</p>
      {result.prize > 0 && <p className={styles.prizeLine}><TokenIcon size={18} />You are {ordinal(result.me.rank)} for now: hold it until Monday to win {result.prize} AI credits.</p>}
      {info.streak > 1 && <p className={styles.muted}>{info.streak}-week streak. Enter next week to keep it going.</p>}
    </section>
    <section className={styles.card}><h2>{league.name} league board</h2><Prizes tier={tier} /><Board rows={info.leaderboard} participants={info.participants} zones={info.zones} tier={tier} /></section>
    <section className={styles.card}><h2>Review</h2><ol className={styles.review}>{result.review.map((row, index) => <li key={row.id} data-state={row.right ? 'right' : row.yours ? 'wrong' : 'blank'}><strong>Question {index + 1} · {row.right ? 'Correct' : row.yours ? 'Not quite' : 'Unanswered'}</strong> <span>You: {row.yours || '—'} · Answer: {row.correct}</span><div><StudyMath text={row.explanation} /></div></li>)}</ol></section>
    <Link className={styles.secondary} href="/mock-exams">Back to practice</Link>
  </>);

  return shell(<>
    {header}
    {info.lastPrize && <p className={styles.banner} data-change="prize"><TokenIcon size={18} />You finished {ordinal(info.lastPrize.place)} in {LEAGUES[info.lastPrize.tier]?.name} last week: {info.lastPrize.credits} AI credits were added to your balance.</p>}
    {info.league.lastChange !== 0 && <p className={styles.banner} data-change={info.league.lastChange > 0 ? 'up' : 'down'}>{info.league.lastChange > 0 ? `You moved up to ${league.name} after last week’s contest.` : `You moved down to ${league.name} after last week’s contest. A strong week takes you back up.`}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    <Ladder tier={tier} />
    <section className={styles.card}>
      {info.state === 'done'
        ? <><h2>You have played this week</h2>{info.me && <p>{info.me.xp} XP · {info.me.score}/10 · <strong>#{info.me.rank}</strong> in {league.name}. A new set opens in {ends}.</p>}</>
        : <><h2>{info.state === 'started' ? 'Your attempt is still running' : 'This week’s ten questions are ready'}</h2>
          <ul className={styles.rules}><li>Ten SAT questions, half Math and half Reading and Writing, the same for everyone.</li><li>{info.minutes} minutes from the moment you start. One attempt per week.</li><li>Check each answer to see straight away if you were right. Checked answers are locked.</li><li>10 XP per correct answer, plus up to 5 XP for finishing quickly.</li><li>The final top {leaguePrizes(tier).length} in your league with {PROMOTION_MIN_SCORE}+ correct win AI credits.</li></ul>
          <button type="button" className={styles.primary} disabled={busy} onClick={start}>{busy ? 'Starting…' : info.state === 'started' ? 'Resume my attempt' : 'Start this week’s contest'}</button></>}
    </section>
    <section className={styles.card}><h2>{league.name} league board</h2><Prizes tier={tier} /><Board rows={info.leaderboard} participants={info.participants} zones={info.zones} tier={tier} /></section>
  </>);
}

function Intro() {
  return <header className={styles.intro}><h1>Weekly contest</h1><p>Ten SAT questions every week. Earn XP, keep a streak, climb from Bronze to Diamond and win AI credits for top places.</p><Ladder tier={0} /></header>;
}
