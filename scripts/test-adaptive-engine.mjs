import test from 'node:test';
import assert from 'node:assert/strict';
import {
  updateTopicMastery,
  rankWeakestTopics,
  buildRemediationSet,
  mergeGuestAttempts,
  computeGradeCacheKey,
  enforceConfidenceCap,
} from '../app/lib/adaptive-engine.mjs';

test('updateTopicMastery penalizes time pressure and fast wrong guesses', () => {
  const now = 1_800_000_000_000;
  const slow = updateTopicMastery(null, { topicId: 't1', isCorrect: true, score: 1, maxScore: 1, timeSpentSec: 100, targetTimeSec: 60 }, 1, now);
  assert.ok(slow.weightedAccuracy < 0.9);
  assert.equal(slow.intervalDays, 1);

  const rush = updateTopicMastery(null, { topicId: 't1', isCorrect: false, score: 0, maxScore: 1, timeSpentSec: 10, targetTimeSec: 60 }, 1, now);
  assert.equal(rush.lastErrorType, 'careless');
  assert.equal(rush.status, 'weak');
});

test('rankWeakestTopics returns top 3 with reasonCode labels', () => {
  const now = 1_800_000_000_000;
  const rows = [
    { topicId: 'a', examTrack: 'a-level', weightedAccuracy: 0.9, examWeight: 1, avgTimeRatio: 0.9, lastAttemptAt: new Date(now).toISOString() },
    { topicId: 'b', examTrack: 'a-level', weightedAccuracy: 0.4, examWeight: 1.5, avgTimeRatio: 1.5, lastAttemptAt: new Date(now).toISOString() },
    { topicId: 'c', examTrack: 'a-level', weightedAccuracy: 0.5, examWeight: 1.0, avgTimeRatio: 1.0, unresolvedErrors: 3, lastAttemptAt: new Date(now).toISOString() },
    { topicId: 'd', examTrack: 'a-level', weightedAccuracy: 0.6, examWeight: 1.0, avgTimeRatio: 0.3, lastAttemptAt: new Date(now).toISOString() },
  ];
  const ranked = rankWeakestTopics(rows, 'a-level', { now });
  assert.equal(ranked.length, 3);
  assert.equal(ranked[0].topicId, 'b');
  assert.equal(ranked[0].reasonCode, 'time_pressure');
  assert.equal(ranked[1].reasonCode, 'recurring_errors');
});

test('buildRemediationSet prioritizes unseen/missed escalating from difficulty - 1', () => {
  const pool = [
    { id: 'q1', topicIds: ['t1'], difficulty: 1 },
    { id: 'q2', topicIds: ['t1'], difficulty: 3 },
    { id: 'q3', topicIds: ['t1'], difficulty: 2 },
    { id: 'q4', topicIds: ['t1'], difficulty: 4 },
  ];
  const history = [{ questionId: 'q2', isCorrect: false }];
  const set = buildRemediationSet('t1', pool, history, 3);
  assert.equal(set[0].id, 'q3');
  assert.equal(set.length, 3);
});

test('mergeGuestAttempts deduplicates by UUID and assigns signed-in userId', () => {
  const merged = mergeGuestAttempts(
    [{ id: 'u1', userId: 'alice', createdAt: '2026-01-01T00:00:00Z' }],
    [
      { id: 'u1', userId: null, createdAt: '2026-01-01T00:00:00Z' },
      { id: 'u2', userId: null, createdAt: '2026-01-02T00:00:00Z' },
    ],
    'alice',
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[1].userId, 'alice');
});

test('computeGradeCacheKey normalizes whitespace/case and enforceConfidenceCap caps missing quotes', async () => {
  const k1 = await computeGradeCacheKey({ questionId: 'q1', answer: 'F = ma ', rubricVersion: 'v2' });
  const k2 = await computeGradeCacheKey({ questionId: 'q1', answer: '  f   = ma', rubricVersion: 'v2' });
  assert.equal(k1, k2);
  const capped = enforceConfidenceCap({
    score: 1, maxScore: 2,
    criteriaBreakdown: [{ criterion: 'm1', awarded: 1, max: 2, evidenceQuote: '', feedback: 'Missing quote.' }],
    missedKeywords: ['net force'],
    errorType: 'rubric_miss',
    confidence: 0.9,
    isProvisional: true,
    disclaimer: 'Provisional AI feedback.',
  });
  assert.equal(capped.confidence, 0.59);
});

import { claimGuestAttempts, readGuestAttempts } from '../app/lib/adaptive-engine.mjs';
import { recordTelemetryEvent, summarizeRetentionMetrics } from '../app/lib/adaptive-telemetry.mjs';

test('claimGuestAttempts claims null userId attempts and persists safely', () => {
  const store = new Map();
  const storage = { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) };
  storage.setItem('focused_adaptive_attempts_v1', JSON.stringify([{ id: 'g1', userId: null, topicId: '9702-kinematics', createdAt: '2026-01-01T00:00:00Z' }]));
  const claimed = claimGuestAttempts(storage, 'alice');
  assert.equal(claimed[0].userId, 'alice');
  assert.equal(readGuestAttempts(storage)[0].userId, 'alice');
});

test('adaptive-telemetry tracks completion rate and day2_return', () => {
  const store = new Map();
  const storage = { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v) };
  const t0 = 1_800_000_000_000;
  recordTelemetryEvent(storage, 'diag_started', { track: 'a-level' }, t0);
  recordTelemetryEvent(storage, 'diag_completed', { track: 'a-level' }, t0 + 45_000);
  const events = recordTelemetryEvent(storage, 'remediation_clicked', { topicId: '9702-waves' }, t0 + 24 * 3_600_000);
  const summary = summarizeRetentionMetrics(events);
  assert.equal(summary.diag_started, 1);
  assert.equal(summary.diag_completed, 1);
  assert.equal(summary.remediation_clicked, 1);
  assert.equal(summary.completionRate, 1);
  assert.equal(summary.returnedDay2, true);
});
