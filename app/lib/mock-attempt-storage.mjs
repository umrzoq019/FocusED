import { finishMockAttempt, mockAttemptExpired } from './mock-exam.mjs';

const VERSION = 2;
const MAX_DRAFT_AGE = 24 * 60 * 60 * 1000;
const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);
const time = value => Number.isSafeInteger(value) && value >= 0;

// A content-change detector, not an examination security or cryptographic claim.
// Only the fingerprint is stored; prompts, keys and explanations are not copied.
export function mockExamRevision(exam) {
  const source = JSON.stringify(exam);
  let a = 1779033703, b = 3144134277, c = 1013904242, d = 2773480762;
  for (let index = 0; index < source.length; index++) {
    const char = source.charCodeAt(index);
    a = b ^ Math.imul(a ^ char, 597399067); b = c ^ Math.imul(b ^ char, 2869860233);
    c = d ^ Math.imul(c ^ char, 951274213); d = a ^ Math.imul(d ^ char, 2716044179);
  }
  return `bank-${source.length}-${[a,b,c,d].map(value => (value >>> 0).toString(16).padStart(8, '0')).join('')}`;
}

export const mockAttemptStorageKey = (actor, exam) => actor ? `focused.mock.v${VERSION}:${encodeURIComponent(actor)}:${encodeURIComponent(exam.slug)}` : null;

export function mockHighlightTexts(exam) {
  return Object.fromEntries([
    ...exam.questions.filter(question => question.type !== 'written').map(question => [`question:${question.id}`, question.prompt]),
    ...(exam.passages || []).flatMap(passage => passage.paragraphs.map(paragraph => [`passage:${passage.id}:${paragraph.label}`, paragraph.text])),
  ]);
}

export function mergeMockHighlight(ranges = [], start, end, length) {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > length) return ranges;
  const sorted = [...ranges, [start, end]].sort((left, right) => left[0] - right[0]);
  const merged = [];
  for (const range of sorted) {
    const previous = merged.at(-1);
    if (previous && range[0] <= previous[1]) previous[1] = Math.max(previous[1], range[1]);
    else merged.push([...range]);
  }
  return merged.slice(0, 50);
}

export function mockTextSegments(text, ranges = []) {
  const segments = []; let cursor = 0;
  for (const [start, end] of ranges) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), highlighted: false });
    segments.push({ text: text.slice(start, end), highlighted: true }); cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), highlighted: false });
  return segments;
}

export function serializeMockAttempt(exam, attempt, now = Date.now(), revision = mockExamRevision(exam)) {
  return JSON.stringify({ version: VERSION, revision, savedAt: now, attempt });
}

// Treat browser data as untrusted. A changed bank or invalid draft starts fresh;
// a valid timed attempt retains its original deadline, including time away.
export function restoreMockAttempt(raw, exam, now = Date.now(), revision) {
  try {
    if (typeof raw !== 'string' || raw.length > 2_000_000) return null;
    const saved = JSON.parse(raw), value = saved?.attempt;
    if (saved.version !== VERSION || saved.revision !== (revision ?? mockExamRevision(exam)) || !time(saved.savedAt) || now - saved.savedAt > MAX_DRAFT_AGE || saved.savedAt > now + 1000 || !isRecord(value)) return null;
    if (!['active', 'review'].includes(value.status) || !['timed', 'untimed'].includes(value.mode) || !time(value.startedAt) || value.startedAt > now + 1000 || value.startedAt > saved.savedAt) return null;
    const deadline = value.mode === 'timed' ? value.startedAt + exam.minutes * 60000 : null;
    if (value.deadline !== deadline || !Number.isInteger(value.index) || value.index < 0 || value.index >= exam.questions.length) return null;
    if (value.status === 'review' && (!time(value.endedAt) || value.endedAt < value.startedAt || value.endedAt > now + 1000 || !['submitted','expired'].includes(value.reason) || (value.reason === 'expired' && (value.mode !== 'timed' || value.endedAt !== deadline)))) return null;
    if (!isRecord(value.answers) || !isRecord(value.flags)) return null;
    const answers = [], flags = [], reviews = [], eliminated = [], highlights = [], notes = [];
    for (const question of exam.questions) {
      if (Object.hasOwn(value.answers, question.id)) {
        const answer = value.answers[question.id];
        if (typeof answer !== 'string' || answer.length > (question.type === 'written' ? 20000 : question.type === 'choice' ? 10000 : 100) || (question.type === 'choice' && answer && !question.options.includes(answer))) return null;
        answers.push([question.id, answer]);
      }
      if (Object.hasOwn(value.flags, question.id)) {
        if (typeof value.flags[question.id] !== 'boolean') return null;
        flags.push([question.id, value.flags[question.id]]);
      }
      if (question.type === 'written' && ['understood','revisit'].includes(value.reviews?.[question.id])) reviews.push([question.id, value.reviews[question.id]]);
      const excluded = value.eliminated?.[question.id];
      if (question.type === 'choice' && Array.isArray(excluded)) {
        if (excluded.some(index => !Number.isInteger(index) || index < 0 || index >= question.options.length)) return null;
        eliminated.push([question.id, [...new Set(excluded)]]);
      }
    }
    for (const [key, text] of Object.entries(mockHighlightTexts(exam))) {
      const ranges = value.highlights?.[key];
      if (!Array.isArray(ranges)) continue;
      if (ranges.length > 50 || ranges.some(range => !Array.isArray(range) || range.length !== 2 || !Number.isInteger(range[0]) || !Number.isInteger(range[1]) || range[0] < 0 || range[1] <= range[0] || range[1] > text.length)) return null;
      highlights.push([key, ranges.reduce((all, [start, end]) => mergeMockHighlight(all, start, end, text.length), [])]);
    }
    const noteKeys = new Set([...exam.questions.map(question => `question:${question.id}`), ...(exam.passages || []).map(passage => `passage:${passage.id}`)]);
    for (const key of noteKeys) {
      if (!Object.hasOwn(value.notes || {}, key)) continue;
      if (typeof value.notes[key] !== 'string' || value.notes[key].length > 10000) return null;
      notes.push([key, value.notes[key]]);
    }
    const attempt = { status: value.status, mode: value.mode, startedAt: value.startedAt, deadline, index: value.index, answers: Object.fromEntries(answers), flags: Object.fromEntries(flags), reviews: Object.fromEntries(reviews), eliminated: Object.fromEntries(eliminated), highlights: Object.fromEntries(highlights), notes: Object.fromEntries(notes) };
    if (value.status === 'review') { attempt.endedAt = value.endedAt; attempt.reason = value.reason; }
    if (Number.isInteger(value.exits) && value.exits > 0 && value.exits <= 10000) attempt.exits = value.exits;
    return mockAttemptExpired(attempt, now) ? finishMockAttempt(attempt, now) : attempt;
  } catch { return null; }
}
