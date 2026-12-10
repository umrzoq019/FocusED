import { mockAnswerCorrect } from './mock-exam.mjs';

const day = 86400000;
const intervals = [1, 3, 7, 14, 30];
const reviewKinds = { math: 'SAT Math', rw: 'SAT Reading and Writing', reading: 'IELTS Reading', listening: 'IELTS Listening', topic: 'Topic practice' };
const maxRows = 250;
export const recallStorageKey = actor => 'focused:practice-recall:v1:' + encodeURIComponent(actor);
const trim = value => String(value ?? '').trim().slice(0, 5000);

export function readPracticeRecall(storage, actor) {
    if (!actor || actor === 'guest') return [];
    try {
        const rows = JSON.parse(storage.getItem(recallStorageKey(actor)));
        return Array.isArray(rows) ? rows.filter(row => row && Object.hasOwn(reviewKinds, row.kind) &&
            typeof row.id === 'string' && typeof row.question === 'string' && typeof row.solution === 'string' &&
            Number.isFinite(row.dueAt) && Number.isInteger(row.stage)).slice(0, maxRows) : [];
    } catch { return []; }
}

export function recordPracticeRecall(storage, actor, items, now = Date.now()) {
    if (!actor || actor === 'guest' || !items.length) return false;
    const saved = new Map(readPracticeRecall(storage, actor).map(row => [row.id, row]));
    let updated = false;
    for (const item of items) {
        if (!Object.hasOwn(reviewKinds, item.kind) || !trim(item.question) || !trim(item.solution) || !item.questionId) continue;
        const id = [item.kind, item.unitId || '', item.questionId].join(':');
        if (saved.get(id)?.lastWrongAt >= now) continue;
        saved.set(id, {
            id, questionId: trim(item.questionId), kind: item.kind, subject: trim(item.subject || reviewKinds[item.kind]), domain: trim(item.domain),
            unitId: trim(item.unitId), question: trim(item.question), answer: trim(item.answer), solution: trim(item.solution),
            stage: 0, dueAt: now, lastWrongAt: now,
        });
        updated = true;
    }
    if (!updated) return false;
    try {
        storage.setItem(recallStorageKey(actor), JSON.stringify([...saved.values()].sort((a, b) => b.lastWrongAt - a.lastWrongAt).slice(0, maxRows)));
        return true;
    } catch { return false; }
}

export function wrongMockItems(exam, answers) {
    return exam.questions.flatMap(question => {
        const answer = answers[question.id];
        if (!trim(answer) || mockAnswerCorrect(question, answer) !== false) return [];
        return [{
            kind: exam.kind, unitId: exam.unitId, questionId: question.id, domain: question.domain,
            question: [exam.passages?.find(passage => passage.id === question.passageId)?.paragraphs.map(paragraph => paragraph.text).join('\n\n'), question.prompt].filter(Boolean).join('\n\n'),
            answer, solution: question.answers[0] + '\n\n' + question.explanation,
        }];
    });
}

export function ratePracticeRecall(storage, actor, id, recalled, now = Date.now()) {
    const rows = readPracticeRecall(storage, actor);
    const item = rows.find(row => row.id === id);
    if (!item || item.dueAt > now) return rows;
    const index = Math.max(0, Math.min(item.stage, intervals.length - 1));
    item.stage = recalled ? Math.min(index + 1, intervals.length - 1) : 0;
    item.dueAt = now + (recalled ? intervals[index] * day : 10 * 60000);
    try { storage.setItem(recallStorageKey(actor), JSON.stringify(rows)); } catch {}
    return rows;
}

export function practiceRecallHref(item) {
    if (item.kind === 'listening') return '/mock-exams/ielts-listening';
    if (item.unitId) return '/mock-exams/topic?unit=' + encodeURIComponent(item.unitId) + '&drill=5';
    const { kind, domain } = item;
    return kind !== 'topic' && domain ? '/mock-exams/recall/' + kind + '/' + encodeURIComponent(domain) +
        (item.questionId ? '?after=' + encodeURIComponent(item.questionId) : '') : null;
}
