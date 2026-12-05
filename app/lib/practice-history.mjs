// Last and best result per practice module, kept in this browser only (localStorage), separately for each account.
// Nothing here is sent anywhere. Every read and write tolerates blocked or full storage.
const PREFIX = 'focused:practice-result:v1:';
export const practiceResultKey = (actor, id) => PREFIX + actor + ':' + id;
const validId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,80}$/.test(value);
const validActor = value => typeof value === 'string' && value.length > 0 && value.length <= 80 && !value.includes(':');
const whole = value => Number.isInteger(value) && value >= 0 && value <= 1000;

/** Parse a stored record; anything malformed or inconsistent is treated as no result. */
export function parseResult(raw) {
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object') return null;
    const { correct, total, best, at, mode } = value;
    if (!whole(correct) || !whole(total) || total === 0 || correct > total) return null;
    if (!whole(best) || best < correct || best > total) return null;
    if (!Number.isFinite(at) || at <= 0) return null;
    return { correct, total, best, at, mode: mode === 'timed' ? 'timed' : 'untimed' };
  } catch { return null; }
}

export function readResult(storage, actor, id) {
  if (!validActor(actor) || !validId(id)) return null;
  try { return parseResult(storage.getItem(practiceResultKey(actor, id))); } catch { return null; }
}

/** Record a finished attempt. The best score only counts attempts at the same module size. Returns the saved record, or null. */
export function saveResult(storage, actor, id, { correct, total, mode }, now = Date.now()) {
  if (!validActor(actor) || !validId(id) || !whole(correct) || !whole(total) || total === 0 || correct > total) return null;
  const previous = readResult(storage, actor, id);
  const record = { correct, total, best: previous && previous.total === total ? Math.max(previous.best, correct) : correct, at: now, mode: mode === 'timed' ? 'timed' : 'untimed' };
  try { storage.setItem(practiceResultKey(actor, id), JSON.stringify(record)); return record; } catch { return null; }
}

function keysFor(storage, actor) {
  const prefix = PREFIX + actor + ':', keys = [];
  try { for (let index = 0; index < storage.length; index++) { const key = storage.key(index); if (key && key.startsWith(prefix)) keys.push(key); } } catch { return []; }
  return keys;
}
export const countResults = (storage, actor) => validActor(actor) ? keysFor(storage, actor).length : 0;
export function clearResults(storage, actor) {
  if (!validActor(actor)) return 0;
  const keys = keysFor(storage, actor);
  for (const key of keys) { try { storage.removeItem(key); } catch { /* ignore */ } }
  return keys.length;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function dayLabel(at, now) {
  const a = new Date(at), b = new Date(now);
  const days = Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return a.getDate() + ' ' + MONTHS[a.getMonth()] + (a.getFullYear() === b.getFullYear() ? '' : ' ' + a.getFullYear());
}
/** "Last 19 / 27 · best 22 / 27 · yesterday". The best score is left out when it equals the last one. */
export function describeResult(result, now = Date.now()) {
  const parts = ['Last ' + result.correct + ' / ' + result.total];
  if (result.best > result.correct) parts.push('best ' + result.best + ' / ' + result.total);
  parts.push(dayLabel(result.at, now));
  return parts.join(' · ');
}
