// Results from official College Board practice tests (taken in Bluebook, reviewed in My Practice),
// typed in by the student. FocusED never sees the questions; it only analyses the counts entered.
import { SAT_DOMAINS, satStudyHref } from './sat-study-links.mjs';

export const OFFICIAL_SAT_LINKS = Object.freeze({
  bluebook: 'https://satsuite.collegeboard.org/practice/practice-tests/bluebook',
  download: 'https://bluebook.collegeboard.org/students/download-bluebook',
  myPractice: 'https://mypractice.collegeboard.org/',
  questionBank: 'https://satsuitequestionbank.collegeboard.org/',
});

export const OFFICIAL_RESULTS_KEY = 'focused:official-sat-results';
const MAX_SAVED = 20;
// Domain sizes on the digital SAT, for the hint beside each row (College Board test specifications).
export const DOMAIN_RANGE = Object.freeze({
  'Craft and structure': '13–15', 'Information and ideas': '12–14', 'Standard English conventions': '11–15', 'Expression of ideas': '8–12',
  Algebra: '13–15', 'Advanced math': '13–15', 'Problem-solving and data analysis': '5–7', 'Geometry and trigonometry': '5–7',
});

const whole = value => (value === '' || value === null || value === undefined ? null : Number(value));
const validScore = value => Number.isInteger(value) && value >= 200 && value <= 800 && value % 10 === 0;

/** Check a typed-in result. Returns { errors, result } where result is normalised for saving. */
export function checkOfficialResult(input = {}) {
  const errors = [];
  const label = String(input.label || '').trim().slice(0, 60);
  if (!label) errors.push('Name the test, for example “Bluebook Practice Test 4”.');
  const rw = whole(input.rw), math = whole(input.math);
  for (const [name, value] of [['Reading and Writing', rw], ['Math', math]]) {
    if (value !== null && !validScore(value)) errors.push(`${name} score must be a multiple of 10 from 200 to 800.`);
  }
  const domains = [];
  for (const kind of ['rw', 'math']) for (const { domain } of SAT_DOMAINS[kind]) {
    const row = input.domains?.[domain] || {};
    const correct = whole(row.correct), total = whole(row.total);
    if (correct === null && total === null) continue;
    if (!Number.isInteger(correct) || !Number.isInteger(total) || correct < 0 || total < 1 || total > 30) { errors.push(`${domain}: enter both numbers as whole numbers (questions 1–30).`); continue; }
    if (correct > total) { errors.push(`${domain}: correct answers cannot be more than the questions.`); continue; }
    domains.push({ kind, domain, correct, total });
  }
  if (rw === null && math === null && !domains.length) errors.push('Enter at least one section score or one domain.');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : null;
  return { errors, result: errors.length ? null : { label, date, rw, math, domains } };
}

/** Rank domains weakest first and attach a study link. Levels: work on (<60%), review (60–79%), strong (80%+). */
export function analyseOfficialResult(result) {
  const order = [...SAT_DOMAINS.rw, ...SAT_DOMAINS.math].map(row => row.domain);
  const rows = (result?.domains || []).map(row => {
    const accuracy = Math.round((row.correct / row.total) * 100);
    const level = accuracy < 60 ? 'work' : accuracy < 80 ? 'review' : 'strong';
    const unit = SAT_DOMAINS[row.kind].find(item => item.domain === row.domain)?.unit;
    return { ...row, accuracy, level, unit, href: satStudyHref(row.kind, row.domain), missed: row.total - row.correct };
  }).sort((a, b) => a.accuracy - b.accuracy || b.missed - a.missed || order.indexOf(a.domain) - order.indexOf(b.domain));
  const total = result && result.rw !== null && result.math !== null ? result.rw + result.math : null;
  return { total, rows, focus: rows.filter(row => row.level !== 'strong').slice(0, 2), strong: rows.filter(row => row.level === 'strong') };
}

const storageOf = storage => storage || (() => { try { return window.localStorage; } catch { return null; } })();

export function readOfficialResults(storage) {
  try {
    const list = JSON.parse(storageOf(storage)?.getItem(OFFICIAL_RESULTS_KEY) || '[]');
    return Array.isArray(list) ? list.filter(item => item && typeof item.label === 'string' && Array.isArray(item.domains)) : [];
  } catch { return []; }
}

export function saveOfficialResult(result, storage, now = Date.now()) {
  const list = [{ ...result, id: String(now), savedAt: now }, ...readOfficialResults(storage)].slice(0, MAX_SAVED);
  try { storageOf(storage)?.setItem(OFFICIAL_RESULTS_KEY, JSON.stringify(list)); } catch { /* storage full or blocked: keep the on-screen analysis */ }
  return list;
}

export function removeOfficialResult(id, storage) {
  const list = readOfficialResults(storage).filter(item => item.id !== id);
  try { storageOf(storage)?.setItem(OFFICIAL_RESULTS_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  return list;
}

/** Change in total score between the two most recent saved results that have both section scores. */
export function totalTrend(list) {
  const totals = list.filter(item => Number.isInteger(item.rw) && Number.isInteger(item.math)).map(item => item.rw + item.math);
  return totals.length >= 2 ? totals[0] - totals[1] : null;
}
