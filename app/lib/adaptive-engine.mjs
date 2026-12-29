import { z } from 'zod';

export const DIAGNOSTIC_STORAGE_KEY = 'focused_adaptive_attempts_v1';

export const ERROR_TYPES = ['concept_gap', 'careless', 'time_pressure', 'misread_prompt', 'rubric_miss'];

export const gradeCriterionSchema = z.object({
  criterion: z.string().min(1).max(200),
  awarded: z.number().min(0),
  max: z.number().positive(),
  evidenceQuote: z.string().max(1000),
  feedback: z.string().min(1).max(600),
});

export const gradeReportSchema = z.object({
  score: z.number().min(0),
  maxScore: z.number().positive(),
  criteriaBreakdown: z.array(gradeCriterionSchema),
  missedKeywords: z.array(z.string().max(120)).max(30),
  errorType: z.enum(ERROR_TYPES).nullable(),
  confidence: z.number().min(0).max(1),
  isProvisional: z.literal(true),
  disclaimer: z.string().min(1).max(400),
});

export function enforceConfidenceCap(report, { ambiguous = false } = {}) {
  const parsed = gradeReportSchema.parse(report);
  const confidence = ambiguous ? Math.min(parsed.confidence, 0.59) : parsed.confidence;
  const missingEvidence = parsed.criteriaBreakdown.some(c => c.awarded > 0 && !c.evidenceQuote.trim());
  const finalConfidence = missingEvidence ? Math.min(confidence, 0.59) : confidence;
  return { ...parsed, confidence: Number(finalConfidence.toFixed(2)), isProvisional: true };
}

export function normalizeAnswerText(raw = '') {
  return String(raw || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export async function computeGradeCacheKey({ questionId = '', answer = '', rubricVersion = 'v1' }) {
  const payload = `${String(questionId)}|${normalizeAnswerText(answer)}|${String(rubricVersion)}`;
  const bytes = new TextEncoder().encode(payload);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const EMA_ALPHA = 0.35;
const MS_DAY = 86_400_000;

export function updateTopicMastery(current, attempt, topicWeight = 1, now = Date.now()) {
  const prevAttempts = Number(current?.attemptsCount) || 0;
  const prevAcc = Number.isFinite(current?.weightedAccuracy) ? current.weightedAccuracy : (attempt.isCorrect ? 1 : 0);
  const prevRatio = Number.isFinite(current?.avgTimeRatio) ? current.avgTimeRatio : 1;
  const prevInterval = Math.max(0, Number(current?.intervalDays) || 0);
  const prevEase = Number.isFinite(current?.easeFactor) ? Math.max(1.3, current.easeFactor) : 2.5;

  const targetSec = Math.max(1, Number(attempt.targetTimeSec) || 60);
  const spentSec = Math.max(0, Number(attempt.timeSpentSec) || 0);
  const timeRatio = Math.min(4, spentSec / targetSec);
  const rawScore = Number.isFinite(attempt.score) && Number(attempt.maxScore) > 0
    ? Math.max(0, Math.min(1, attempt.score / attempt.maxScore))
    : (attempt.isCorrect ? 1 : 0);

  let effectiveScore = rawScore;
  let inferredError = attempt.errorType || null;
  if (timeRatio > 1.3) {
    effectiveScore *= 0.85;
    if (!inferredError && rawScore < 1) inferredError = 'time_pressure';
  } else if (!attempt.isCorrect && timeRatio < 0.4) {
    effectiveScore *= 0.7;
    if (!inferredError) inferredError = 'careless';
  }

  const attemptsCount = prevAttempts + 1;
  const weightedAccuracy = prevAttempts === 0
    ? effectiveScore
    : prevAcc * (1 - EMA_ALPHA) + effectiveScore * EMA_ALPHA;
  const avgTimeRatio = prevAttempts === 0
    ? timeRatio
    : prevRatio * (1 - EMA_ALPHA) + timeRatio * EMA_ALPHA;

  const weightBonus = Math.min(1.1, Math.max(0.85, 0.9 + Number(topicWeight) * 0.1));
  const masteryScore = Math.max(0, Math.min(100, Math.round(weightedAccuracy * 100 * weightBonus)));

  let easeFactor = prevEase;
  let intervalDays;
  if (rawScore < 0.6) {
    intervalDays = 1;
    easeFactor = Math.max(1.3, prevEase - 0.2);
  } else if (prevInterval === 0) {
    intervalDays = 1;
  } else if (prevInterval === 1) {
    intervalDays = 3;
  } else {
    easeFactor = Math.min(3.2, prevEase + (rawScore >= 0.95 && timeRatio <= 1.2 ? 0.1 : -0.05));
    intervalDays = Math.min(90, Math.round(prevInterval * easeFactor));
  }

  const status = masteryScore >= 85 && attemptsCount >= 3
    ? 'mastered'
    : masteryScore >= 60
      ? 'reviewing'
      : 'weak';

  return {
    userId: attempt.userId ?? current?.userId ?? null,
    topicId: attempt.topicId ?? current?.topicId,
    attemptsCount,
    weightedAccuracy: Number(weightedAccuracy.toFixed(4)),
    avgTimeRatio: Number(avgTimeRatio.toFixed(3)),
    masteryScore,
    easeFactor: Number(easeFactor.toFixed(2)),
    intervalDays,
    nextReviewAt: new Date(now + intervalDays * MS_DAY).toISOString(),
    lastAttemptAt: new Date(now).toISOString(),
    lastErrorType: inferredError,
    status,
  };
}

export function rankWeakestTopics(masteryRows = [], examTrack = '', { now = Date.now(), weightsByTopic = {}, unresolvedErrorsByTopic = {} } = {}) {
  const filtered = examTrack
    ? masteryRows.filter(row => !row.examTrack || row.examTrack === examTrack)
    : masteryRows;

  return filtered
    .map(row => {
      const accuracy = Math.max(0, Math.min(1, Number(row.weightedAccuracy) || 0));
      const examWeight = Math.max(0.1, Number(weightsByTopic[row.topicId] ?? row.examWeight ?? 1));
      const lastMs = row.lastAttemptAt ? new Date(row.lastAttemptAt).getTime() : now;
      const daysSince = Math.max(0, (now - (Number.isFinite(lastMs) ? lastMs : now)) / MS_DAY);
      const recencyDecay = Math.min(1.6, 1 + daysSince / 30);
      const errorCount = Math.max(0, Number(unresolvedErrorsByTopic[row.topicId] ?? row.unresolvedErrors ?? 0));
      const errorLogBoost = 1 + Math.min(0.8, errorCount * 0.2);
      const priorityScore = Number(((1 - accuracy) * examWeight * recencyDecay * errorLogBoost).toFixed(4));

      let reasonCode = 'low_accuracy';
      if (row.avgTimeRatio > 1.3) reasonCode = 'time_pressure';
      else if (errorCount >= 2) reasonCode = 'recurring_errors';
      else if (row.lastErrorType === 'careless' || row.avgTimeRatio < 0.4) reasonCode = 'rushed_errors';
      else if (daysSince >= 7) reasonCode = 'stale_review';

      return { ...row, priorityScore, reasonCode };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 3);
}

export function buildRemediationSet(weakestTopicId, pool = [], attemptHistory = [], count = 5) {
  const topicItems = pool.filter(item => Array.isArray(item.topicIds)
    ? item.topicIds.includes(weakestTopicId)
    : item.topicId === weakestTopicId);
  if (!topicItems.length) return [];

  const lastByQuestion = new Map();
  for (const att of attemptHistory) {
    lastByQuestion.set(att.questionId, att);
  }
  const missed = [];
  const unseen = [];
  const seenCorrect = [];
  for (const item of topicItems) {
    const prev = lastByQuestion.get(item.id);
    if (!prev) unseen.push(item);
    else if (!prev.isCorrect) missed.push(item);
    else seenCorrect.push(item);
  }
  const diffs = missed.map(i => Number(i.difficulty) || 3);
  const targetDiff = diffs.length ? Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length) : 3;
  const startDiff = Math.max(1, targetDiff - 1);

  const rank = item => {
    const d = Number(item.difficulty) || 3;
    return d < startDiff ? 10 + (startDiff - d) : Math.abs(d - startDiff);
  };
  const ordered = [
    ...unseen.sort((a, b) => rank(a) - rank(b)),
    ...missed.sort((a, b) => (Number(a.difficulty) || 3) - (Number(b.difficulty) || 3)),
    ...seenCorrect.sort((a, b) => (Number(a.difficulty) || 3) - (Number(b.difficulty) || 3)),
  ];
  return ordered.slice(0, Math.max(1, count));
}

export function mergeGuestAttempts(existing = [], guest = [], signedInUserId = null) {
  const byId = new Map();
  for (const row of existing) {
    if (row?.id) byId.set(row.id, row);
  }
  for (const row of guest) {
    if (!row?.id || byId.has(row.id)) continue;
    byId.set(row.id, signedInUserId ? { ...row, userId: signedInUserId } : row);
  }
  return Array.from(byId.values()).sort((a, b) =>
    String(a.createdAt || '').localeCompare(String(b.createdAt || ''))
  );
}

export function readGuestAttempts(storage) {
  try {
    const raw = storage?.getItem?.(DIAGNOSTIC_STORAGE_KEY);
    if (!raw || raw.length > 200_000) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(row => row && row.id && row.topicId) : [];
  } catch {
    return [];
  }
}

export function claimGuestAttempts(storage, signedInUserId) {
  const rows = readGuestAttempts(storage);
  if (!rows.length || !signedInUserId) return rows;
  const hasUnclaimed = rows.some(row => !row.userId);
  const merged = mergeGuestAttempts([], rows, signedInUserId).slice(-60);
  if (hasUnclaimed && storage?.setItem) {
    try {
      storage.setItem(DIAGNOSTIC_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Blocked storage stays usable in memory.
    }
  }
  return merged;
}

// Original FocusED Content — 3-question Cambridge AS Physics 9702 micro-diagnostic (exam-level difficulty).
export const MICRO_DIAGNOSTIC_ITEMS = [
  {
    id: 'diag-9702-kin-01',
    examTrack: 'a-level',
    topicId: '9702-kinematics',
    topicLabel: 'Kinematics & Projectiles',
    difficulty: 3,
    targetTimeSec: 30,
    href: '/mock-exams/physics-9702?topic=kinematics',
    prompt: 'A projectile is launched at 30 m/s at 30° above horizontal (g = 9.81 m/s², no drag). What is its horizontal displacement when it returns to launch height?',
    options: ['45.9 m', '79.5 m', '91.7 m', '159 m'],
    answerIndex: 1,
    explanation: 't = 2u sin30° / g = 30 / 9.81 = 3.06 s. Range = u cos30° · t = 25.98 × 3.06 ≈ 79.5 m.',
  },
  {
    id: 'diag-9702-dyn-02',
    examTrack: 'a-level',
    topicId: '9702-dynamics',
    topicLabel: 'Forces & Inclined Planes',
    difficulty: 4,
    targetTimeSec: 30,
    href: '/mock-exams/physics-9702?topic=dynamics',
    prompt: 'A 2.0 kg block slides down a 30° slope at constant velocity (g = 9.81 m/s²). What is the resistive friction force parallel to the slope?',
    options: ['0 N', '9.81 N', '17.0 N', '19.6 N'],
    answerIndex: 1,
    explanation: 'Constant velocity ⇒ net force = 0. Friction f = mg sin30° = 2.0 × 9.81 × 0.5 = 9.81 N.',
  },
  {
    id: 'diag-9702-wav-03',
    examTrack: 'a-level',
    topicId: '9702-waves',
    topicLabel: 'Waves & Phase Difference',
    difficulty: 3,
    targetTimeSec: 30,
    href: '/mock-exams/physics-9702?topic=waves',
    prompt: 'Two coherent waves of wavelength 0.40 m arrive at a point with a path difference of 0.50 m. What is their phase difference?',
    options: ['90°', '180°', '270°', '450°'],
    answerIndex: 0,
    explanation: 'Δx / λ = 0.50 / 0.40 = 1.25 wavelengths ⇒ 1.25 × 360° = 450° ≡ 90° out of phase.',
  },
];
