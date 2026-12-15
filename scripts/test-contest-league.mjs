import assert from 'node:assert/strict';
import { LEAGUES, contestXp, leagueZones, rankLeague, timeLeft, weekStreak, zoneChange, zoneOf, previousWeek, clampTier } from '../app/lib/contest-league.mjs';
import { contestWeek } from '../app/lib/weekly-contest.mjs';

let passed = 0;
const test = (name, run) => { run(); passed++; console.log('PASS ' + name); };

test('XP rewards correct answers first and speed only a little', () => {
    assert.equal(contestXp(0, 100), 0);
    assert.equal(contestXp(10, 1200), 100);
    assert.equal(contestXp(10, 0), 105);
    assert.equal(contestXp(7, 300), 75);
    assert.ok(contestXp(8, 1200) > contestXp(7, 0), 'one more correct answer always beats speed');
});

test('Zones: top 20% (at least one) move up; nobody moves down in a league under five', () => {
    assert.deepEqual(leagueZones(0), { promote: 0, demote: 0 });
    assert.deepEqual(leagueZones(1), { promote: 1, demote: 0 });
    assert.deepEqual(leagueZones(4), { promote: 1, demote: 0 });
    assert.deepEqual(leagueZones(5), { promote: 1, demote: 1 });
    assert.deepEqual(leagueZones(30), { promote: 6, demote: 6 });
});

test('Promotion needs 5+ correct and a higher league; demotion never leaves Bronze', () => {
    assert.equal(zoneOf({ rank: 1, count: 1, score: 6, tier: 0 }), 'promote');
    assert.equal(zoneOf({ rank: 1, count: 1, score: 4, tier: 0 }), 'stay');
    assert.equal(zoneOf({ rank: 1, count: 10, score: 10, tier: LEAGUES.length - 1 }), 'stay');
    assert.equal(zoneOf({ rank: 10, count: 10, score: 1, tier: 2 }), 'demote');
    assert.equal(zoneOf({ rank: 10, count: 10, score: 1, tier: 0 }), 'stay');
    assert.equal(zoneOf({ rank: 5, count: 10, score: 5, tier: 2 }), 'stay');
    assert.deepEqual(['promote', 'stay', 'demote'].map(zoneChange), [1, 0, -1]);
    assert.equal(clampTier(9), 4); assert.equal(clampTier(-2), 0); assert.equal(clampTier('x'), 0);
});

test('League ranking: score, then time, then submission order', () => {
    const rows = rankLeague([
        { user_id: 'a', score: 8, seconds: 600, submitted_at: '2026-12-15T10:00:00Z' },
        { user_id: 'b', score: 9, seconds: 900, submitted_at: '2026-12-15T11:00:00Z' },
        { user_id: 'c', score: 8, seconds: 500, submitted_at: '2026-12-15T12:00:00Z' },
        { user_id: 'd', score: 2, seconds: 1100, submitted_at: '2026-12-15T09:00:00Z' },
        { user_id: 'e', score: 8, seconds: 500, submitted_at: '2026-12-15T08:00:00Z' },
    ], 1);
    assert.deepEqual(rows.map(row => row.user_id), ['b', 'e', 'c', 'a', 'd']);
    assert.equal(rows[0].zone, 'promote'); assert.equal(rows[4].zone, 'demote'); assert.equal(rows[2].zone, 'stay');
    assert.equal(rows[0].xp, contestXp(9, 900));
});

test('Weekly streak counts consecutive finished weeks', () => {
    const now = contestWeek(Date.parse('2026-12-16T12:00:00Z'));
    const last = previousWeek(now), before = previousWeek(last), older = previousWeek(previousWeek(before));
    assert.equal(now.key, '2026-W51'); assert.equal(last.key, '2026-W50');
    assert.equal(weekStreak([now.key, last.key, before.key], now), 3);
    assert.equal(weekStreak([last.key, before.key], now), 2, 'not yet played this week keeps the streak alive');
    assert.equal(weekStreak([now.key, before.key], now), 1);
    assert.equal(weekStreak([older.key], now), 0);
    assert.equal(contestWeek(Date.parse('2027-01-06T12:00:00Z')).key, '2027-W01');
    assert.equal(previousWeek(contestWeek(Date.parse('2027-01-06T12:00:00Z'))).key, '2026-W53', 'ISO year boundary');
});

test('Time left reads in days and hours, then hours and minutes', () => {
    assert.equal(timeLeft(Date.UTC(2026, 0, 4, 5), Date.UTC(2026, 0, 1, 1)), '3d 4h');
    assert.equal(timeLeft(Date.UTC(2026, 0, 1, 6, 20), Date.UTC(2026, 0, 1, 1)), '5h 20m');
    assert.equal(timeLeft(0, 1000), '0h 0m');
});

console.log(`Contest leagues: ${passed}/${passed} checks passed.`);
