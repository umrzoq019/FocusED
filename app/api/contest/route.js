import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import {
  CONTEST_MINUTES, CONTEST_SIZE, cleanContestAnswers, contestManifest, contestTiming, contestWeek, parseContestRows,
  publicContestName, publicContestQuestion, rankContest, scoreContest,
} from '../../lib/weekly-contest.mjs';

export const dynamic = 'force-dynamic';
const limiter = createLimiter(30, 60_000);
const COLUMNS = 'user_id,display_name,score,seconds,submitted_at';
const unavailable = () => NextResponse.json({ success: false, error: 'The weekly contest is not available yet. Please check back soon.' }, { status: 503 });
const tooMany = limit => NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
const entries = admin => admin.from('contest_entries');

async function loadQuestions(admin, week) {
  const manifest = contestManifest(week.key);
  const { data, error } = await admin.from('prep_questions').select('id,unit_id,question,answer').in('id', manifest.map(item => item.id));
  if (error) return null;
  return parseContestRows(manifest, data);
}

async function board(admin, weekKey, userId) {
  const { data, error } = await entries(admin).select(COLUMNS).eq('week_key', weekKey).not('submitted_at', 'is', null).limit(1000);
  if (error) return null;
  const ranked = rankContest(data || []);
  const mine = ranked.find(row => row.user_id === userId) || null;
  return {
    leaderboard: ranked.slice(0, 20).map(({ rank, display_name, score, seconds, user_id }) => ({ rank, name: display_name, score, seconds, you: user_id === userId })),
    participants: ranked.length,
    me: mine && { rank: mine.rank, score: mine.score, seconds: mine.seconds },
  };
}

const ownEntry = (admin, weekKey, userId) => entries(admin).select('started_at,submitted_at').eq('week_key', weekKey).eq('user_id', userId).maybeSingle();

export async function GET(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    const week = contestWeek();
    const results = await board(auth.admin, week.key, auth.profile.id);
    if (!results) return unavailable();
    const { data: entry } = await ownEntry(auth.admin, week.key, auth.profile.id);
    return NextResponse.json({ success: true, week: { key: week.key, endsAt: week.endsAt }, size: CONTEST_SIZE, minutes: CONTEST_MINUTES,
      state: entry?.submitted_at ? 'done' : entry ? 'started' : 'open', ...results }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) { return authErrorResponse(error); }
}

// action "start": begins the clock once per week and returns the questions.
// action "submit": scores the answers on the server and records the result once.
export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    let body;
    try { body = await req.json(); } catch { return NextResponse.json({ success: false, error: 'Provide a valid JSON request.' }, { status: 400 }); }
    const week = contestWeek();
    const questions = await loadQuestions(auth.admin, week);
    if (!questions) return unavailable();
    const { data: existing, error: readError } = await ownEntry(auth.admin, week.key, auth.profile.id);
    if (readError) return unavailable();
    if (existing?.submitted_at) return NextResponse.json({ success: false, error: 'You have already entered this week. Come back on Monday.' }, { status: 409 });

    if (body?.action === 'start') {
      let startedAt = existing && Date.parse(existing.started_at);
      if (!existing) {
        startedAt = Date.now();
        const { error } = await entries(auth.admin).insert({ week_key: week.key, user_id: auth.profile.id, display_name: publicContestName(auth.profile), started_at: new Date(startedAt).toISOString() });
        if (error) return unavailable();
      }
      return NextResponse.json({ success: true, startedAt, minutes: CONTEST_MINUTES, questions: questions.map(publicContestQuestion) }, { headers: { 'Cache-Control': 'no-store' } });
    }

    if (body?.action === 'submit') {
      if (!existing) return NextResponse.json({ success: false, error: 'Start the contest before submitting.' }, { status: 400 });
      const timing = contestTiming(Date.parse(existing.started_at));
      const answers = timing.late ? {} : cleanContestAnswers(questions, body.answers);
      const score = scoreContest(questions, answers);
      // The update only applies while the entry is still open, so a double submit cannot overwrite a score.
      const { data, error } = await entries(auth.admin).update({ submitted_at: new Date().toISOString(), score, total: CONTEST_SIZE, seconds: timing.seconds })
        .eq('week_key', week.key).eq('user_id', auth.profile.id).is('submitted_at', null).select('user_id');
      if (error) return unavailable();
      if (!data?.length) return NextResponse.json({ success: false, error: 'You have already entered this week. Come back on Monday.' }, { status: 409 });
      const results = await board(auth.admin, week.key, auth.profile.id);
      return NextResponse.json({ success: true, late: timing.late, score, total: CONTEST_SIZE, seconds: timing.seconds,
        review: questions.map(question => ({ id: question.id, correct: question.correct, explanation: question.explanation, yours: answers[question.id] || '' })), ...(results || {}) });
    }
    return NextResponse.json({ success: false, error: 'Unknown action.' }, { status: 400 });
  } catch (error) { return authErrorResponse(error); }
}
