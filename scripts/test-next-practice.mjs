import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_STEPS, SKILLS_CHECK_HREF, buildNextSteps, countdown, dueRecallCount } from '../app/lib/next-practice.mjs';
import { skillsMap } from '../app/lib/skill-progress.mjs';
import { mistakesHref } from '../app/lib/mistake-log.mjs';

const now = new Date(2026, 11, 1, 10);
const empty = { math: skillsMap('math'), rw: skillsMap('rw') };
const at = Date.now();
const tried = { math: skillsMap('math', { Algebra: [{ correct: 2, total: 8, at }] }), rw: skillsMap('rw') };

// A learner with nothing saved gets one starting point that needs no account.
const fresh = buildNextSteps({ maps: empty, counts: { math: 0, rw: 0 }, plan: null });
assert.equal(fresh[0].key, 'check', 'a learner who has practiced nothing starts with the short skills check');
assert.equal(fresh.length, 1);
const partly = buildNextSteps({ maps: { math: skillsMap('math', { Algebra: [{ correct: 7, total: 8, at }] }), rw: skillsMap('rw') } });
assert.equal(partly[0].key, 'skill');
assert.match(partly[0].detail, /not started yet/, 'once something is practiced, an untouched domain is offered next');
assert.equal(buildNextSteps({ maps: {} })[0].key, 'check', 'no data at all falls back to the skills check');
assert.equal(buildNextSteps({ maps: {} })[0].href, SKILLS_CHECK_HREF);

// Saved mistakes come first and point at the section with more of them.
const missed = buildNextSteps({ maps: tried, counts: { math: 3, rw: 9 }, plan: { sessions: 3, testDate: null } });
assert.equal(missed[0].key, 'mistakes');
assert.equal(missed[0].href, mistakesHref('rw'));
assert.match(missed[0].action, /Review 8/, 'a review never offers more than the review size');
assert.equal(missed.length <= MAX_STEPS, true);
assert.deepEqual(missed.map(step => step.key), ['mistakes', 'skill', 'plan']);

// A weak tried domain is recommended with its accuracy, and the link is the study view.
const weak = buildNextSteps({ maps: tried }).find(step => step.key === 'skill');
assert.match(weak.detail, /25% correct over 8 questions/);
assert.match(weak.title, /^Strengthen algebra$/);

// Singular wording.
assert.match(buildNextSteps({ maps: tried, counts: { math: 1, rw: 0 } })[0].detail, /^1 question is saved/);

// Cards due in the spaced-review list come first, and only rows whose time has come are counted.
assert.equal(dueRecallCount([{ dueAt: 10 }, { dueAt: 99 }, { dueAt: 'x' }, null], 50), 1);
assert.equal(dueRecallCount(undefined), 0);
const withDue = buildNextSteps({ maps: tried, counts: { math: 2, rw: 0 }, plan: { sessions: 2 }, due: 3 });
assert.deepEqual(withDue.map(step => step.key), ['recall', 'mistakes', 'skill']);
assert.equal(withDue[0].href, '/mistake-log');
assert.match(withDue[0].detail, /^3 saved practice mistakes are ready/);
assert.match(buildNextSteps({ due: 1 })[0].detail, /^1 saved practice mistake is ready/);
assert.equal(buildNextSteps({ maps: {}, due: 0 })[0].key, 'check');

// Countdown: a past or missing date says nothing; today and a future date are worded plainly.
assert.equal(countdown(null, now), null);
assert.equal(countdown({ testDate: '2026-11-30' }, now), null);
assert.equal(countdown({ testDate: '2026-12-01' }, now), 'Your SAT is today.');
assert.equal(countdown({ testDate: '2026-12-02' }, now), '1 day until your SAT.');
assert.equal(countdown({ testDate: '2026-12-31' }, now), '30 days until your SAT.');

// The dashboard shows the card to learners only, and the card never throws on blocked storage.
const dashboard = readFileSync('app/dashboard/page.js', 'utf8');
assert.match(dashboard, /\{!parent && !teaching && hasGoal !== false && <NextPracticeCard \/>\}/);
const card = readFileSync('app/components/NextPracticeCard.js', 'utf8');
assert.match(card, /catch \{ if \(live\) setState\(\{ steps: buildNextSteps\(\{\}\)/);
assert.doesNotMatch(card, /^import \{ mockExams \}/m, 'the question bank loads only when there are saved mistakes');
console.log('next practice tests passed');
