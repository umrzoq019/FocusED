// A private list of the SAT questions a person got wrong, so they can be retaken.
// A question joins the list when it is answered wrongly or left blank, and leaves it the next time it is answered correctly.
// Saved in this browser only, per account. Only questions that exist in the fixed practice modules can be retaken.

const PREFIX = 'focused:mistakes:v1:';
export const MAX_SAVED = 80;
export const REVIEW_SIZE = 8;
export const MIN_FOR_PLAN = 4;
const KINDS = ['math', 'rw'];
const TITLE = { math: 'Math', rw: 'Reading and Writing' };
const validActor = value => typeof value === 'string' && value.length > 0 && value.length <= 80 && !value.includes(':');
export const mistakesKey = actor => PREFIX + actor;
export const SECTION_PARAM = Object.freeze({ math: 'math', rw: 'reading-writing' });
export const mistakesHref = kind => '/mock-exams/mistakes/' + SECTION_PARAM[kind];
export const mistakesSlug = kind => 'sat-mistakes-' + kind;
export const mistakesKindOf = section => KINDS.find(kind => SECTION_PARAM[kind] === section) || null;

/** Keep only well-formed items, one per question, newest first, at most MAX_SAVED. */
export function normalizeMistakes(value) {
    const items = Array.isArray(value) ? value : [];
    const seen = new Set(), clean = [];
    for (const item of items) {
        if (!item || typeof item !== 'object') continue;
        const q = typeof item.q === 'string' ? item.q : '';
        const n = Number(item.n), at = Number(item.at);
        if (!q || q.length > 60 || seen.has(q) || !KINDS.includes(item.k) || !Number.isFinite(at) || !Number.isInteger(n) || n < 1) continue;
        seen.add(q);
        clean.push({ q, k: item.k, d: typeof item.d === 'string' ? item.d.slice(0, 80) : '', n: Math.min(n, 99), at });
    }
    return clean.sort((a, b) => b.at - a.at).slice(0, MAX_SAVED);
}

export function readMistakes(storage, actor) {
    if (!validActor(actor)) return [];
    try { return normalizeMistakes(JSON.parse(storage.getItem(mistakesKey(actor)))); } catch { return []; }
}
const write = (storage, actor, items) => { try { storage.setItem(mistakesKey(actor), JSON.stringify(items)); return true; } catch { return false; } };

/**
 * After a SAT module, drill or review: add each missed question, remove each one answered correctly.
 * Written questions are not marked, so they never join the list. Returns the saved list, or null if nothing could be saved.
 */
export function recordMistakes(storage, actor, exam, isCorrect, now = Date.now()) {
    if (!validActor(actor) || !KINDS.includes(exam?.kind)) return null;
    const byId = new Map(readMistakes(storage, actor).map(item => [item.q, item]));
    for (const question of exam.questions || []) {
        if (!question?.id || question.type === 'written') continue;
        const existing = byId.get(question.id);
        if (isCorrect(question)) { byId.delete(question.id); continue; }
        byId.set(question.id, { q: question.id, k: exam.kind, d: question.domain || '', n: Math.min(99, (existing?.n || 0) + 1), at: now });
    }
    const items = normalizeMistakes([...byId.values()]);
    return write(storage, actor, items) ? items : null;
}

export function clearMistakes(storage, actor) {
    if (!validActor(actor)) return false;
    try { storage.removeItem(mistakesKey(actor)); return true; } catch { return false; }
}
export function countMistakes(storage, actor) { return readMistakes(storage, actor).length; }

const sectionExams = (exams, kind) => exams.filter(exam => exam.kind === kind);

/** Saved items that still exist in the practice modules, most-missed first, oldest first within a tie (so older ones come back round). */
export function resolveMistakes(exams, items, kind) {
    const pool = new Map();
    for (const exam of sectionExams(exams, kind)) for (const question of exam.questions) if (!pool.has(question.id)) pool.set(question.id, { exam, question });
    return items.filter(item => item.k === kind && pool.has(item.q)).map(item => ({ item, ...pool.get(item.q) })).sort((a, b) => b.item.n - a.item.n || a.item.at - b.item.at);
}
export function mistakeCounts(exams, items) {
    return Object.fromEntries(KINDS.map(kind => [kind, resolveMistakes(exams, items, kind).length]));
}

/** A practice set made of the person's own missed questions for one section, or null when there are none. */
export function buildMistakeReview(exams, items, kind, size = REVIEW_SIZE) {
    if (!KINDS.includes(kind)) return null;
    const chosen = resolveMistakes(exams, items, kind).slice(0, Math.max(1, size));
    if (!chosen.length) return null;
    const passages = [], seen = new Set();
    for (const { exam, question } of chosen) {
        if (!question.passageId || seen.has(question.passageId)) continue;
        const passage = (exam.passages || []).find(entry => entry.id === question.passageId);
        if (passage) { passages.push(passage); seen.add(passage.id); }
    }
    const count = chosen.length;
    return {
        slug: mistakesSlug(kind),
        title: `SAT ${TITLE[kind]} mistakes review`,
        qualification: 'Digital SAT', kind,
        minutes: Math.max(10, Math.round(count * (kind === 'math' ? 1.6 : 1.2))),
        description: `${count} question${count === 1 ? '' : 's'} you missed or left blank before, the most-missed first. A question leaves this list when you answer it correctly.`,
        scope: 'A review of your own saved mistakes from the FocusED practice modules. It is not a full module, not adaptive, and not an official College Board test.',
        instructions: [
            'Choose one answer for multiple-choice questions. For numeric responses, enter an integer, decimal or fraction, such as 3/5. Do not enter units.',
            kind === 'math' ? 'You may use a calculator throughout. Have it and scratch paper ready.' : 'Read each passage carefully before choosing an answer.',
            'Untimed practice is a good way to learn from your mistakes. Timed mode uses the suggested time.',
            'Answers and explanations appear after you submit.',
        ],
        passages,
        questions: chosen.map(({ question }) => question),
    };
}
