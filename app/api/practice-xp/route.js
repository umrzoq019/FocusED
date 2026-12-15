import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import { contestWeek } from '../../lib/contest-league.mjs';
import { LeagueUnavailable, leagueForPractice, weeklyXp } from '../../lib/league-server';
import { PracticeXpError, gradePracticeAnswers } from '../../lib/practice-xp.mjs';

export const dynamic = 'force-dynamic';
const limiter = createLimiter(20, 60_000);
const noStore = { 'Cache-Control': 'no-store' };

// Records the first attempt at each question of a submitted practice test and
// returns the XP it earned: 1 per first-attempt correct answer without FocusED AI.
export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
    let body;
    try { body = await req.json(); } catch { throw new PracticeXpError('Provide a valid JSON request.'); }
    const graded = gradePracticeAnswers(body?.answers);
    const helped = new Set(Array.isArray(body?.aiHelped) ? body.aiHelped.filter(id => typeof id === 'string').slice(0, 200) : []);
    const week = contestWeek(), userId = auth.profile.id;
    // Join (or resolve) the league first, so answers recorded now count from the join time.
    const { league, member } = await leagueForPractice(auth.admin, auth.profile, week);
    let inserted = [];
    if (graded.length) {
      const { data, error } = await auth.admin.from('practice_answers').upsert(
        graded.map(row => ({ user_id: userId, question_id: row.question_id, source: 'mock', correct: row.correct, ai_helped: helped.has(row.question_id), week_key: week.key })),
        { onConflict: 'user_id,question_id', ignoreDuplicates: true }).select('question_id,correct,ai_helped');
      if (error) throw new LeagueUnavailable('practice');
      inserted = data || [];
    }
    const xp = inserted.filter(row => row.correct && !row.ai_helped).length;
    return NextResponse.json({
      success: true, xp, firstAttempts: inserted.length, repeats: graded.length - inserted.length,
      league: { optedIn: league.optedIn, weeklyXp: member ? await weeklyXp(auth.admin, userId, week, member.joined_at) : null },
    }, { headers: noStore });
  } catch (error) {
    if (error instanceof PracticeXpError) return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    if (error instanceof LeagueUnavailable) return NextResponse.json({ success: false, error: 'Practice XP could not be saved right now.' }, { status: 503 });
    return authErrorResponse(error);
  }
}
