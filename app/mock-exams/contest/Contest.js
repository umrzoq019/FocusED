'use client';
import { uiLocale } from '../../lib/ui-locale.mjs';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/api-client';
import { LEAGUES, TOP_TIER, leaguePrizes, ordinal, timeLeft } from '../../lib/contest-league.mjs';
import { AI_CREDIT_CHANGED } from '../../lib/ai-costs.mjs';
import TokenIcon from '../../components/TokenIcon';
import styles from './contest.module.css';

async function call(method, body) {
  const response = await authFetch('/api/contest', { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body), cache: 'no-store' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) throw new Error(data.error || 'Leagues could not be reached. Please try again.');
  return data;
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
    <p className={styles.prizeNote}>AI credits for the final top {prizes.length} with at least 1 XP, paid when the week ends on Monday. Prize credits do not reset with your monthly allowance.</p>
  </div>;
}

function Board({ board }) {
  const { rows, zones, tier, started } = board;
  const next = LEAGUES[tier + 1]?.name, previous = LEAGUES[tier - 1]?.name;
  return <ol className={styles.board}>{rows.flatMap((row, index) => [
    started && zones.promote > 0 && index === 0 && tier < TOP_TIER && <li key="promote" className={styles.zoneLabel} data-zone="promote">Promotion zone · {zones.promote === 1 ? 'first place moves' : `top ${zones.promote} move`} up to {next}</li>,
    started && zones.demote > 0 && index === rows.length - zones.demote && tier > 0 && <li key="demote" className={styles.zoneLabel} data-zone="demote">Demotion zone · {zones.demote === 1 ? 'last place moves' : `bottom ${zones.demote} move`} down to {previous}</li>,
    <li key={row.rank} className={styles.row} data-you={row.you || undefined} data-zone={started ? row.zone : undefined}>
      <span className={styles.rank}>{row.rank}</span>
      <span className={styles.who}><span className={styles.name}>{row.name}{row.you ? ' (you)' : ''}</span>{row.prize > 0 && <span className={styles.prizeChip} title={`${row.prize} AI credits if this place holds until Monday`}><TokenIcon size={14} />{row.prize}</span>}</span>
      <span className={styles.xp}>{row.xp} XP</span>
    </li>,
  ])}</ol>;
}

function HowXp() {
  return <section className={styles.card}>
    <h2>How to earn XP</h2>
    <ul className={styles.rules}>
      <li>1 XP for every practice-test question you answer correctly on your first attempt: SAT, IELTS Reading, A Level, BMB/DTM, drills and topic sets.</li>
      <li>Questions you have answered before do not earn XP again. Skipped questions count as attempted once you submit.</li>
      <li>Answers given with FocusED AI do not count. Practice tests do not offer FocusED AI until you submit.</li>
    </ul>
    <Link className={styles.primary} href="/mock-exams">Open practice tests</Link>
  </section>;
}

const shortDate = value => new Date(value).toLocaleDateString(uiLocale(), { day: 'numeric', month: 'short' });
function contestTiming(contest) {
  if (contest.state === 'upcoming') return `Starts ${shortDate(contest.startsAt)} · runs until ${shortDate(contest.endsAt)}`;
  if (contest.state === 'live') return `Live · ends in ${timeLeft(Date.parse(contest.endsAt))}`;
  return `Finished ${shortDate(contest.endsAt)}`;
}

function ClassContests({ contests, teachable, onCreate, onDelete, busy }) {
  const [form, setForm] = useState({ classId: teachable[0]?.id || '', title: '', start: 'now', date: '', days: '7' });
  const submit = event => {
    event.preventDefault();
    onCreate({ classId: form.classId, title: form.title, days: Number(form.days), startsAt: form.start === 'now' ? 'now' : new Date(form.date + 'T00:00').toISOString() })
      .then(ok => ok && setForm(previous => ({ ...previous, title: '' })));
  };
  if (!contests.length && !teachable.length) return null;
  return <section className={styles.card}>
    <h2>Class contests</h2>
    <p className={styles.muted}>Students in a class are ranked by the practice XP they earn between the start and the end. Everyone in the class takes part automatically.</p>
    {contests.length ? <ul className={styles.classList}>{contests.map(contest => <li key={contest.id} className={styles.classContest} data-state={contest.state}>
      <header><div><h3>{contest.title}</h3><p>{contest.className} · {contestTiming(contest)}</p></div>
        {contest.manages && <button type="button" className={styles.textButton} disabled={busy} onClick={() => onDelete(contest)}>Remove</button>}</header>
      {contest.rows.length ? <ol className={styles.board}>{contest.rows.map(row => <li key={row.rank} className={styles.row} data-you={row.you || undefined}>
        <span className={styles.rank}>{row.rank}</span><span className={styles.who}><span className={styles.name}>{row.name}{row.you ? ' (you)' : ''}</span></span><span className={styles.xp}>{row.xp} XP</span>
      </li>)}</ol> : <p className={styles.muted}>This class has no students yet.</p>}
    </li>)}</ul> : <p className={styles.muted}>No class contests right now.</p>}
    {teachable.length > 0 && <form className={styles.classForm} onSubmit={submit}>
      <h3>Start a class contest</h3>
      <label>Class<select value={form.classId} onChange={event => setForm({ ...form, classId: event.target.value })}>{teachable.map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
      <label>Name<input value={form.title} maxLength={80} required placeholder="For example: December SAT sprint" onChange={event => setForm({ ...form, title: event.target.value })} /></label>
      <label>Starts<select value={form.start} onChange={event => setForm({ ...form, start: event.target.value })}><option value="now">Now</option><option value="date">On a date</option></select></label>
      {form.start === 'date' && <label>Date<input type="date" required value={form.date} min={new Date().toISOString().slice(0, 10)} onChange={event => setForm({ ...form, date: event.target.value })} /></label>}
      <label>Length<select value={form.days} onChange={event => setForm({ ...form, days: event.target.value })}>{[1, 3, 7, 14, 30].map(days => <option key={days} value={days}>{days === 1 ? '1 day' : `${days} days`}</option>)}</select></label>
      <button type="submit" className={styles.primary} disabled={busy || !form.title.trim()}>{busy ? 'Saving…' : 'Start contest'}</button>
    </form>}
  </section>;
}

export default function Contest() {
  const { user, loading } = useAuth();
  const [info, setInfo] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const role = user?.role, allowed = ['student', 'teacher', 'admin'].includes(role);

  const load = useCallback(() => call('GET').then(data => {
    setInfo(data); setError('');
    // A paid prize changes the AI credit balance shown in the sidebar.
    if (data.lastPrize) window.dispatchEvent(new Event(AI_CREDIT_CHANGED));
  }).catch(issue => setError(issue.message)), []);
  useEffect(() => { if (allowed) load(); }, [allowed, load]);

  const act = async body => {
    setBusy(true); setError('');
    try { await call('POST', body); await load(); return true; }
    catch (issue) { setError(issue.message); return false; }
    finally { setBusy(false); }
  };
  const remove = contest => { if (window.confirm(`Remove “${contest.title}” for the whole class?`)) act({ action: 'delete-class', id: contest.id }); };

  const shell = children => <div className={styles.page}>{children}</div>;
  if (loading) return shell(<p role="status" className={styles.muted}>Loading…</p>);
  if (!user) return shell(<><Intro /><div className={styles.card}><p>Sign in with a student account to join a weekly league, or with a teacher account to run a contest for your class.</p><Link className={styles.primary} href="/login?next=%2Fmock-exams%2Fcontest">Sign in</Link></div></>);
  if (!allowed) return shell(<><Intro /><div className={styles.card}><p>Weekly leagues are for student accounts, and class contests for teachers and their students.</p><Link className={styles.secondary} href="/dashboard">Back to dashboard</Link></div></>);
  if (!info) return shell(error ? <p role="alert" className={styles.error}>{error}</p> : <p role="status" className={styles.muted}>Loading your league…</p>);

  const classes = <ClassContests contests={info.classContests || []} teachable={info.teachable || []} busy={busy} onCreate={body => act({ action: 'create-class', ...body })} onDelete={remove} />;
  if (!info.student) return shell(<>
    <header className={styles.intro}><h1>Class contests</h1><p>Run a contest for a class you teach. Students are ranked by the practice XP they earn during the contest: 1 XP for each practice-test question answered correctly on the first attempt, without FocusED AI.</p></header>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {classes}
    {!(info.teachable || []).length && <p className={styles.muted}>Create a classroom first, then come back to start a contest for it.</p>}
  </>);

  const tier = info.board?.tier ?? info.tier, league = LEAGUES[tier], board = info.board, ends = timeLeft(info.week.endsAt);
  const header = <header className={styles.league} data-tier={league.id}>
    <Shield tier={tier} size={72} />
    <div className={styles.leagueText}>
      <p className={styles.kicker}>Weekly league · ends in {ends}</p>
      <h1>{league.name} league</h1>
      <p>{!board ? 'Join to be placed in a league of up to 30 students at your level.' : !board.started ? `Your league starts when ${info.minSize} students have joined.` : tier < TOP_TIER ? `${board.zones.promote === 1 ? 'Finish first' : `Finish in the top ${board.zones.promote}`} to move up to ${LEAGUES[tier + 1].name}.` : 'The top league. Hold your place on the board.'}</p>
    </div>
    <dl className={styles.stats}>
      <div><dt>Streak</dt><dd>{info.streak} {info.streak === 1 ? 'week' : 'weeks'}</dd></div>
      <div><dt>This week</dt><dd>{board?.me ? `${board.me.xp} XP` : '—'}</dd></div>
    </dl>
  </header>;

  return shell(<>
    {header}
    {info.lastPrize && <p className={styles.banner} data-change="prize"><TokenIcon size={18} />You finished {ordinal(info.lastPrize.place)} in {LEAGUES[info.lastPrize.tier]?.name} last week: {info.lastPrize.credits} AI credits were added to your balance.</p>}
    {info.lastChange !== 0 && <p className={styles.banner} data-change={info.lastChange > 0 ? 'up' : 'down'}>{info.lastChange > 0 ? `You moved up to ${league.name} after last week.` : `You moved down to ${league.name} after last week. A strong week takes you back up.`}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {!board && <section className={styles.card}>
      <h2>Join this week’s league</h2>
      <ul className={styles.rules}>
        <li>Earn XP by answering practice-test questions correctly on your first attempt.</li>
        <li>You are placed with up to 30 students in your league. It starts once {info.minSize} have joined; until then your XP still counts.</li>
        <li>The top places win AI credits, the top 20% move up a league and the bottom 20% move down.</li>
        <li>Once you join, you are entered every week until you stop.</li>
      </ul>
      <button type="button" className={styles.primary} disabled={busy} onClick={() => act({ action: 'join' })}>{busy ? 'Joining…' : 'Join the league'}</button>
    </section>}
    {board && !board.started && <section className={styles.card}>
      <h2>Waiting for {board.needed} more {board.needed === 1 ? 'student' : 'students'}</h2>
      <p className={styles.muted}>{board.size} of {info.minSize} have joined your {league.name} league this week. It starts as soon as {info.minSize} are in; prizes and promotion count only in a started league. Your XP is already counting.</p>
      <Board board={board} />
    </section>}
    {board?.started && <section className={styles.card}><h2>{league.name} league</h2><Prizes tier={tier} /><Board board={board} />
      <p className={styles.muted}>{board.size} students in this league. Ranked by XP; on a tie, whoever reached it first is higher.</p></section>}
    <HowXp />
    <Ladder tier={tier} />
    {classes}
    {info.optedIn && <p className={styles.optOut}>You are entered every week. <button type="button" className={styles.textButton} disabled={busy} onClick={() => { if (window.confirm('Stop entering weekly leagues? This week’s XP still counts.')) act({ action: 'leave' }); }}>Stop entering</button></p>}
  </>);
}

function Intro() {
  return <header className={styles.intro}><h1>Weekly league</h1><p>Earn XP for every practice question you get right on the first try, climb from Bronze to Diamond with other students and win AI credits for top places. Teachers can run contests for their classes.</p><Ladder tier={0} /></header>;
}
