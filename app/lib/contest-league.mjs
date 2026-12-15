// Weekly leagues built on practice XP. Pure helpers; the API routes own all
// reads and writes. 1 XP = a practice question answered correctly on the first
// attempt without FocusED AI. Learners opt in and are placed in a league of up
// to LEAGUE_SIZE at their tier; a league starts once MIN_LEAGUE_SIZE have joined.
// Ranking, prizes and the size rules must match the SQL in
// supabase/migrations/20261216000000_practice_xp_leagues.sql.

const TASHKENT_OFFSET = 5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const LEAGUES = Object.freeze([
    { id: 'bronze', name: 'Bronze' },
    { id: 'silver', name: 'Silver' },
    { id: 'gold', name: 'Gold' },
    { id: 'platinum', name: 'Platinum' },
    { id: 'diamond', name: 'Diamond' },
]);
export const TOP_TIER = LEAGUES.length - 1;
export const LEAGUE_SIZE = 30;
export const MIN_LEAGUE_SIZE = 5;
export const ZONE_SHARE = 0.2;

export const clampTier = value => Math.min(TOP_TIER, Math.max(0, Number.isInteger(value) ? value : 0));
export const leagueOf = tier => LEAGUES[clampTier(tier)];

/** Weeks run Monday 00:00 to Monday 00:00 in Tashkent time (UTC+5, no daylight saving), keyed by ISO week. */
export function contestWeek(now = Date.now()) {
    const local = new Date(now + TASHKENT_OFFSET);
    const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
    const monday = midnight - ((local.getUTCDay() + 6) % 7) * DAY;
    const thursday = new Date(monday + 3 * DAY);
    const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
    const week = Math.floor((thursday.getTime() - yearStart) / DAY / 7) + 1;
    return { key: `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`, startsAt: monday - TASHKENT_OFFSET, endsAt: monday + 7 * DAY - TASHKENT_OFFSET };
}
export const previousWeek = week => contestWeek(week.startsAt - 1);

/** First name and surname initial, or the username. Never the email. */
export function publicLeagueName(profile) {
    const first = String(profile?.first_name || '').trim().split(/\s+/)[0];
    const initial = String(profile?.surname || '').trim().charAt(0);
    const name = first ? first + (initial ? ' ' + initial.toUpperCase() + '.' : '') : String(profile?.username || '').trim();
    return (name || 'Student').slice(0, 40);
}

/** A league counts (zones, prizes, promotion) only once it has MIN_LEAGUE_SIZE members. */
export const leagueStarted = size => size >= MIN_LEAGUE_SIZE;

/** How many members move up and down in a started league of n. */
export function leagueZones(count) {
    const n = Math.max(0, Math.floor(count) || 0);
    if (!leagueStarted(n)) return { promote: 0, demote: 0 };
    const share = Math.max(1, Math.floor(n * ZONE_SHARE));
    return { promote: share, demote: share };
}

/** 'promote', 'demote' or 'stay'. Moving up also needs at least 1 XP. */
export function zoneOf({ rank, count, xp, tier }) {
    const { promote, demote } = leagueZones(count);
    if (rank <= promote && xp > 0 && clampTier(tier) < TOP_TIER) return 'promote';
    if (demote && rank > count - demote && clampTier(tier) > 0) return 'demote';
    return 'stay';
}
export const zoneChange = zone => zone === 'promote' ? 1 : zone === 'demote' ? -1 : 0;

/**
 * AI credit prizes for a league's final standings. Bronze pays the top three
 * 30 / 20 / 10; every league above pays one more place and starts 10 higher
 * (Silver 40 / 30 / 20 / 10 ... Diamond 70 down to 10).
 */
export function leaguePrizes(tier) {
    const places = clampTier(tier) + 3;
    return Array.from({ length: places }, (_, index) => (places - index) * 10);
}
/** Only started leagues pay, and only members who earned XP. */
export function prizeFor({ tier, rank, xp, count }) {
    if (!leagueStarted(count) || !Number.isInteger(rank) || rank < 1 || !(Number(xp) > 0)) return 0;
    return leaguePrizes(tier)[rank - 1] || 0;
}
export const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

const time = value => { const parsed = Date.parse(value || ''); return Number.isFinite(parsed) ? parsed : Infinity; };
/** Rank one league's members: XP, then who reached it first, then who joined first. */
export function rankLeague(rows, tier) {
    const sorted = [...rows].sort((a, b) => (b.xp || 0) - (a.xp || 0) || time(a.last_at) - time(b.last_at) || time(a.joined_at) - time(b.joined_at));
    const count = sorted.length;
    return sorted.map((row, index) => {
        const rank = index + 1, xp = row.xp || 0;
        return { ...row, xp, rank, zone: zoneOf({ rank, count, xp, tier }), prize: prizeFor({ tier, rank, xp, count }) };
    });
}

/** Rank a class contest: XP, then who reached it first. */
export function rankClass(rows) {
    return [...rows].sort((a, b) => (b.xp || 0) - (a.xp || 0) || time(a.last_at) - time(b.last_at) || String(a.display_name).localeCompare(String(b.display_name)))
        .map((row, index) => ({ ...row, xp: row.xp || 0, rank: index + 1 }));
}

/** Consecutive weeks with practice XP, counting this week if earned, otherwise from last week. */
export function weekStreak(weekKeys, week = contestWeek()) {
    const keys = new Set(weekKeys);
    let cursor = keys.has(week.key) ? week : previousWeek(week), streak = 0;
    while (keys.has(cursor.key) && streak < 520) { streak++; cursor = previousWeek(cursor); }
    return streak;
}

/** Time left as "3d 4h" or "5h 20m". */
export function timeLeft(endsAt, now = Date.now()) {
    const minutes = Math.max(0, Math.floor((endsAt - now) / 60000));
    const days = Math.floor(minutes / 1440), hours = Math.floor((minutes % 1440) / 60);
    return days ? `${days}d ${hours}h` : `${hours}h ${minutes % 60}m`;
}

/** Class contest window from a start and a length in days (1–31). */
export function classContestWindow(startsAt, days) {
    const start = Date.parse(startsAt), length = Number(days);
    if (!Number.isFinite(start) || !Number.isInteger(length) || length < 1 || length > 31) return null;
    return { startsAt: new Date(start).toISOString(), endsAt: new Date(start + length * DAY).toISOString() };
}
export const classContestState = (contest, now = Date.now()) => now < Date.parse(contest.starts_at) ? 'upcoming' : now < Date.parse(contest.ends_at) ? 'live' : 'finished';
