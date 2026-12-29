// Lightweight browser-only retention event tracking for the 3 core FocusED funnel metrics:
// 1) landing -> diagnostic started, 2) diagnostic completed, 3) remediation drill / day-2 return.
// Zero third-party analytics scripts, zero external network calls, bounded localStorage log.

export const TELEMETRY_STORAGE_KEY = 'focused_retention_events_v1';
export const ALLOWED_EVENTS = new Set([
  'diag_started',
  'diag_completed',
  'remediation_clicked',
  'day2_return',
]);
const MAX_EVENTS = 100;
const MS_DAY = 86_400_000;

export function readTelemetryEvents(storage) {
  try {
    const raw = storage?.getItem?.(TELEMETRY_STORAGE_KEY);
    if (!raw || raw.length > 50_000) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(e => e && ALLOWED_EVENTS.has(e.event) && Number.isFinite(e.ts))
      : [];
  } catch {
    return [];
  }
}

export function recordTelemetryEvent(storage, event, meta = {}, now = Date.now()) {
  if (!ALLOWED_EVENTS.has(event) || !storage?.setItem) return [];
  const existing = readTelemetryEvents(storage);
  const next = existing.slice();

  // Record day2_return once when user returns >= 20h after their earliest recorded event.
  if (existing.length > 0 && !existing.some(e => e.event === 'day2_return')) {
    const firstTs = existing[0].ts;
    if (now - firstTs >= 20 * 3_600_000 && now - firstTs <= 14 * MS_DAY) {
      next.push({ event: 'day2_return', ts: now, meta: {} });
    }
  }

  const safeMeta = meta && typeof meta === 'object' ? meta : {};
  next.push({ event, ts: now, meta: safeMeta });
  const bounded = next.slice(-MAX_EVENTS);
  try {
    storage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Blocked/full storage never breaks practice flows.
  }
  return bounded;
}

export function summarizeRetentionMetrics(events = []) {
  const counts = {
    diag_started: 0,
    diag_completed: 0,
    remediation_clicked: 0,
    day2_return: 0,
  };
  for (const row of events) {
    if (row && Object.hasOwn(counts, row.event)) counts[row.event] += 1;
  }
  const completionRate = counts.diag_started > 0
    ? Math.min(1, Number((counts.diag_completed / counts.diag_started).toFixed(2)))
    : 0;
  return { ...counts, completionRate, returnedDay2: counts.day2_return > 0 };
}
