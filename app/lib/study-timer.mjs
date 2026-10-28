export const DEFAULT_STUDY_MINUTES = { focus: 25, short: 5, long: 15 };
export const STUDY_MINUTE_BOUNDS = { focus: [5, 180], short: [1, 30], long: [5, 60] };
export const studyTimerKey = userId => userId ? 'focused_study_timer_v1:' + encodeURIComponent(userId) : null;

export function studyMinutes(values) {
    const result = {};
    for (const [mode, [min, max]] of Object.entries(STUDY_MINUTE_BOUNDS)) {
        const value = Number(values?.[mode]);
        if (!Number.isInteger(value) || value < min || value > max) return null;
        result[mode] = value;
    }
    return result;
}

export function restoreStudyTimer(raw, now = Date.now()) {
    const fresh = { minutes: { ...DEFAULT_STUDY_MINUTES }, mode: 'focus', total: 1500, remaining: 1500, running: false, deadline: 0 };
    if (typeof raw !== 'string' || raw.length > 3000) return fresh;
    try {
        const saved = JSON.parse(raw), minutes = studyMinutes(saved.minutes);
        if (saved.version !== 1 || !minutes || !Object.hasOwn(STUDY_MINUTE_BOUNDS, saved.mode)) return fresh;
        const [min, max] = STUDY_MINUTE_BOUNDS[saved.mode];
        if (!Number.isInteger(saved.total) || saved.total % 60 || saved.total < min * 60 || saved.total > max * 60 || !Number.isInteger(saved.remaining) || saved.remaining < 0 || saved.remaining > saved.total || typeof saved.running !== 'boolean') return { ...fresh, minutes };
        if (saved.running && (!Number.isFinite(saved.deadline) || saved.deadline > now + saved.total * 1000 + 1000)) return { ...fresh, minutes };
        const remaining = saved.running ? Math.max(0, Math.ceil((saved.deadline - now) / 1000)) : saved.remaining;
        return { minutes, mode: saved.mode, total: saved.total, remaining, running: saved.running && remaining > 0, deadline: saved.running && remaining > 0 ? saved.deadline : 0 };
    } catch { return fresh; }
}
