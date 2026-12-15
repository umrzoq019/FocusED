import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import {
  CONTEST_MINUTES, CONTEST_SIZE, cleanContestAnswers, contestManifest, contestTiming, contestWeek, parseContestRows,
  publicContestName, publicContestQuestion,
} from '../../lib/weekly-contest.mjs';
import { LEAGUES, clampTier, contestXp, leaguePrizes, leagueZones, previousWeek, prizeFor, rankLeague, weekStreak, zoneChange, zoneOf } from '../../lib/contest-league.mjs';
import { satAnswerCorrect } from '../../lib/sat-module.mjs';

export const dynamic = 'force-dynamic';
const limiter = createLimiter(60, 60_000);
const COLUMNS = 'user_id,display_name,score,seconds,submitted_at,tier';
const noStore = { 'Cache-Control': 'no-store' };
const unavailable = () => NextResponse.json({ success: false, error: 'The weekly contest is not available yet. Please check back soon.' }, { status: 503 });
const tooMany = limit => NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
const conflict = message => NextResponse.json({ success: false, error: message }, { status: 409 });
const entries = admin => admin.from('contest_entries');

async function loadQuestions(admin, week) {
  const manifest = contestManifest(week.key);
  const { data, error } = await admin.from('prep_questions').select('id,unit_id,question,answer').in('id', manifest.map(item => item.id));
  if (error) return null;
  return parseContestRows(manifest, data);
}

// Applies the result of the learner's latest unresolved finished week, once.
async function resolveLeague(admin, userId, week) {
  const { data: league, error } = await admin.from('contest_leagues').select('tier,resolved_week,last_change').eq('user_id', userId).maybeSingle();
  if (error) throw Error('league');
  if (!league) {
    const { error: insertError } = await admin.from('contest_leagues').upsert({ user_id: userId, tier: 0, resolved_week: week.key, last_change: 0 }, { onConflict: 'user_id', ignoreDuplicates: true });
    if (insertError) throw Error('league');
    return { tier: 0, lastChange: 0 };
  }
  if (league.resolved_week === week.key) return { tier: clampTier(league.tier), lastChange: league.last_change };
  const { data: last } = await entries(admin).select('week_key,tier,score').eq('user_id', userId).not('submitted_at', 'is', null)
    .gte('week_key', league.resolved_week).lt('week_key', week.key).order('week_key', { ascending: false }).limit(1).maybeSingle();
  let change = 0, tier = clampTier(league.tier);
  if (last) {
    const { data: rivals } = await entries(admin).select(COLUMNS).eq('week_key', last.week_key).eq('tier', last.tier).not('submitted_at', 'is', null).limit(2000);
    const ranked = rankLeague(rivals || [], last.tier), mine = ranked.find(row => row.user_id === userId);
    if (mine) { change = zoneChange(mine.zone); tier = clampTier(last.tier + change); }
  }
  await admin.from('contest_leagues').update({ tier, resolved_week: week.key, last_change: change, updated_at: new Date().toISOString() }).eq('user_id', userId).eq('resolved_week', league.resolved_week);
  return { tier, lastChange: change };
}

// Pays last week's league prizes to every winner (idempotent in the database),
// then returns this learner's prize from last week, if any.
async function lastWeekPrize(admin, userId, week) {
  const last = previousWeek(week).key;
  const { error } = await admin.rpc('award_contest_prizes', { from_week: last, before_week: week.key });
  if (error) return null;
  const { data } = await admin.from('contest_rewards').select('week_key,tier,place,credits').eq('user_id', userId).eq('week_key', last).maybeSingle();
  return data ? { week: data.week_key, tier: data.tier, place: data.place, credits: data.credits } : null;
}

async function leagueBoard(admin, week, tier, userId) {
  const { data, error } = await entries(admin).select(COLUMNS).eq('week_key', week.key).eq('tier', tier).not('submitted_at', 'is', null).limit(2000);
  if (error) return null;
  const ranked = rankLeague(data || [], tier);
  const mine = ranked.find(row => row.user_id === userId) || null;
  return {
    leaderboard: ranked.slice(0, 30).map(({ rank, display_name, score, seconds, xp, zone, prize, user_id }) => ({ rank, name: display_name, score, seconds, xp, zone, prize, you: user_id === userId })),
    participants: ranked.length,
    zones: leagueZones(ranked.length),
    prizes: leaguePrizes(tier),
    me: mine && { rank: mine.rank, score: mine.score, seconds: mine.seconds, xp: mine.xp, zone: mine.zone, prize: mine.prize },
  };
}

async function streakOf(admin, userId, week) {
  const { data } = await entries(admin).select('week_key').eq('user_id', userId).not('submitted_at', 'is', null).order('week_key', { ascending: false }).limit(60);
  return weekStreak((data || []).map(row => row.week_key), week);
}

const ownEntry = (admin, weekKey, userId) => entries(admin).select('started_at,submitted_at,tier').eq('week_key', weekKey).eq('user_id', userId).maybeSingle();
const lockedAnswers = (admin, weekKey, userId) => admin.from('contest_answers').select('question_id,answer,correct,answered_at').eq('week_key', weekKey).eq('user_id', userId);
const feedback = (question, row) => ({ id: question.id, answer: row.answer, correct: row.correct, correctAnswer: question.correct, explanation: question.explanation });

export async function GET(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    const week = contestWeek(), userId = auth.profile.id;
    const league = await resolveLeague(auth.admin, userId, week);
    const { data: entry } = await ownEntry(auth.admin, week.key, userId);
    const tier = entry ? clampTier(entry.tier) : league.tier;
    const [board, streak, lastPrize] = await Promise.all([leagueBoard(auth.admin, week, tier, userId), streakOf(auth.admin, userId, week), lastWeekPrize(auth.admin, userId, week)]);
    if (!board) return unavailable();
    return NextResponse.json({ success: true, week: { key: week.key, endsAt: week.endsAt }, size: CONTEST_SIZE, minutes: CONTEST_MINUTES,
      state: entry?.submitted_at ? 'done' : entry ? 'started' : 'open', league: { tier, lastChange: league.lastChange, leagues: LEAGUES }, streak, lastPrize, ...board }, { headers: noStore });
  } catch (error) { return error?.message === 'league' ? unavailable() : authErrorResponse(error); }
}

// action "start": begins the clock once per week and returns the questions and any locked answers.
// action "check": locks one answer and returns whether it was right. It cannot be changed afterwards.
// action "submit": scores the locked answers on the server and records the result once.
export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    let body;
    try { body = await req.json(); } catch { return NextResponse.json({ success: false, error: 'Provide a valid JSON request.' }, { status: 400 }); }
    const week = contestWeek(), userId = auth.profile.id;
    const questions = await loadQuestions(auth.admin, week);
    if (!questions) return unavailable();
    const { data: existing, error: readError } = await ownEntry(auth.admin, week.key, userId);
    if (readError) return unavailable();
    if (existing?.submitted_at) return conflict('You have already entered this week. Come back on Monday.');

    if (body?.action === 'start') {
      let startedAt = existing && Date.parse(existing.started_at);
      if (!existing) {
        const league = await resolveLeague(auth.admin, userId, week);
        startedAt = Date.now();
        const { error } = await entries(auth.admin).insert({ week_key: week.key, user_id: userId, display_name: publicContestName(auth.profile), started_at: new Date(startedAt).toISOString(), tier: league.tier });
        if (error) return unavailable();
      }
      const { data: locked } = existing ? await lockedAnswers(auth.admin, week.key, userId) : { data: [] };
      const byId = new Map((locked || []).map(row => [row.question_id, row]));
      return NextResponse.json({ success: true, startedAt, minutes: CONTEST_MINUTES, questions: questions.map(publicContestQuestion),
        checked: questions.filter(question => byId.has(question.id)).map(question => feedback(question, byId.get(question.id))) }, { headers: noStore });
    }

    if (body?.action === 'check') {
      if (!existing) return NextResponse.json({ success: false, error: 'Start the contest before answering.' }, { status: 400 });
      if (contestTiming(Date.parse(existing.started_at)).late) return conflict('Time is up for this attempt. Submit to see your result.');
      const question = questions.find(item => item.id === body.questionId);
      const answer = question && cleanContestAnswers([question], { [question.id]: String(body.answer ?? '').trim() })[question.id];
      if (!question || !answer) return NextResponse.json({ success: false, error: 'Choose or enter an answer first.' }, { status: 400 });
      const { error } = await auth.admin.from('contest_answers').upsert({ week_key: week.key, user_id: userId, question_id: question.id, answer, correct: satAnswerCorrect(question, answer) },
        { onConflict: 'week_key,user_id,question_id', ignoreDuplicates: true });
      if (error) return unavailable();
      // Read back what is stored, so a second check returns the first, locked answer.
      const { data: stored } = await auth.admin.from('contest_answers').select('answer,correct').eq('week_key', week.key).eq('user_id', userId).eq('question_id', question.id).maybeSingle();
      if (!stored) return unavailable();
      return NextResponse.json({ success: true, ...feedback(question, stored) }, { headers: noStore });
    }

    if (body?.action === 'submit') {
      if (!existing) return NextResponse.json({ success: false, error: 'Start the contest before submitting.' }, { status: 400 });
      const startedAt = Date.parse(existing.started_at), timing = contestTiming(startedAt);
      const { data: locked, error: lockError } = await lockedAnswers(auth.admin, week.key, userId);
      if (lockError) return unavailable();
      const deadline = startedAt + (CONTEST_MINUTES * 60 + 60) * 1000;
      const counted = new Map((locked || []).filter(row => Date.parse(row.answered_at) <= deadline).map(row => [row.question_id, row]));
      const score = questions.reduce((total, question) => total + Number(Boolean(counted.get(question.id)?.correct)), 0);
      // The update only applies while the entry is still open, so a double submit cannot overwrite a score.
      const { data, error } = await entries(auth.admin).update({ submitted_at: new Date().toISOString(), score, total: CONTEST_SIZE, seconds: timing.seconds })
        .eq('week_key', week.key).eq('user_id', userId).is('submitted_at', null).select('user_id');
      if (error) return unavailable();
      if (!data?.length) return conflict('You have already entered this week. Come back on Monday.');
      const tier = clampTier(existing.tier);
      const [board, streak] = await Promise.all([leagueBoard(auth.admin, week, tier, userId), streakOf(auth.admin, userId, week)]);
      return NextResponse.json({ success: true, late: timing.late, score, total: CONTEST_SIZE, seconds: timing.seconds, xp: contestXp(score, timing.seconds), streak,
        zone: board?.me ? zoneOf({ rank: board.me.rank, count: board.participants, score, tier }) : 'stay',
        prize: board?.me ? prizeFor({ tier, rank: board.me.rank, score }) : 0,
        review: questions.map(question => ({ id: question.id, correct: question.correct, explanation: question.explanation, yours: counted.get(question.id)?.answer || '', right: Boolean(counted.get(question.id)?.correct) })), ...(board || {}) });
    }
    return NextResponse.json({ success: false, error: 'Unknown action.' }, { status: 400 });
  } catch (error) { return error?.message === 'league' ? unavailable() : authErrorResponse(error); }
}
