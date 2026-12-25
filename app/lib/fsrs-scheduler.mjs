import { createEmptyCard, fsrs, Rating, State, FSRSVersion } from 'ts-fsrs';

const scheduler = fsrs();

export const FSRS_ENGINE_VERSION = FSRSVersion;

export const FSRS_RATINGS = [
  { key: 'again', label: 'Again', rating: Rating.Again, color: '#b42318' },
  { key: 'hard', label: 'Hard', rating: Rating.Hard, color: '#b54708' },
  { key: 'good', label: 'Good', rating: Rating.Good, color: '#027a48' },
  { key: 'easy', label: 'Easy', rating: Rating.Easy, color: '#175cd3' },
];

const RATING_BY_KEY = Object.fromEntries(FSRS_RATINGS.map(item => [item.key, item.rating]));

export const fsrsStorageKey = userId =>
  `focused_fsrs_v1:${encodeURIComponent(userId || 'guest')}`;

export function hydrateFsrsCard(saved, now = new Date()) {
  if (!saved || typeof saved !== 'object') return createEmptyCard(now);
  return {
    ...createEmptyCard(now),
    ...saved,
    due: saved.due ? new Date(saved.due) : new Date(now),
    last_review: saved.last_review ? new Date(saved.last_review) : undefined,
    state: typeof saved.state === 'number' ? saved.state : State.New,
  };
}

export function serializeFsrsCard(card) {
  return {
    ...card,
    due: card.due instanceof Date ? card.due.toISOString() : new Date(card.due).toISOString(),
    last_review: card.last_review
      ? (card.last_review instanceof Date ? card.last_review.toISOString() : new Date(card.last_review).toISOString())
      : null,
  };
}

export function readFsrsStateMap(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 500000) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch {
    return {};
  }
}

export function scheduleCardReview(savedCard, ratingKey = 'good', now = new Date()) {
  const rating = RATING_BY_KEY[ratingKey] ?? Rating.Good;
  const current = hydrateFsrsCard(savedCard, now);
  const result = scheduler.repeat(current, now);
  const next = result[rating]?.card;
  if (!next) throw new Error(`FSRS returned no schedule for rating "${ratingKey}".`);
  const serialized = serializeFsrsCard(next);
  const msAhead = Math.max(0, new Date(serialized.due).getTime() - now.getTime());
  return {
    card: serialized,
    dueAt: serialized.due,
    intervalDays: Math.round((msAhead / 86_400_000) * 10) / 10,
    state: next.state,
  };
}

export function previewIntervals(savedCard, now = new Date()) {
  const current = hydrateFsrsCard(savedCard, now);
  const result = scheduler.repeat(current, now);
  const out = {};
  for (const item of FSRS_RATINGS) {
    const next = result[item.rating]?.card;
    out[item.key] = next ? formatNextInterval(next.due, now) : '';
  }
  return out;
}

export function isCardDue(savedCard, now = new Date()) {
  if (!savedCard?.due) return true;
  const dueMs = new Date(savedCard.due).getTime();
  return Number.isNaN(dueMs) || dueMs <= now.getTime();
}

export function formatNextInterval(due, now = new Date()) {
  const diffMs = Math.max(0, new Date(due).getTime() - now.getTime());
  const mins = Math.round(diffMs / 60_000);
  if (mins < 60) return `in ${Math.max(1, mins)}m`;
  const hours = Math.round(diffMs / 3_600_000);
  if (hours < 24) return `in ${hours}h`;
  const days = Math.round(diffMs / 86_400_000);
  if (days < 30) return `in ${days}d`;
  const months = Math.round(days / 30);
  return `in ${months}mo`;
}
