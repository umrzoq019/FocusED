import assert from 'node:assert/strict';
import { CONTEST_MINUTES, CONTEST_SIZE, cleanContestAnswers, contestManifest, contestTiming, contestWeek, publicContestName, publicContestQuestion, rankContest, scoreContest } from '../app/lib/weekly-contest.mjs';

// Monday 00:00 Tashkent is Sunday 19:00 UTC.
const monday = Date.parse('2026-12-13T19:00:00Z');
assert.equal(contestWeek(monday - 1).key, '2026-W50');
assert.equal(contestWeek(monday).key, '2026-W51');
assert.equal(contestWeek(monday).startsAt, monday);
assert.equal(contestWeek(monday).endsAt, monday + 7 * 86400000);
assert.equal(contestWeek(Date.parse('2026-12-13T12:00:00Z')).key, '2026-W50');
assert.equal(contestWeek(Date.parse('2027-01-01T08:00:00Z')).key, '2026-W53');
assert.equal(contestWeek(Date.parse('2027-01-04T08:00:00Z')).key, '2027-W01');

const first = contestManifest('2026-W51'), again = contestManifest('2026-W51'), other = contestManifest('2026-W52');
assert.equal(first.length, CONTEST_SIZE);
assert.deepEqual(first.map(item => item.id), again.map(item => item.id));
assert.notDeepEqual(first.map(item => item.id), other.map(item => item.id));
assert.equal(new Set(first.map(item => item.id)).size, CONTEST_SIZE);
assert.equal(first.filter(item => item.section === 'math').length, 5);

const questions = [
    { id: 'a', format: 'choice', correct: 'B', choices: ['1', '2', '3', '4'], prompt: 'p', section: 'math', explanation: 'secret' },
    { id: 'b', format: 'numeric', correct: '2.5', choices: [], prompt: 'q', section: 'math', explanation: 'secret' },
    { id: 'c', format: 'choice', correct: 'D', choices: ['1', '2', '3', '4'], prompt: 'r', section: 'reading-writing', explanation: 'secret' },
];
assert.doesNotMatch(JSON.stringify(questions.map(publicContestQuestion)), /secret|"correct"|explanation/);
const answers = cleanContestAnswers(questions, { a: 'B', b: '5/2', c: 'Z', x: 'A', d: 7 });
assert.deepEqual(answers, { a: 'B', b: '5/2' });
assert.equal(scoreContest(questions, answers), 2);
assert.equal(scoreContest(questions, {}), 0);
assert.deepEqual(cleanContestAnswers(questions, [1, 2]), {});

assert.deepEqual(contestTiming(1000, 1000 + 90_000), { seconds: 90, late: false });
assert.equal(contestTiming(0, (CONTEST_MINUTES * 60 + 30) * 1000).late, false);
assert.deepEqual(contestTiming(0, (CONTEST_MINUTES * 60 + 61) * 1000), { seconds: CONTEST_MINUTES * 60, late: true });

assert.equal(publicContestName({ first_name: 'Madina Rose', surname: 'saparova' }), 'Madina S.');
assert.equal(publicContestName({ username: 'umr' }), 'umr');
assert.equal(publicContestName({}), 'Student');

const ranked = rankContest([
    { user_id: 'x', score: 8, seconds: 300, submitted_at: '2026-12-14T10:00:00Z' },
    { user_id: 'y', score: 9, seconds: 900, submitted_at: '2026-12-14T11:00:00Z' },
    { user_id: 'z', score: 8, seconds: 200, submitted_at: '2026-12-14T09:00:00Z' },
]);
assert.deepEqual(ranked.map(row => [row.rank, row.user_id]), [[1, 'y'], [2, 'z'], [3, 'x']]);
console.log('Weekly contest: weeks, shared question set, server scoring, timing and ranking checks passed.');
