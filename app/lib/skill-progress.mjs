// A running picture of how a learner is doing in each SAT domain, built from the modules they finish.
// Kept in this browser only (localStorage), separately for each account. Nothing is sent anywhere, and every read and write
// tolerates blocked or full storage. Levels describe recent practice in FocusED, not a predicted SAT score.
import { SAT_DOMAINS, satStudyHref } from './sat-study-links.mjs';

const PREFIX = 'focused:skills:v1:';
const KINDS = Object.freeze(['math', 'rw']);
const KEEP_ATTEMPTS = 6;      // per domain, newest last
export const LEVELS = Object.freeze(['notStarted', 'attempted', 'familiar', 'proficient', 'mastered']);
export const LEVEL_LABEL = Object.freeze({ notStarted: 'Not started', attempted: 'Attempted', familiar: 'Familiar', proficient: 'Proficient', mastered: 'Mastered' });
export const LEVEL_RULES = Object.freeze({
  attempted: 'Fewer than 8 answers so far, too few to judge.',
  familiar: '8 or more answers, with under 60% correct.',
  proficient: '8 or more answers, with 60% to 84% correct.',
  mastered: '16 or more answers over at least 2 modules, with 85% or more correct.',
});

const validActor = value => typeof value === 'string' && value.length > 0 && value.length <= 80 && !value.includes(':');
const whole = value => Number.isInteger(value) && value >= 0 && value <= 1000;
export const skillKey = (actor, kind) => PREFIX + actor + ':' + kind;

/** Map a domain name or lesson-unit slug to the official domain name, or null when it is not one of the four for that section. */
export function normalizeDomain(kind, value) {
  if (!KINDS.includes(kind) || typeof value !== 'string') return null;
  const text = value.trim().toLowerCase().replaceAll('-', ' ');
  const row = SAT_DOMAINS[kind].find(item => item.domain.toLowerCase() === text || item.unit.replaceAll('-', ' ') === text);
  return row ? row.domain : null;
}

/** Parse a stored record. Anything malformed is dropped rather than trusted. */
export function parseSkills(raw) {
  const result = {};
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result;
    for (const [domain, list] of Object.entries(value)) {
      if (!Array.isArray(list)) continue;
      const attempts = list.filter(item => item && whole(item.correct) && whole(item.total) && item.total > 0 && item.correct <= item.total && Number.isFinite(item.at) && item.at > 0)
        .map(item => ({ correct: item.correct, total: item.total, at: item.at })).slice(-KEEP_ATTEMPTS);
      if (attempts.length) result[domain] = attempts;
    }
  } catch { /* treat as empty */ }
  return result;
}

export function readSkills(storage, actor, kind) {
  if (!validActor(actor) || !KINDS.includes(kind)) return {};
  try { return parseSkills(storage.getItem(skillKey(actor, kind))); } catch { return {}; }
}

/**
 * Add one finished module to the record. `groups` is `{ domainOrUnit: { correct, total } }`; keys that are not an official
 * domain, and groups with no scored questions, are ignored. Returns the saved record, or null if nothing could be saved.
 */
export function recordSkills(storage, actor, kind, groups, now = Date.now()) {
  if (!validActor(actor) || !KINDS.includes(kind) || !groups || typeof groups !== 'object') return null;
  const record = readSkills(storage, actor, kind);
  let added = 0;
  for (const [key, group] of Object.entries(groups)) {
    const domain = normalizeDomain(kind, key);
    if (!domain || !group || !whole(group.correct) || !whole(group.total) || group.total === 0 || group.correct > group.total) continue;
    record[domain] = [...(record[domain] || []), { correct: group.correct, total: group.total, at: now }].slice(-KEEP_ATTEMPTS);
    added++;
  }
  if (!added) return null;
  try { storage.setItem(skillKey(actor, kind), JSON.stringify(record)); return record; } catch { return null; }
}

/** Level for a run of attempts in one domain. */
export function masteryLevel(attempts = []) {
  const answered = attempts.reduce((sum, item) => sum + item.total, 0);
  if (!answered) return 'notStarted';
  const accuracy = attempts.reduce((sum, item) => sum + item.correct, 0) / answered;
  if (answered < 8) return 'attempted';
  if (accuracy >= 0.85 && answered >= 16 && attempts.length >= 2) return 'mastered';
  return accuracy >= 0.6 ? 'proficient' : 'familiar';
}

/** One row per official domain, in official order, each with its level, accuracy and lesson link. */
export function skillsMap(kind, record = {}) {
  return (SAT_DOMAINS[kind] || []).map(({ domain }) => {
    const attempts = record[domain] || [];
    const answered = attempts.reduce((sum, item) => sum + item.total, 0);
    const correct = attempts.reduce((sum, item) => sum + item.correct, 0);
    return { domain, level: masteryLevel(attempts), answered, correct, attempts: attempts.length, accuracy: answered ? Math.round((correct / answered) * 100) : null, href: satStudyHref(kind, domain) };
  });
}

/**
 * The single next step across both sections. A tried domain below 70% comes first, weakest first; otherwise a domain not
 * started yet; otherwise the weakest tried domain; and once everything is mastered, a timed module.
 */
export function nextStep(maps) {
  const rows = KINDS.flatMap(kind => (maps[kind] || []).map(row => ({ ...row, kind })));
  if (!rows.length) return null;
  const tried = rows.filter(row => ['attempted', 'familiar', 'proficient'].includes(row.level)).sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered);
  if (tried.length && tried[0].accuracy < 70) return { type: 'study', ...tried[0] };
  const fresh = rows.find(row => row.level === 'notStarted');
  if (fresh) return { type: 'start', ...fresh };
  if (tried.length) return { type: 'study', ...tried[0] };
  return { type: 'timed' };
}

function keysFor(storage, actor) {
  const prefix = PREFIX + actor + ':', keys = [];
  try { for (let index = 0; index < storage.length; index++) { const key = storage.key(index); if (key && key.startsWith(prefix)) keys.push(key); } } catch { return []; }
  return keys;
}
export const countSkills = (storage, actor) => (validActor(actor) ? keysFor(storage, actor).length : 0);
export function clearSkills(storage, actor) {
  if (!validActor(actor)) return 0;
  const keys = keysFor(storage, actor);
  for (const key of keys) { try { storage.removeItem(key); } catch { /* ignore */ } }
  return keys.length;
}
