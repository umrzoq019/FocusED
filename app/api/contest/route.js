import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
import { createLimiter } from '../../lib/rate-limit';
import {
  LEAGUES, LEAGUE_SIZE, MIN_LEAGUE_SIZE, classContestState, classContestWindow, contestWeek, leaguePrizes, leagueStarted, leagueZones,
  previousWeek, rankClass, rankLeague,
} from '../../lib/contest-league.mjs';
import { LeagueUnavailable, awardLastWeek, joinWeek, leagueForPractice, practiceStreak, resolveLeague, standings } from '../../lib/league-server';

export const dynamic = 'force-dynamic';
const limiter = createLimiter(60, 60_000);
const noStore = { 'Cache-Control': 'no-store' };
const unavailable = () => NextResponse.json({ success: false, error: 'Leagues are not available right now. Please try again soon.' }, { status: 503, headers: noStore });
const bad = (message, status = 400) => NextResponse.json({ success: false, error: message }, { status, headers: noStore });
const tooMany = limit => NextResponse.json({ success: false, error: `Try again in ${limit.retryAfter} seconds.` }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });

async function leagueBoard(admin, week, member, userId) {
  const ranked = rankLeague(await standings(admin, week.key, member.tier, member.cohort), member.tier);
  const mine = ranked.find(row => row.user_id === userId) || null;
  return {
    tier: member.tier, size: ranked.length, started: leagueStarted(ranked.length), needed: Math.max(0, MIN_LEAGUE_SIZE - ranked.length),
    zones: leagueZones(ranked.length), prizes: leaguePrizes(member.tier),
    rows: ranked.slice(0, LEAGUE_SIZE).map(row => ({ rank: row.rank, name: row.display_name, xp: row.xp, zone: row.zone, prize: row.prize, you: row.user_id === userId })),
    me: mine && { rank: mine.rank, xp: mine.xp, zone: mine.zone, prize: mine.prize },
  };
}

// Classes the user studies in or teaches, and whether they manage each one.
async function myClasses(admin, profile) {
  const [studying, teachingExtra, owned] = await Promise.all([
    admin.from('class_students').select('class_id').eq('user_id', profile.id).limit(100),
    admin.from('class_teachers').select('class_id').eq('user_id', profile.id).limit(100),
    admin.from('classes').select('id').eq('teacher_id', profile.id).limit(100),
  ]);
  if (studying.error || teachingExtra.error || owned.error) throw new LeagueUnavailable('classes');
  const managed = new Set([...(teachingExtra.data || []).map(row => row.class_id), ...(owned.data || []).map(row => row.id)]);
  const ids = [...new Set([...(studying.data || []).map(row => row.class_id), ...managed])];
  if (!ids.length) return [];
  const { data, error } = await admin.from('classes').select('id,name,subject').in('id', ids);
  if (error) throw new LeagueUnavailable('classes');
  return (data || []).map(row => ({ id: row.id, name: row.name, subject: row.subject || '', manages: profile.role === 'admin' || managed.has(row.id) }));
}

async function classContests(admin, classes, userId) {
  if (!classes.length) return [];
  const since = new Date(Date.now() - 14 * 86400000).toISOString();
  const { data, error } = await admin.from('class_contests').select('id,class_id,title,starts_at,ends_at').in('class_id', classes.map(row => row.id))
    .gte('ends_at', since).order('ends_at', { ascending: true }).limit(8);
  if (error) throw new LeagueUnavailable('class contests');
  const byClass = new Map(classes.map(row => [row.id, row]));
  return Promise.all((data || []).map(async contest => {
    const { data: rows, error: rowsError } = await admin.rpc('class_contest_standings', { contest: contest.id });
    if (rowsError) throw new LeagueUnavailable('class standings');
    const ranked = rankClass(rows || []);
    const owner = byClass.get(contest.class_id);
    return { id: contest.id, title: contest.title, className: owner?.name || 'Class', manages: Boolean(owner?.manages), startsAt: contest.starts_at, endsAt: contest.ends_at,
      state: classContestState(contest), rows: ranked.slice(0, 50).map(row => ({ rank: row.rank, name: row.display_name, xp: row.xp, you: row.user_id === userId })) };
  }));
}

export async function GET(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student', 'teacher', 'admin'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    const week = contestWeek(), userId = auth.profile.id, student = auth.profile.role === 'student';
    const classes = await myClasses(auth.admin, auth.profile);
    const contestsPromise = classContests(auth.admin, classes, userId);
    const base = { success: true, week: { key: week.key, endsAt: week.endsAt }, leagues: LEAGUES, minSize: MIN_LEAGUE_SIZE, leagueSize: LEAGUE_SIZE,
      teachable: classes.filter(row => row.manages).map(({ id, name }) => ({ id, name })) };
    if (!student) return NextResponse.json({ ...base, student: false, classContests: await contestsPromise }, { headers: noStore });
    await awardLastWeek(auth.admin, week);
    const { league, member } = await leagueForPractice(auth.admin, auth.profile, week);
    const [board, streak, prize, contests] = await Promise.all([
      member ? leagueBoard(auth.admin, week, member, userId) : null,
      practiceStreak(auth.admin, userId, week),
      auth.admin.from('contest_rewards').select('tier,place,credits').eq('user_id', userId).eq('week_key', previousWeek(week).key).maybeSingle(),
      contestsPromise,
    ]);
    return NextResponse.json({ ...base, student: true, optedIn: league.optedIn, tier: league.tier, lastChange: league.lastChange, streak,
      lastPrize: prize.data ? { tier: prize.data.tier, place: prize.data.place, credits: prize.data.credits } : null, board, classContests: contests }, { headers: noStore });
  } catch (error) { return error instanceof LeagueUnavailable ? unavailable() : authErrorResponse(error); }
}

// join / leave: weekly league opt-in (students).
// create-class / delete-class: class contests (teachers of that class, or admins).
export async function POST(req) {
  try {
    const auth = await requireAuth(req, { roles: ['student', 'teacher', 'admin'] });
    const limit = limiter(req, auth.profile.id);
    if (!limit.ok) return tooMany(limit);
    let body;
    try { body = await req.json(); } catch { return bad('Provide a valid JSON request.'); }
    const userId = auth.profile.id, week = contestWeek();

    if (body?.action === 'join' || body?.action === 'leave') {
      if (auth.profile.role !== 'student') return bad('Weekly leagues are for student accounts.', 403);
      const league = await resolveLeague(auth.admin, userId, week);
      const { error } = await auth.admin.from('contest_leagues').update({ opted_in: body.action === 'join', updated_at: new Date().toISOString() }).eq('user_id', userId);
      if (error) return unavailable();
      if (body.action === 'join') await joinWeek(auth.admin, auth.profile, league.tier, week);
      return NextResponse.json({ success: true }, { headers: noStore });
    }

    if (body?.action === 'create-class') {
      const classes = await myClasses(auth.admin, auth.profile);
      const target = classes.find(row => row.id === body.classId && row.manages);
      if (!target) return bad('Choose a class you teach.', 403);
      const title = String(body.title || '').trim().replace(/\s+/g, ' ');
      if (title.length < 1 || title.length > 80) return bad('Give the contest a name of up to 80 characters.');
      const window = classContestWindow(body.startsAt === 'now' ? new Date().toISOString() : body.startsAt, Number(body.days));
      if (!window) return bad('Choose a start and a length of 1 to 31 days.');
      if (Date.parse(window.startsAt) < Date.now() - 86400000) return bad('A class contest cannot start in the past.');
      const { error } = await auth.admin.from('class_contests').insert({ class_id: target.id, title, starts_at: window.startsAt, ends_at: window.endsAt, created_by: userId });
      if (error) return unavailable();
      return NextResponse.json({ success: true }, { headers: noStore });
    }

    if (body?.action === 'delete-class') {
      if (typeof body.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(body.id)) return bad('Choose a class contest.');
      const { data: contest } = await auth.admin.from('class_contests').select('id,class_id').eq('id', body.id).maybeSingle();
      const classes = await myClasses(auth.admin, auth.profile);
      if (!contest || !classes.some(row => row.id === contest.class_id && row.manages)) return bad('Only a teacher of this class can remove its contest.', 403);
      const { error } = await auth.admin.from('class_contests').delete().eq('id', body.id);
      if (error) return unavailable();
      return NextResponse.json({ success: true }, { headers: noStore });
    }

    return bad('Unknown action.');
  } catch (error) { return error instanceof LeagueUnavailable ? unavailable() : authErrorResponse(error); }
}
