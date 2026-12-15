// Recent practice-test scores kept on this device for FocusED AI's weakness coach.
// Each entry: { title, score, total, weakest, at }. Newest first, at most 12.
const KEY = 'focused_coach_attempts_v1';
const MAX = 12;
const key = actor => KEY + ':' + actor;

/** The topic with the lowest share correct, among topics with at least two scored questions. */
export function weakestDomain(byDomain = {}) {
    let worst = null;
    for (const [domain, group] of Object.entries(byDomain)) {
        if (!group || !(group.scored >= 2)) continue;
        const share = group.correct / group.scored;
        if (share >= 1) continue;
        if (!worst || share < worst.share || share === worst.share && group.scored > worst.scored) worst = { domain, share, scored: group.scored };
    }
    return worst?.domain || '';
}

export function readCoachAttempts(storage, actor) {
    if (!storage || !actor) return [];
    try {
        const rows = JSON.parse(storage.getItem(key(actor)) || '[]');
        return Array.isArray(rows) ? rows.filter(row => row && Number.isFinite(row.score) && Number.isFinite(row.total) && row.total > 0).slice(0, MAX) : [];
    } catch { return []; }
}

export function recordCoachAttempt(storage, actor, { title, score, total, weakest = '', at = Date.now() }) {
    if (!storage || !actor || !Number.isFinite(score) || !Number.isFinite(total) || total <= 0) return;
    const row = { title: String(title || 'Practice').slice(0, 120), score, total, weakest: String(weakest || '').slice(0, 80), at };
    storage.setItem(key(actor), JSON.stringify([row, ...readCoachAttempts(storage, actor)].slice(0, MAX)));
}

/** True when there is anything for the coach to read. */
export function hasCoachRecord(storage, actor) {
    return readCoachAttempts(storage, actor).some(row => row.score < row.total);
}
