import { AI_COSTS } from './ai-costs.mjs';
import { findWritingMock, writingRubric } from '../../content/ielts-writing-mocks.mjs';

export class WritingError extends Error { constructor(message, status = 400) { super(message); this.name = 'WritingError'; this.status = status; } }
export const writingWordCount = text => (String(text || '').match(/[\p{L}\p{N}]+(?:[’'\-][\p{L}\p{N}]+)*/gu) || []).length;
export const writingRevision = mock => JSON.stringify([mock.id, mock.minutes, mock.task1.prompt, mock.task1.visual, mock.task2.prompt]);
export const writingStorageKey = (actor, mock) => actor ? `focused.ielts-writing.v1:${encodeURIComponent(actor)}:${mock.id}` : null;
export const writingFeedbackStorageKey = (actor, mock) => actor && actor !== 'guest' ? `focused.ielts-writing-feedback.v1:${encodeURIComponent(actor)}:${mock.id}` : null;
export const writingGuestTransferKey = mock => `focused.ielts-writing-handoff.v1:${mock.id}`;
export const writingSeconds = (attempt, now = Date.now()) => attempt?.mode === 'timed' ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : null;
export function newWritingAttempt(mock, mode, now = Date.now()) {
    if (!['timed', 'untimed'].includes(mode)) throw new WritingError('Choose timed or untimed writing.');
    return { mode, startedAt: now, deadline: mode === 'timed' ? now + mock.minutes * 60000 : null, submittedAt: null, task1: '', task2: '', activeTask: 'task1' };
}
export function settleWritingAttempt(attempt, now = Date.now()) {
    if (!attempt) return attempt;
    return attempt.submittedAt === null && attempt.mode === 'timed' && now >= attempt.deadline ? { ...attempt, submittedAt: attempt.deadline } : attempt;
}
export function changeWritingAttempt(attempt, change, now = Date.now()) {
    if (!attempt || attempt.submittedAt !== null) return attempt;
    const current = settleWritingAttempt(attempt, now);
    return current.submittedAt !== null ? current : change(current);
}
export function saveWritingAttempt(mock, attempt, now = Date.now()) { return JSON.stringify({ version: 1, revision: writingRevision(mock), savedAt: now, attempt }); }
export function restoreWritingAttempt(raw, mock, now = Date.now()) {
    try {
        if (typeof raw !== 'string' || raw.length > 100_000) return null;
        const saved = JSON.parse(raw), a = saved.attempt;
        if (saved.version !== 1 || saved.revision !== writingRevision(mock) || !Number.isSafeInteger(saved.savedAt) || saved.savedAt > now + 1000 || now - saved.savedAt > 86400000 || !a || !['timed', 'untimed'].includes(a.mode) || !['task1', 'task2'].includes(a.activeTask)) return null;
        if (!Number.isSafeInteger(a.startedAt) || a.startedAt < 0 || a.startedAt > saved.savedAt || a.deadline !== (a.mode === 'timed' ? a.startedAt + mock.minutes * 60000 : null)) return null;
        if (a.submittedAt !== null && (!Number.isSafeInteger(a.submittedAt) || a.submittedAt < a.startedAt || a.submittedAt > now + 1000)) return null;
        if (typeof a.task1 !== 'string' || a.task1.length > 10000 || typeof a.task2 !== 'string' || a.task2.length > 16000) return null;
        return settleWritingAttempt({ mode: a.mode, startedAt: a.startedAt, deadline: a.deadline, submittedAt: a.submittedAt, task1: a.task1, task2: a.task2, activeTask: a.activeTask }, now);
    } catch { return null; }
}
// Created only by the guest's explicit sign-in action. A signed-in learner must
// confirm the import; account drafts and feedback are never transferred.
export function saveGuestWritingTransfer(mock, attempt, now = Date.now()) {
    return JSON.stringify({ version: 1, source: 'guest', setId: mock.id, createdAt: now, draft: saveWritingAttempt(mock, attempt, now) });
}
export function restoreGuestWritingTransfer(raw, mock, now = Date.now()) {
    try {
        if (typeof raw !== 'string' || raw.length > 110_000) return null;
        const value = JSON.parse(raw);
        if (value.version !== 1 || value.source !== 'guest' || value.setId !== mock.id || !Number.isSafeInteger(value.createdAt) || value.createdAt > now + 1000 || now - value.createdAt > 600_000) return null;
        return restoreWritingAttempt(value.draft, mock, now);
    } catch { return null; }
}
export function readWritingSubmission(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).some(key => !['setId', 'task1', 'task2'].includes(key))) throw new WritingError('Provide a writing paper and its two responses.');
    const mock = typeof body.setId === 'string' && findWritingMock(body.setId);
    if (!mock) throw new WritingError('Choose an available FocusED writing paper.', 404);
    const answers = {};
    for (const [id, max] of [['task1', 10000], ['task2', 16000]]) {
        if (typeof body[id] !== 'string' || body[id].length > max) throw new WritingError(`Keep ${id === 'task1' ? 'Task 1' : 'Task 2'} within ${max.toLocaleString('en-US')} characters.`);
        answers[id] = body[id].trim();
        if (writingWordCount(answers[id]) < mock[id].minimumWords) throw new WritingError(`Write at least ${mock[id].minimumWords} words for ${id === 'task1' ? 'Task 1' : 'Task 2'} before requesting an estimate. You can use the self-check rubric with an unfinished response.`);
    }
    return { mock, answers };
}
const boundedText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const roundedBand = value => Math.round(value * 2) / 2;
const range = value => [Math.max(0, value - .5), Math.min(9, value + .5)];
export function normalizeWritingFeedback(data, answers) {
    if (!data || typeof data !== 'object' || typeof data.assessable !== 'boolean') throw new WritingError('The writing feedback was incomplete. No estimate was accepted.', 502);
    if (!data.assessable) throw new WritingError('An estimate could not be supported from these responses. ' + (boundedText(data.reason, 500) ? data.reason.trim() : 'Use the self-check rubric and ask a teacher to review the work.'), 422);
    if (!Array.isArray(data.tasks) || data.tasks.length !== 2 || !boundedText(data.overallFeedback, 2000)) throw new WritingError('The writing feedback was incomplete. No estimate was accepted.', 502);
    const tasks = ['task1', 'task2'].map(id => {
        const candidates = data.tasks.filter(task => task?.taskId === id), task = candidates[0];
        if (candidates.length !== 1 || !Array.isArray(task.criteria) || task.criteria.length !== 4 || !boundedText(task.summary, 1600) || !Array.isArray(task.nextSteps) || task.nextSteps.length < 1 || task.nextSteps.length > 4 || task.nextSteps.some(step => !boundedText(step, 600))) throw new WritingError('Each task needs four supported criteria and clear next steps. No estimate was accepted.', 502);
        const criteria = writingRubric.map(criterion => {
            const matches = task.criteria.filter(row => row?.id === criterion.id), row = matches[0];
            if (matches.length !== 1 || !Number.isFinite(row.band) || row.band < 0 || row.band > 9 || !Number.isInteger(row.band * 2) || !boundedText(row.feedback, 1600) || !boundedText(row.evidence, 400) || !answers[id].includes(row.evidence)) throw new WritingError('A criterion score or quoted student evidence was invalid. No estimate was accepted.', 502);
            return { id: criterion.id, label: criterion.id === 'task' ? id === 'task1' ? 'Task achievement' : 'Task response' : criterion.label, band: row.band, feedback: row.feedback.trim(), evidence: row.evidence };
        });
        const mean = criteria.reduce((sum, row) => sum + row.band, 0) / 4;
        return { taskId: id, criteria, mean, estimateRange: range(roundedBand(mean)), summary: task.summary.trim(), nextSteps: task.nextSteps.map(step => step.trim()) };
    });
    const midpoint = roundedBand((tasks[0].mean + 2 * tasks[1].mean) / 3);
    return { provisional: true, estimateRange: range(midpoint), tasks: tasks.map(({ mean, ...task }) => task), overallFeedback: data.overallFeedback.trim(), notice: 'Unofficial AI estimate for study. This is not an IELTS result or examiner judgement; a qualified teacher may assess it differently. Task 2 is weighted twice as heavily as Task 1.' };
}

export function readWritingFeedbackResponse(data, mock, answers) {
    if (!data || data.provisional !== true || data.setId !== mock.id) throw new WritingError('The feedback did not match this paper. Your responses are preserved.', 502);
    const result = normalizeWritingFeedback({ assessable: true, tasks: data.tasks, overallFeedback: data.overallFeedback }, answers);
    return { ...result, setId: mock.id, creditCost: AI_COSTS.writing, allowance: 'checker', ...(boundedText(data.allowanceWarning, 500) ? { allowanceWarning: data.allowanceWarning } : {}) };
}

// Paid feedback is recoverable only for the same paper revision and exact
// submitted responses. This browser-only cache never triggers another request.
export function saveWritingFeedback(actor, mock, answers, feedback, now = Date.now()) {
    if (!actor || actor === 'guest') throw new WritingError('Sign in to retain feedback in this tab.');
    const value = readWritingFeedbackResponse(feedback, mock, answers);
    const raw = JSON.stringify({ version: 1, actor, revision: writingRevision(mock), savedAt: now, answers: { task1: answers.task1, task2: answers.task2 }, feedback: value });
    if (raw.length > 150_000) throw new WritingError('Copy this feedback before leaving the tab.');
    return raw;
}
export function restoreWritingFeedback(raw, actor, mock, answers, now = Date.now()) {
    try {
        if (!actor || actor === 'guest' || typeof raw !== 'string' || raw.length > 150_000) return null;
        const value = JSON.parse(raw);
        if (value.version !== 1 || value.actor !== actor || value.revision !== writingRevision(mock) || !Number.isSafeInteger(value.savedAt) || value.savedAt < 0 || value.savedAt > now + 1000 || now - value.savedAt > 86_400_000 || value.answers?.task1 !== answers.task1 || value.answers?.task2 !== answers.task2) return null;
        return readWritingFeedbackResponse(value.feedback, mock, answers);
    } catch { return null; }
}

const text = { type: 'string' };
export const writingFeedbackSchema = { type: 'object', additionalProperties: false, required: ['assessable', 'reason', 'tasks', 'overallFeedback'], properties: {
    assessable: { type: 'boolean' }, reason: text, overallFeedback: text,
    tasks: { type: 'array', maxItems: 2, items: { type: 'object', additionalProperties: false, required: ['taskId', 'criteria', 'summary', 'nextSteps'], properties: { taskId: { type: 'string', enum: ['task1', 'task2'] }, summary: text, nextSteps: { type: 'array', maxItems: 4, items: text }, criteria: { type: 'array', maxItems: 4, items: { type: 'object', additionalProperties: false, required: ['id', 'band', 'feedback', 'evidence'], properties: { id: { type: 'string', enum: ['task', 'coherence', 'lexical', 'grammar'] }, band: { type: 'number', minimum: 0, maximum: 9 }, feedback: text, evidence: text } } } } } },
} };
