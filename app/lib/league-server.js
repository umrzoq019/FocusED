// Server-only league reads and writes, shared by /api/contest and /api/practice-xp.
// Every call uses the service-role client from requireAuth.
import { clampTier, contestWeek, leagueStarted, previousWeek, publicLeagueName, rankLeague, weekStreak, zoneChange } from './contest-league.mjs';

export class LeagueUnavailable extends Error {}
const fail = error => { if (error) throw new LeagueUnavailable('league'); };

/** The learner's league row, after applying the result of their latest finished league week once. */
export async function resolveLeague(admin, userId, week = contestWeek()) {
    const { data: league, error } = await admin.from('contest_leagues').select('tier,resolved_week,last_change,opted_in').eq('user_id', userId).maybeSingle();
    fail(error);
    if (!league) {
        const { error: insertError } = await admin.from('contest_leagues').upsert({ user_id: userId, tier: 0, resolved_week: week.key, last_change: 0, opted_in: false }, { onConflict: 'user_id', ignoreDuplicates: true });
        fail(insertError);
        return { tier: 0, lastChange: 0, optedIn: false };
    }
    const optedIn = league.opted_in === true;
    if (league.resolved_week === week.key) return { tier: clampTier(league.tier), lastChange: league.last_change, optedIn };
    const { data: last, error: lastError } = await admin.from('league_members').select('week_key,tier,cohort').eq('user_id', userId)
        .gte('week_key', league.resolved_week).lt('week_key', week.key).order('week_key', { ascending: false }).limit(1).maybeSingle();
    fail(lastError);
    let change = 0, tier = clampTier(league.tier);
    if (last) {
        const ranked = rankLeague(await standings(admin, last.week_key, last.tier, last.cohort), last.tier);
        const mine = ranked.find(row => row.user_id === userId);
        if (mine && leagueStarted(ranked.length)) { change = zoneChange(mine.zone); tier = clampTier(last.tier + change); }
    }
    await admin.from('contest_leagues').update({ tier, resolved_week: week.key, last_change: change, updated_at: new Date().toISOString() }).eq('user_id', userId).eq('resolved_week', league.resolved_week);
    return { tier, lastChange: change, optedIn };
}

export async function standings(admin, weekKey, tier, cohort) {
    const { data, error } = await admin.rpc('league_standings', { week: weekKey, league_tier: tier, league_cohort: cohort });
    fail(error);
    return data || [];
}

/** This week's membership row, or null. */
export async function currentMember(admin, userId, week = contestWeek()) {
    const { data, error } = await admin.from('league_members').select('tier,cohort,joined_at').eq('week_key', week.key).eq('user_id', userId).maybeSingle();
    fail(error);
    return data || null;
}

/** Places the learner in a league for this week (idempotent). */
export async function joinWeek(admin, profile, tier, week = contestWeek()) {
    const { data, error } = await admin.rpc('join_league', { profile_id: profile.id, week: week.key, league_tier: tier, name: publicLeagueName(profile) });
    fail(error);
    return data;
}

/** Resolves last week, then enters this week if the learner has opted in. */
export async function leagueForPractice(admin, profile, week = contestWeek()) {
    const league = await resolveLeague(admin, profile.id, week);
    const member = league.optedIn ? await joinWeek(admin, profile, league.tier, week) : await currentMember(admin, profile.id, week);
    return { league, member };
}

export async function weeklyXp(admin, userId, week, joinedAt) {
    const { count, error } = await admin.from('practice_answers').select('question_id', { count: 'exact', head: true })
        .eq('user_id', userId).eq('week_key', week.key).eq('correct', true).eq('ai_helped', false).gte('answered_at', joinedAt);
    fail(error);
    return count || 0;
}

/** Consecutive weeks with at least 1 XP. */
export async function practiceStreak(admin, userId, week = contestWeek()) {
    const since = contestWeek(week.startsAt - 60 * 7 * 86400000).key;
    const { data, error } = await admin.from('practice_answers').select('week_key').eq('user_id', userId).eq('correct', true).eq('ai_helped', false)
        .gte('week_key', since).order('week_key', { ascending: false }).limit(1000);
    fail(error);
    return weekStreak([...new Set((data || []).map(row => row.week_key))], week);
}

export async function awardLastWeek(admin, week = contestWeek()) {
    const { error } = await admin.rpc('award_league_prizes', { from_week: previousWeek(week).key, before_week: week.key });
    return !error;
}
