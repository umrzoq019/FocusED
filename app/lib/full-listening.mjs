const DAY = 24 * 60 * 60 * 1000;
const record = value => value && typeof value === 'object' && !Array.isArray(value);
export const fullListeningStorageKey = (actor, slug = 'ielts-listening-full-1') => actor ? `focused.full-listening.v1:${encodeURIComponent(actor)}:${encodeURIComponent(slug)}` : null;
export const fullListeningClock = seconds => `${Math.floor(Math.max(0, seconds) / 60)}:${String(Math.floor(Math.max(0, seconds)) % 60).padStart(2, '0')}`;
export const normaliseFullListeningAnswer = value => String(value || '').normalize('NFKC').trim().toLowerCase().replace(/[.!?]+$/, '').replace(/\s+/g, ' ');
export const fullListeningQuestionsFor = exam => exam.parts.flatMap(part => part.questions);
export function fullListeningResult(exam, answers = {}) {
    const items = fullListeningQuestionsFor(exam).map(question => ({ id: question.id, number: question.number, answered: Boolean(normaliseFullListeningAnswer(answers[question.id])), correct: question.answers.some(answer => normaliseFullListeningAnswer(answer) === normaliseFullListeningAnswer(answers[question.id])) }));
    return { items, total: items.length, answered: items.filter(item => item.answered).length, correct: items.filter(item => item.correct).length };
}
export function fullListeningRevision(exam) {
    const text = JSON.stringify(exam); let hash = 2166136261;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
    return `${exam.version}:${text.length}:${(hash >>> 0).toString(16)}`;
}
export function createFullListeningAttempt(mode = 'exam') {
    if (!['exam', 'study'].includes(mode)) throw new Error('Choose exam or study mode.');
    return { mode, phase: mode === 'study' ? 'study' : 'ready', answers: {}, flags: {}, notes: {}, part: 0, startedAt: null, deadline: null, audioSeconds: null, heardFull: false };
}
export function interruptFullListeningAttempt(attempt, message = 'The recording was interrupted. Your responses are retained; restart for a complete once-only attempt.') {
    if (attempt?.mode !== 'exam' || !['starting', 'playing', 'checking'].includes(attempt.phase)) return attempt;
    return { ...attempt, phase: 'interrupted', interruption: String(message).slice(0, 600) };
}
export function finishFullListeningChecking(attempt, now = Date.now()) {
    const current = tickFullListeningAttempt(attempt, now);
    if (current.mode === 'study' && ['study', 'study-review'].includes(current.phase)) return { ...current, phase: 'study-review' };
    if (current.mode !== 'exam' || current.phase !== 'checking' || !current.heardFull) return current;
    return { ...current, phase: 'finished', endedAt: Math.min(now, current.deadline) };
}
export function startFullListeningAttempt(attempt, duration, now = Date.now()) {
    if (attempt.mode !== 'exam' || attempt.phase !== 'starting' || !Number.isFinite(duration) || duration < 1500 || duration > 2400) return attempt;
    return { ...attempt, phase: 'playing', startedAt: now, deadline: now + Math.ceil(duration * 1000) + 120000, audioSeconds: duration, heardFull: false };
}
export function fullListeningCanAnswer(attempt, now = Date.now()) {
    return attempt?.mode === 'study' && ['study', 'study-review'].includes(attempt.phase) || attempt?.mode === 'exam' && ['playing', 'checking'].includes(attempt.phase) && Number.isFinite(attempt.deadline) && now < attempt.deadline;
}
export function tickFullListeningAttempt(attempt, now = Date.now()) {
    if (attempt?.mode !== 'exam' || !['playing', 'checking'].includes(attempt.phase) || now < attempt.deadline) return attempt;
    return attempt.heardFull ? { ...attempt, phase: 'finished', endedAt: attempt.deadline } : { ...attempt, phase: 'interrupted', interruption: 'The recording did not finish within the original time. Your responses are retained; restart for a complete once-only attempt.' };
}
export function endFullListeningAudio(attempt, now = Date.now()) {
    if (attempt?.mode !== 'exam' || attempt.phase !== 'playing') return attempt;
    // An early DOM/media event cannot manufacture a complete recording or grant
    // extra checking time. The original wall-clock allocation remains fixed.
    const expectedEnd = attempt.startedAt + Math.ceil(attempt.audioSeconds * 1000);
    if (now + 1500 < expectedEnd) return { ...attempt, phase: 'interrupted', interruption: 'The recording ended before its expected length. Your responses are retained; restart for a complete recording.' };
    return tickFullListeningAttempt({ ...attempt, phase: 'checking', heardFull: true }, now);
}
export function updateFullListeningAnswer(attempt, id, value, exam, now = Date.now()) {
    const current = tickFullListeningAttempt(attempt, now);
    if (!fullListeningCanAnswer(current, now) || typeof value !== 'string' || value.length > 100) return current;
    const question = fullListeningQuestionsFor(exam).find(item => item.id === id);
    if (!question || question.type !== 'text' && value && !question.answers.concat((question.options || []).map((_, i) => String.fromCharCode(65 + i))).includes(value)) return current;
    return { ...current, answers: { ...current.answers, [id]: value } };
}
export function saveFullListeningAttempt(exam, attempt, now = Date.now(), revision = fullListeningRevision(exam)) {
    return JSON.stringify({ version: 1, revision, savedAt: now, attempt });
}
export function restoreFullListeningAttempt(raw, exam, now = Date.now()) {
    try {
        if (typeof raw !== 'string' || raw.length > 100000) return null;
        const saved = JSON.parse(raw), value = saved.attempt;
        if (saved.version !== 1 || saved.revision !== fullListeningRevision(exam) || !Number.isFinite(saved.savedAt) || saved.savedAt > now + 1000 || now - saved.savedAt > DAY || !record(value)) return null;
        if (!['exam', 'study'].includes(value.mode) || !['ready', 'starting', 'playing', 'checking', 'finished', 'interrupted', 'study', 'study-review'].includes(value.phase) || !Number.isInteger(value.part) || value.part < 0 || value.part >= exam.parts.length || !record(value.answers) || !record(value.flags) || !record(value.notes)) return null;
        const answers = [], flags = [], notes = [];
        for (const question of fullListeningQuestionsFor(exam)) {
            if (Object.hasOwn(value.answers, question.id)) { const answer = value.answers[question.id]; if (typeof answer !== 'string' || answer.length > 100 || question.type !== 'text' && answer && !['A','B','C','D','E','F'].slice(0, question.options.length).includes(answer)) return null; answers.push([question.id, answer]); }
            if (Object.hasOwn(value.flags, question.id)) { if (typeof value.flags[question.id] !== 'boolean') return null; flags.push([question.id, value.flags[question.id]]); }
        }
        for (const part of exam.parts) if (Object.hasOwn(value.notes, part.id)) { if (typeof value.notes[part.id] !== 'string' || value.notes[part.id].length > 4000) return null; notes.push([part.id, value.notes[part.id]]); }
        const attempt = { ...createFullListeningAttempt(value.mode), phase: value.phase, part: value.part, answers: Object.fromEntries(answers), flags: Object.fromEntries(flags), notes: Object.fromEntries(notes) };
        if (value.mode === 'study') { if (!['study', 'study-review'].includes(value.phase)) return null; return attempt; }
        const hasStarted = value.startedAt !== null;
        if (['playing', 'checking', 'finished'].includes(value.phase) || value.phase === 'interrupted' && hasStarted) {
            if (!Number.isSafeInteger(value.startedAt) || value.startedAt < 0 || value.startedAt > saved.savedAt || !Number.isFinite(value.audioSeconds) || value.audioSeconds < 1500 || value.audioSeconds > 2400 || value.deadline !== value.startedAt + Math.ceil(value.audioSeconds * 1000) + 120000) return null;
            Object.assign(attempt, { startedAt: value.startedAt, deadline: value.deadline, audioSeconds: value.audioSeconds, heardFull: value.heardFull === true });
        }
        if (value.phase === 'interrupted' && !hasStarted && (value.deadline !== null || value.audioSeconds !== null || value.heardFull !== false)) return null;
        if (['starting', 'playing'].includes(value.phase)) return { ...attempt, phase: 'interrupted', interruption: 'The page was refreshed during listening. Your responses were recovered, but an uninterrupted once-only attempt must be restarted.' };
        if (value.phase === 'checking' && !attempt.heardFull || value.phase === 'finished' && !attempt.heardFull) return null;
        const expectedEnd = attempt.startedAt + Math.ceil(attempt.audioSeconds * 1000);
        if (['checking', 'finished'].includes(value.phase) && now + 1500 < expectedEnd) return null;
        if (value.phase === 'finished') {
            if (!Number.isSafeInteger(value.endedAt) || value.endedAt + 1500 < expectedEnd || value.endedAt > now + 1000 || value.endedAt > attempt.deadline) return null;
            attempt.endedAt = value.endedAt;
        }
        if (value.phase === 'interrupted') attempt.interruption = 'Recovered an interrupted listening attempt. Your responses are retained; restart or use study mode.';
        return tickFullListeningAttempt(attempt, now);
    } catch { return null; }
}
