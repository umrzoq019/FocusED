// Leagues, XP and streaks for the weekly contest. Pure helpers; the API route
// owns all reads and writes. Ranking is still score first, then time.
import { CONTEST_MINUTES, CONTEST_SIZE, contestWeek } from './weekly-contest.mjs';

export const LEAGUES = Object.freeze([
    { id: 'bronze', name: 'Bronze' },
    { id: 'silver', name: 'Silver' },
    { id: 'gold', name: 'Gold' },
    { id: 'platinum', name: 'Platinum' },
    { id: 'diamond', name: 'Diamond' },
]);
export const TOP_TIER = LEAGUES.length - 1;
export const PROMOTION_MIN_SCORE = 5;
export const ZONE_SHARE = 0.2;

export const clampTier = value => Math.min(TOP_TIER, Math.max(0, Number.isInteger(value) ? value : 0));
export const leagueOf = tier => LEAGUES[clampTier(tier)];

/** 10 XP per correct answer plus up to 5 for speed. A blank entry earns nothing. */
export function contestXp(score, seconds) {
    const correct = Math.max(0, Math.min(CONTEST_SIZE, Number(score) || 0));
    if (!correct) return 0;
    const spare = Math.max(0, CONTEST_MINUTES * 60 - (Number(seconds) || 0));
    return correct * 10 + Math.min(5, Math.floor(spare / 180));
}

/** How many finishers move up and down in a league of n. Nobody is demoted from a league of fewer than five. */
export function leagueZones(count) {
    const n = Math.max(0, Math.floor(count) || 0);
    return { promote: n ? Math.max(1, Math.floor(n * ZONE_SHARE)) : 0, demote: n >= 5 ? Math.max(1, Math.floor(n * ZONE_SHARE)) : 0 };
}

/** Where a rank sits: 'promote', 'demote' or 'stay'. Promotion also needs at least half the questions right. */
export function zoneOf({ rank, count, score, tier }) {
    const { promote, demote } = leagueZones(count);
    if (rank <= promote && score >= PROMOTION_MIN_SCORE && clampTier(tier) < TOP_TIER) return 'promote';
    if (demote && rank > count - demote && clampTier(tier) > 0) return 'demote';
    return 'stay';
}
/**
 * AI credit prizes for a league's final standings. Bronze pays the top three
 * 30 / 20 / 10; every league above pays one more place and starts 10 higher
 * (Silver 40 / 30 / 20 / 10 ... Diamond 70 down to 10). A prize, like
 * promotion, needs at least half the questions right.
 */
export function leaguePrizes(tier) {
    const places = clampTier(tier) + 3;
    return Array.from({ length: places }, (_, index) => (places - index) * 10);
}
export function prizeFor({ tier, rank, score }) {
    if (!Number.isInteger(rank) || rank < 1 || !(Number(score) >= PROMOTION_MIN_SCORE)) return 0;
    return leaguePrizes(tier)[rank - 1] || 0;
}
export const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');

export const zoneChange = zone => zone === 'promote' ? 1 : zone === 'demote' ? -1 : 0;

export const previousWeek = week => contestWeek(week.startsAt - 1);

/** Consecutive weeks with a finished entry, counting this week if entered, otherwise from last week. */
export function weekStreak(finishedKeys, week = contestWeek()) {
    const keys = new Set(finishedKeys);
    let cursor = keys.has(week.key) ? week : previousWeek(week), streak = 0;
    while (keys.has(cursor.key) && streak < 520) { streak++; cursor = previousWeek(cursor); }
    return streak;
}

/** Rank finished entries of one league and attach XP and zone. */
export function rankLeague(entries, tier) {
    const rows = [...entries].sort((a, b) => b.score - a.score || a.seconds - b.seconds || String(a.submitted_at).localeCompare(String(b.submitted_at)));
    return rows.map((row, index) => ({ ...row, rank: index + 1, xp: contestXp(row.score, row.seconds), zone: zoneOf({ rank: index + 1, count: rows.length, score: row.score, tier }), prize: prizeFor({ tier, rank: index + 1, score: row.score }) }));
}

/** Time left in the week as "3d 4h" or "5h 20m". */
export function timeLeft(endsAt, now = Date.now()) {
    const minutes = Math.max(0, Math.floor((endsAt - now) / 60000));
    const days = Math.floor(minutes / 1440), hours = Math.floor((minutes % 1440) / 60);
    return days ? `${days}d ${hours}h` : `${hours}h ${minutes % 60}m`;
}
