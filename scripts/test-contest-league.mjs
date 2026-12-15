import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    LEAGUES, LEAGUE_SIZE, MIN_LEAGUE_SIZE, classContestState, classContestWindow, clampTier, contestWeek, leaguePrizes, leagueStarted, leagueZones,
    ordinal, previousWeek, prizeFor, publicLeagueName, rankClass, rankLeague, timeLeft, weekStreak, zoneChange, zoneOf,
} from '../app/lib/contest-league.mjs';

let passed = 0;
const test = (name, run) => { run(); passed++; console.log('PASS ' + name); };

test('weeks run Monday to Monday in Tashkent and use ISO week keys', () => {
    const monday = Date.parse('2026-12-13T19:00:00Z'); // Monday 00:00 Tashkent
    assert.equal(contestWeek(monday - 1).key, '2026-W50');
    assert.equal(contestWeek(monday).key, '2026-W51');
    assert.equal(contestWeek(monday).startsAt, monday);
    assert.equal(contestWeek(monday).endsAt, monday + 7 * 86400000);
    assert.equal(contestWeek(Date.parse('2027-01-01T08:00:00Z')).key, '2026-W53');
    assert.equal(contestWeek(Date.parse('2027-01-04T08:00:00Z')).key, '2027-W01');
    assert.equal(previousWeek(contestWeek(Date.parse('2027-01-04T08:00:00Z'))).key, '2026-W53');
});

test('public names never expose more than a first name and initial', () => {
    assert.equal(publicLeagueName({ first_name: 'Madina Rose', surname: 'saparova' }), 'Madina S.');
    assert.equal(publicLeagueName({ username: 'umr' }), 'umr');
    assert.equal(publicLeagueName({ email: 'someone@example.com' }), 'Student');
});

test('a league starts at five members; zones and prizes only apply once started', () => {
    assert.equal(MIN_LEAGUE_SIZE, 5); assert.equal(LEAGUE_SIZE, 30);
    assert.equal(leagueStarted(4), false); assert.equal(leagueStarted(5), true);
    assert.deepEqual(leagueZones(4), { promote: 0, demote: 0 });
    assert.deepEqual(leagueZones(5), { promote: 1, demote: 1 });
    assert.deepEqual(leagueZones(30), { promote: 6, demote: 6 });
    assert.equal(prizeFor({ tier: 0, rank: 1, xp: 40, count: 4 }), 0);
    assert.equal(prizeFor({ tier: 0, rank: 1, xp: 40, count: 5 }), 30);
    assert.equal(prizeFor({ tier: 0, rank: 1, xp: 0, count: 9 }), 0);
});

test('prizes: Bronze pays 30/20/10, each league above pays one more place starting 10 higher', () => {
    assert.deepEqual(leaguePrizes(0), [30, 20, 10]);
    assert.deepEqual(leaguePrizes(1), [40, 30, 20, 10]);
    assert.deepEqual(leaguePrizes(2), [50, 40, 30, 20, 10]);
    assert.deepEqual(leaguePrizes(3), [60, 50, 40, 30, 20, 10]);
    assert.deepEqual(leaguePrizes(4), [70, 60, 50, 40, 30, 20, 10]);
    assert.equal(prizeFor({ tier: 1, rank: 4, xp: 3, count: 6 }), 10);
    assert.equal(prizeFor({ tier: 1, rank: 5, xp: 3, count: 6 }), 0);
});

test('ranking is XP, then who reached it first, then who joined first; zones need XP to move up', () => {
    const rows = [
        { user_id: 'a', xp: 12, last_at: '2026-12-15T10:00:00Z', joined_at: '2026-12-14T00:00:00Z' },
        { user_id: 'b', xp: 12, last_at: '2026-12-15T09:00:00Z', joined_at: '2026-12-14T05:00:00Z' },
        { user_id: 'c', xp: 7, last_at: '2026-12-15T08:00:00Z', joined_at: '2026-12-14T01:00:00Z' },
        { user_id: 'd', xp: 0, last_at: null, joined_at: '2026-12-14T02:00:00Z' },
        { user_id: 'e', xp: 0, last_at: null, joined_at: '2026-12-14T01:30:00Z' },
    ];
    const ranked = rankLeague(rows, 0);
    assert.deepEqual(ranked.map(row => row.user_id), ['b', 'a', 'c', 'e', 'd']);
    assert.deepEqual(ranked.map(row => row.prize), [30, 20, 10, 0, 0]);
    assert.deepEqual(ranked.map(row => row.zone), ['promote', 'stay', 'stay', 'stay', 'stay']);
    assert.equal(rankLeague(rows, 1).at(-1).zone, 'demote');
    assert.equal(zoneOf({ rank: 1, count: 5, xp: 0, tier: 0 }), 'stay');
    assert.equal(zoneOf({ rank: 1, count: 5, xp: 9, tier: 4 }), 'stay');
    assert.equal(zoneChange('promote'), 1); assert.equal(zoneChange('demote'), -1); assert.equal(clampTier(9), LEAGUES.length - 1);
});

test('the SQL prize and standings functions use the same rules', () => {
    const sql = readFileSync(new URL('../supabase/migrations/20261216000000_practice_xp_leagues.sql', import.meta.url), 'utf8');
    assert.match(sql, /order by xp desc, last_at asc nulls last, joined_at asc/);
    assert.match(sql, /\(\(tier \+ 3 - place \+ 1\) \* 10\)/);
    assert.match(sql, new RegExp(`size >= ${MIN_LEAGUE_SIZE} and xp > 0 and place <= tier \\+ 3`));
    assert.match(sql, new RegExp(`taken / ${LEAGUE_SIZE}`));
    assert.match(sql, /a\.correct and not a\.ai_helped and a\.answered_at >= m\.joined_at/);
});

test('class contests rank by XP and validate their window', () => {
    assert.deepEqual(rankClass([{ user_id: 'x', display_name: 'B', xp: 3 }, { user_id: 'y', display_name: 'A', xp: 3 }, { user_id: 'z', display_name: 'C', xp: 9 }]).map(row => row.user_id), ['z', 'y', 'x']);
    assert.deepEqual(classContestWindow('2026-12-15T00:00:00.000Z', 7), { startsAt: '2026-12-15T00:00:00.000Z', endsAt: '2026-12-22T00:00:00.000Z' });
    assert.equal(classContestWindow('2026-12-15T00:00:00Z', 0), null);
    assert.equal(classContestWindow('2026-12-15T00:00:00Z', 32), null);
    assert.equal(classContestWindow('soon', 7), null);
    const contest = { starts_at: '2026-12-15T00:00:00Z', ends_at: '2026-12-22T00:00:00Z' };
    assert.equal(classContestState(contest, Date.parse('2026-12-14T00:00:00Z')), 'upcoming');
    assert.equal(classContestState(contest, Date.parse('2026-12-16T00:00:00Z')), 'live');
    assert.equal(classContestState(contest, Date.parse('2026-12-22T00:00:00Z')), 'finished');
});

test('streaks count consecutive practice weeks; helpers format time and places', () => {
    const week = contestWeek(Date.parse('2026-12-16T08:00:00Z'));
    assert.equal(weekStreak(['2026-W51', '2026-W50', '2026-W48'], week), 2);
    assert.equal(weekStreak(['2026-W50', '2026-W49'], week), 2);
    assert.equal(weekStreak(['2026-W48'], week), 0);
    assert.equal(timeLeft(Date.UTC(2026, 0, 1, 6, 20), Date.UTC(2026, 0, 1, 1)), '5h 20m');
    assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22].map(ordinal), ['1st', '2nd', '3rd', '4th', '11th', '12th', '13th', '21st', '22nd']);
});

console.log(`Contest leagues: ${passed}/${passed} checks passed.`);
