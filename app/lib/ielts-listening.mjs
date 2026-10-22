import { IELTS_LISTENING_UNIT, listeningQuestionId } from '../../content/ielts-listening-practice.mjs';

export function parseListeningBank(set, rows) {
    if (!Array.isArray(rows) || rows.length !== set.questions.length) throw new Error('Some listening questions are unavailable. Please retry later.');
    const saved = new Map(rows.map(row => [row.id, row]));
    return set.questions.map(source => {
        const row = saved.get(listeningQuestionId(set.key, source.key));
        if (!row || row.unit_id !== IELTS_LISTENING_UNIT || typeof row.question !== 'string' || typeof row.answer !== 'string') throw new Error('A published listening question is unavailable.');
        const body = row.question.split(/\r?\n\s*\r?\n/).slice(1).join('\n\n').trim();
        const key = row.answer.match(/^Answer:\s*([^\r\n]+)\r?\n\s*\r?\n([\s\S]+)$/i);
        if (!body || body.length > 5000 || !key || key[2].length < 10 || key[2].length > 5000) throw new Error('A listening question needs an administrator format check.');
        const answers = key[1].split('|').map(answer => answer.trim()).filter(Boolean);
        let prompt = body, options;
        if (set.type === 'choice') {
            const match = body.match(/^([\s\S]+)\nA\. (.+)\nB\. (.+)\nC\. (.+)$/);
            if (!match || answers.length !== 1 || !/^[a-c]$/i.test(answers[0])) throw new Error('A choice question needs an administrator format check.');
            prompt = match[1]; options = match.slice(2);
        } else if (set.type === 'map' && (answers.length !== 1 || !/^[a-f]$/i.test(answers[0]))) throw new Error('A map question needs an administrator format check.');
        if (answers.length < 1 || answers.length > 8 || answers.some(answer => answer.length > 80)) throw new Error('A listening answer needs an administrator format check.');
        return { key: source.key, prompt, options, answers, explanation: key[2] };
    });
}

export async function loadListeningBank(db, set, signal) {
    const { data, error } = await db.from('prep_questions').select('id,unit_id,question,answer').in('id', set.questions.map(question => listeningQuestionId(set.key, question.key))).abortSignal(signal);
    if (signal?.aborted) throw new Error('Listening request cancelled.');
    if (error) throw new Error('Listening questions could not be loaded. Check your connection and retry.');
    return parseListeningBank(set, data);
}

export function normaliseListeningAnswer(value) {
    return String(value || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
}
export const scoreListening = (questions, answers) => questions.map(question => ({ key: question.key,
    correct: question.answers.some(answer => normaliseListeningAnswer(answer) === normaliseListeningAnswer(answers[question.key])),
    response: String(answers[question.key] || '').trim() }));
export const listeningRemaining = (deadline, now = Date.now()) => Math.max(0, Math.ceil((deadline - now) / 1000));
export const listeningClock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

// Event handlers and React state updaters both consult this wall-clock guard.
// A delayed timer/render must never extend the accepted-answer window.
export function listeningActionAllowed({ mode, phase, deadline, audioPlaying = false, now = Date.now() }, action = 'answer') {
    if (mode === 'study') return phase === 'ready';
    if (mode !== 'exam' || !Number.isFinite(deadline) || deadline <= now) return false;
    if (action === 'finish') return phase === 'review';
    return phase === 'review' || phase === 'playing' && audioPlaying;
}
export function listeningDeadlineExpired({ mode, phase, deadline, now = Date.now() }) {
    return mode === 'exam' && ['playing', 'review'].includes(phase) && Number.isFinite(deadline) && deadline > 0 && now >= deadline;
}
export function updateListeningAnswer(previous, key, value, context) {
    if (!listeningActionAllowed(context) || typeof key !== 'string' || typeof value !== 'string' || value.length > 80) return previous;
    return { ...previous, [key]: value };
}
