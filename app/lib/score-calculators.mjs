// Score calculators. Pure functions; every rule here is either an official
// rule (IELTS rounding, SAT section ranges, UCAS tariff, YaDI block weights)
// or labelled approximate where the real conversion varies by test.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const finite = value => (typeof value === 'number' ? value : Number(String(value ?? '').trim() || NaN));

/* IELTS ------------------------------------------------------------------ */

export const IELTS_BANDS = Object.freeze(Array.from({ length: 19 }, (_, index) => index / 2));

/** Overall band: mean of the four skills rounded to the nearest half band (.25 rounds up to .5, .75 up to the next band). */
export function ieltsOverall(bands) {
    const values = bands.map(finite);
    if (values.length !== 4 || values.some(value => !Number.isFinite(value) || value < 0 || value > 9 || value * 2 !== Math.round(value * 2))) return null;
    const mean = values.reduce((sum, value) => sum + value, 0) / 4;
    return { mean, overall: Math.floor(mean * 2 + 0.5) / 2 };
}

// Widely published approximate conversions for 40-question papers. Official
// conversions are set per test version, so results are labelled approximate.
const LISTENING = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
const ACADEMIC_READING = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]];
const GENERAL_READING = [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [3, 2], [1, 1], [0, 0]];
export const IELTS_RAW_TABLES = Object.freeze({ listening: LISTENING, academicReading: ACADEMIC_READING, generalReading: GENERAL_READING });

/** Approximate band for a raw score out of 40. */
export function ieltsRawToBand(raw, table = 'listening') {
    const score = finite(raw), rows = IELTS_RAW_TABLES[table];
    if (!rows || !Number.isInteger(score) || score < 0 || score > 40) return null;
    return rows.find(([minimum]) => score >= minimum)[1];
}

/* SAT -------------------------------------------------------------------- */

export function satSectionValid(value) {
    const score = finite(value);
    return Number.isInteger(score) && score >= 200 && score <= 800 && score % 10 === 0;
}

/** Total of the two digital SAT sections (each 200–800 in steps of 10) and the gap to a target. */
export function satTotal(readingWriting, math, target) {
    if (!satSectionValid(readingWriting) || !satSectionValid(math)) return null;
    const total = finite(readingWriting) + finite(math);
    const goal = finite(target);
    const hasGoal = Number.isInteger(goal) && goal >= 400 && goal <= 1600;
    return { total, target: hasGoal ? goal : null, gap: hasGoal ? Math.max(0, goal - total) : null, weaker: finite(readingWriting) === finite(math) ? null : finite(readingWriting) < finite(math) ? 'readingWriting' : 'math' };
}

/* A Level ---------------------------------------------------------------- */

export const A_LEVEL_GRADES = Object.freeze(['A*', 'A', 'B', 'C', 'D', 'E']);
export const AS_LEVEL_GRADES = Object.freeze(['a', 'b', 'c', 'd', 'e']);
// UCAS Tariff points (2017 onward).
export const UCAS_TARIFF = Object.freeze({ 'A*': 56, A: 48, B: 40, C: 32, D: 24, E: 16, a: 20, b: 16, c: 12, d: 10, e: 6 });

export function ucasPoints(grades) {
    const known = grades.filter(grade => Object.hasOwn(UCAS_TARIFF, grade));
    return { points: known.reduce((sum, grade) => sum + UCAS_TARIFF[grade], 0), counted: known.length };
}

/**
 * Combines component marks into a total and grades it against thresholds the
 * student copies from the published grade threshold table for their series.
 * components: [{ mark, max }], thresholds: { 'A*': n, A: n, ... } on the same total.
 */
export function aLevelGrade(components, thresholds = {}) {
    const rows = components.map(row => ({ mark: finite(row.mark), max: finite(row.max) })).filter(row => Number.isFinite(row.max) && row.max > 0);
    if (!rows.length || rows.some(row => !Number.isFinite(row.mark) || row.mark < 0 || row.mark > row.max)) return null;
    const total = rows.reduce((sum, row) => sum + row.mark, 0), max = rows.reduce((sum, row) => sum + row.max, 0);
    const ladder = A_LEVEL_GRADES.map(grade => [grade, finite(thresholds[grade])]).filter(([, value]) => Number.isFinite(value) && value > 0 && value <= max);
    const reached = ladder.find(([, minimum]) => total >= minimum)?.[0];
    // Below the lowest threshold given: only "U" if the E boundary was entered.
    const grade = !ladder.length ? null : reached || (ladder.some(([value]) => value === 'E') ? 'U' : `Below ${ladder.at(-1)[0]}`);
    const next = ladder.length ? [...ladder].reverse().find(([, minimum]) => minimum > total) : null;
    return { total, max, percent: Math.round((total / max) * 1000) / 10, grade, next: next ? { grade: next[0], marksNeeded: next[1] - total } : null };
}

/* YaDI (Yagona Davlat Imtihoni) ----------------------------------------- */

export const YADI_BLOCKS = Object.freeze([
    { key: 'mandatory-native', group: 'mandatory', questions: 10, weight: 1.1 },
    { key: 'mandatory-math', group: 'mandatory', questions: 10, weight: 1.1 },
    { key: 'mandatory-history', group: 'mandatory', questions: 10, weight: 1.1 },
    { key: 'major-1', group: 'major', questions: 30, weight: 3.1 },
    { key: 'major-2', group: 'major', questions: 30, weight: 2.1 },
]);
export const YADI_MAX = Math.round(YADI_BLOCKS.reduce((sum, block) => sum + block.questions * block.weight, 0) * 10) / 10;

/** Points from correct answers per block. Returns null if any count is out of range. */
export function yadiScore(correct) {
    const rows = YADI_BLOCKS.map(block => {
        const count = finite(correct?.[block.key] ?? 0);
        return { ...block, correct: count, points: Math.round(count * block.weight * 10) / 10, max: Math.round(block.questions * block.weight * 10) / 10 };
    });
    if (rows.some(row => !Number.isInteger(row.correct) || row.correct < 0 || row.correct > row.questions)) return null;
    const total = Math.round(rows.reduce((sum, row) => sum + row.points, 0) * 10) / 10;
    return { rows, total, max: YADI_MAX, percent: Math.round((total / YADI_MAX) * 1000) / 10 };
}

export const percentOf = (value, max) => clamp(Math.round((value / max) * 100), 0, 100);
