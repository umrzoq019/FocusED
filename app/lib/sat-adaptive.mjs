import { mockAnswerCorrect } from './mock-exam.mjs';
import { mockExamRevision } from './mock-attempt-storage.mjs';

export const SAT_ADAPTIVE_STEPS = Object.freeze([
    { kind: 'rw', module: 1, minutes: 32, count: 27 },
    { kind: 'rw', module: 2, minutes: 32, count: 27 },
    { kind: 'math', module: 1, minutes: 35, count: 22 },
    { kind: 'math', module: 2, minutes: 35, count: 22 },
]);
export const SAT_BREAK_MS = 10 * 60000;
const levels = { easy: -1, medium: 0, hard: 1 };

// Editorial difficulty labels for the original Math bank. Reading and Writing
// already carries item-level difficulty in the source files.
const mathBands = {
    sm2: { easy: [1, 2, 4, 5, 9, 15, 17], hard: [8, 19, 21, 22] },
    sm3: { easy: [1, 2, 8, 9, 15, 16, 21], hard: [6, 12, 14, 18, 20, 22] },
    sm4: { easy: [1, 3, 6, 8, 15, 18, 19], hard: [5, 13, 14, 16, 20, 22] },
    sm5: { easy: [1, 3, 10, 13, 15, 17, 19], hard: [5, 6, 9, 12, 14, 16, 22] },
};

function difficulty(question) {
    if (Object.hasOwn(levels, question.difficulty)) return question.difficulty;
    const [bank, item] = question.id.split('-');
    const band = mathBands[bank];
    if (band?.easy.includes(Number(item))) return 'easy';
    if (band?.hard.includes(Number(item))) return 'hard';
    return 'medium';
}

function distinct(rows, taken = []) {
    const keyOf = ({ question }) => question.passageId || question.prompt.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
    const seen = new Set(taken.map(keyOf));
    return rows.filter(row => {
        const key = keyOf(row);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

export function buildAdaptiveSat(exams) {
    const forms = {};
    for (const kind of ['rw', 'math']) {
        const baseSlug = kind === 'rw' ? 'sat-rw-module-2' : 'sat-math-module-3';
        const baseline = exams.find(exam => exam.slug === baseSlug);
        const rowsFor = exam => exam.questions.map(question => ({ question: { ...question, difficulty: difficulty(question) }, exam }));
        const first = rowsFor(baseline);
        const pool = distinct(exams.filter(exam => exam.kind === kind && exam.slug !== baseSlug).flatMap(rowsFor), first);
        const pick = direction => {
            const remaining = new Set(pool.map(row => row.question.id));
            const preferences = direction === 'stretch' ? ['hard', 'medium', 'hard', 'easy', 'medium'] : ['easy', 'medium', 'easy', 'hard', 'medium'];
            const counts = {};
            return first.map(({ question }) => {
                const index = counts[question.domain] || 0;
                counts[question.domain] = index + 1;
                const target = levels[preferences[index % preferences.length]];
                const candidates = pool.filter(row => row.question.domain === question.domain && remaining.has(row.question.id));
                const formatMatches = candidates.filter(row => row.question.type === question.type);
                const choice = (formatMatches.length ? formatMatches : candidates).sort((a, b) =>
                    Math.abs(levels[a.question.difficulty] - target) - Math.abs(levels[b.question.difficulty] - target))[0];
                if (!choice) throw new Error('Adaptive question pool is missing ' + question.domain);
                remaining.delete(choice.question.id);
                return choice;
            });
        };
        const form = (rows, module, variant) => ({
            ...baseline,
            slug: 'sat-full-' + kind + '-' + module + '-' + variant,
            title: (kind === 'rw' ? 'Reading and Writing' : 'Math') + ' · Module ' + module,
            scope: 'Original FocusED questions in a practice simulation.',
            originHref: '/mock-exams/sat', originLabel: 'SAT practice',
            passages: rows.flatMap(({ exam, question }) => (exam.passages || []).filter(passage => passage.id === question.passageId)),
            questions: rows.map(row => row.question),
        });
        forms[kind] = { first: form(first, 1, 'mixed'), foundation: form(pick('foundation'), 2, 'foundation'), stretch: form(pick('stretch'), 2, 'stretch') };
    }
    return forms;
}

// FocusED threshold, chosen for practice. College Board's routing cutoffs are
// not public and these original items have no official calibration.
const secondModule = result => result?.correct / result?.total >= 0.72 ? 'stretch' : 'foundation';
export function adaptiveModule(forms, step, completed) {
    const position = SAT_ADAPTIVE_STEPS[step];
    return position && forms[position.kind][position.module === 1 ? 'first' : secondModule(completed[step - 1])];
}

export function adaptiveModuleResult(exam, answers) {
    return {
        slug: exam.slug,
        total: exam.questions.length,
        correct: exam.questions.filter(question => mockAnswerCorrect(question, answers[question.id])).length,
        answers: Object.fromEntries(exam.questions.filter(question => typeof answers[question.id] === 'string').map(question => [question.id, answers[question.id].slice(0, 1000)])),
    };
}

export function adaptiveModuleStart(run, step = run.completed.length) {
    if (step === 0) return run.startedAt;
    return run.completed[step - 1].endedAt + (step === 2 ? SAT_BREAK_MS : 0);
}

export function restoreAdaptiveRun(raw, forms, revision, now) {
    const stored = JSON.parse(raw);
    if (!stored || stored.revision !== revision || !/^[\da-f-]{36}$/i.test(stored.id) ||
        !Number.isFinite(stored.startedAt) || stored.startedAt > now || now - stored.startedAt > 86400000 ||
        !Array.isArray(stored.completed) || stored.completed.length > 4) return null;
    const run = { revision, id: stored.id, startedAt: stored.startedAt, completed: [] };
    for (const [step, result] of stored.completed.entries()) {
        const exam = adaptiveModule(forms, step, run.completed);
        const start = adaptiveModuleStart(run, step);
        if (result?.slug !== exam.slug || !result.answers || !Number.isFinite(result.endedAt) ||
            result.endedAt < start || result.endedAt > Math.min(now, start + exam.minutes * 60000)) return null;
        run.completed.push({ ...adaptiveModuleResult(exam, result.answers), endedAt: result.endedAt });
    }
    return run;
}

const scaled = n => Math.min(800, Math.max(200, 10 * Math.round(n / 10)));
export function practiceScoreForSection(modules) {
    // Infer a difficulty-aware practice estimate using one common ability
    // scale. A broad display range reflects the lack of calibration data.
    let theta = 0;
    for (let iteration = 0; iteration < 16; iteration++) {
        let gradient = -0.3 * theta, information = 0.3;
        for (const { exam, answers } of modules) for (const question of exam.questions) {
            const chance = 1 / (1 + Math.exp(levels[question.difficulty] - theta));
            gradient += Number(mockAnswerCorrect(question, answers[question.id])) - chance;
            information += chance * (1 - chance);
        }
        theta += gradient / information;
    }
    const point = scaled(500 + theta * 108);
    return { point, low: scaled(point - 60), high: scaled(point + 60) };
}

export function adaptiveContentRevision(forms) {
    return Object.values(forms).flatMap(variants => Object.values(variants).map(form => [
        mockExamRevision(form), form.questions.map(question => levels[question.difficulty]).join(','),
    ].join(':'))).join(':');
}
