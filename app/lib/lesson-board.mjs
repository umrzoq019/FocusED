const MINUTE = 60_000;
export const LESSON_BOARD_LIMITS = { goal: 240, task: 2400, success: 1200, reflection: 600 };
export const LESSON_BOARD_MAX_AGE = 30 * 24 * 60 * MINUTE;

export function initialLessonBoard() {
    return { goal: '', task: '', success: '', reflection: '', minutes: 5, timer: { status: 'ready', remaining: 5 * MINUTE, deadline: null } };
}

export function lessonBoardScope(classId, actorId) {
    return classId && actorId ? JSON.stringify([String(classId), String(actorId)]) : '';
}

export function timerMilliseconds(timer, now) {
    if (timer?.status === 'running') return Math.max(0, timer.deadline - now);
    return Math.max(0, Number(timer?.remaining) || 0);
}

export function lessonTimer(timer, action, { minutes = 5, now = Date.now() } = {}) {
    const duration = Number.isInteger(Number(minutes)) && Number(minutes) >= 1 && Number(minutes) <= 120 ? Number(minutes) * MINUTE : 5 * MINUTE;
    const remaining = timerMilliseconds(timer, now);
    if (action === 'reset') return { status: 'ready', remaining: duration, deadline: null };
    if (action === 'pause') return { status: remaining ? 'paused' : 'finished', remaining, deadline: null };
    if (action === 'tick') return timer.status === 'running' && remaining === 0 ? { status: 'finished', remaining: 0, deadline: null } : timer;
    if (action === 'start') {
        if (timer.status === 'running') return lessonTimer(timer, 'tick', { minutes, now });
        const next = timer.status === 'paused' && remaining ? remaining : duration;
        return { status: 'running', remaining: next, deadline: now + next };
    }
    return timer;
}

function validBoard(board, now) {
    if (!board || typeof board !== 'object' || Array.isArray(board)) return null;
    for (const [field, limit] of Object.entries(LESSON_BOARD_LIMITS)) if (typeof board[field] !== 'string' || board[field].length > limit) return null;
    if (!Number.isInteger(board.minutes) || board.minutes < 1 || board.minutes > 120) return null;
    const timer = board.timer, duration = board.minutes * MINUTE;
    if (!timer || !['ready', 'running', 'paused', 'finished'].includes(timer.status) || !Number.isFinite(timer.remaining) || timer.remaining < 0 || timer.remaining > duration) return null;
    if (timer.status === 'running' && (!Number.isFinite(timer.deadline) || timer.deadline > now + duration)) return null;
    return { ...Object.fromEntries(Object.keys(LESSON_BOARD_LIMITS).map(field => [field, board[field]])), minutes: board.minutes,
        timer: lessonTimer({ status: timer.status, remaining: timer.remaining, deadline: timer.status === 'running' ? timer.deadline : null }, 'tick', { now, minutes: board.minutes }) };
}

// The saved draft contains teaching text and a timer, never the roster, picks,
// grades, credentials or shared classroom state. Every read checks its scope.
export function saveLessonBoard(board, scope, now = Date.now()) {
    const valid = validBoard(board, now);
    if (!scope || !valid) throw new Error('The lesson board could not be saved.');
    return JSON.stringify({ version: 1, scope, updatedAt: now, board: valid });
}

export function restoreLessonBoard(raw, scope, now = Date.now()) {
    if (!scope || typeof raw !== 'string' || raw.length > 20_000) return null;
    try {
        const value = JSON.parse(raw);
        if (value.version !== 1 || value.scope !== scope || !Number.isFinite(value.updatedAt) || value.updatedAt > now + MINUTE || value.updatedAt < now - LESSON_BOARD_MAX_AGE) return null;
        return validBoard(value.board, now);
    } catch { return null; }
}

export function eligibleLessonStudents(students, excluded = [], picked = []) {
    const seen = new Set(), omitted = new Set([...excluded, ...picked]);
    return (Array.isArray(students) ? students : []).filter(student => {
        const id = student?.userId ?? student?.user_id;
        if (!id || typeof student.name !== 'string' || !student.name.trim() || seen.has(id)) return false;
        seen.add(id);
        return !omitted.has(id);
    });
}

export function pickLessonStudent(students, excluded, picked, random = Math.random) {
    const candidates = eligibleLessonStudents(students, excluded, picked);
    if (!candidates.length) return null;
    const sample = Number(random());
    const index = Number.isFinite(sample) ? Math.min(candidates.length - 1, Math.max(0, Math.floor(sample * candidates.length))) : 0;
    return candidates[index];
}
