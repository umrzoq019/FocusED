// A learner's study goal (which exam, when, how long a day) and the three-part plan for today it produces:
// learn one concept, practice, then review. Saved in this browser per account. Pure functions, so the rules are testable.
import { ATLAS_EXAMS, conceptHref, conceptsForExam } from '../../content/knowledge-atlas.mjs';
import { daysUntil, parseTestDate } from './sat-plan.mjs';

export const GOAL_EXAMS = ATLAS_EXAMS.map(exam => exam.id);
export const MINUTE_OPTIONS = [20, 40, 60, 90];
export const DEFAULT_MINUTES = 40;
const PREFIX = 'focused:study-goal:v1:';
const DONE_PREFIX = 'focused:study-today:v1:';
export const goalKey = actor => PREFIX + encodeURIComponent(actor);
export const doneKey = actor => DONE_PREFIX + encodeURIComponent(actor);

/** Where each exam's practice lives. */
export const PRACTICE_HREF = Object.freeze({
    sat: '/mock-exams/sat', ielts: '/mock-exams/ielts', dtm: '/mock-exams/uzbekistan',
    igcse: '/exam-prep/igcse', 'a-level': '/exam-prep/a-level', ap: '/exam-prep/ap', ib: '/exam-prep/ib',
});

/** A clean goal, or null. The date is optional; an invalid one is dropped rather than rejecting the goal. */
export function normalizeGoal(value) {
    if (!value || typeof value !== 'object' || !GOAL_EXAMS.includes(value.exam)) return null;
    const minutes = MINUTE_OPTIONS.includes(Number(value.minutes)) ? Number(value.minutes) : DEFAULT_MINUTES;
    const date = parseTestDate(value.date) === null ? '' : value.date;
    return { exam: value.exam, date, minutes };
}

export function readGoal(storage, actor) {
    try { return normalizeGoal(JSON.parse(storage.getItem(goalKey(actor)))); } catch { return null; }
}
export function saveGoal(storage, actor, value) {
    const goal = normalizeGoal(value);
    if (goal) storage.setItem(goalKey(actor), JSON.stringify(goal));
    return goal;
}
export function clearGoal(storage, actor) { storage.removeItem(goalKey(actor)); }

/** Local calendar date as YYYY-MM-DD. */
export function localDate(now = new Date()) {
    return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

const KEEP_DAYS = 14;
function readHistory(storage, actor) {
    try {
        const row = JSON.parse(storage.getItem(doneKey(actor)));
        if (row && typeof row.days === 'object' && row.days) return row.days;
        if (row?.date && Array.isArray(row.done)) return { [row.date]: row.done };
    } catch { /* unreadable: start again */ }
    return {};
}
const cleanKeys = list => (Array.isArray(list) ? [...new Set(list.filter(key => typeof key === 'string'))] : []);

/** Steps ticked off today; each day starts empty. */
export const readDone = (storage, actor, now = new Date()) => cleanKeys(readHistory(storage, actor)[localDate(now)]);

/** Save today's ticks, keeping the last two weeks so the week strip can show them. */
export function saveDone(storage, actor, done, now = new Date()) {
    const days = { ...readHistory(storage, actor), [localDate(now)]: cleanKeys(done) };
    const kept = Object.keys(days).sort().slice(-KEEP_DAYS);
    storage.setItem(doneKey(actor), JSON.stringify({ days: Object.fromEntries(kept.map(date => [date, cleanKeys(days[date])])) }));
}

/** Monday to Sunday of this week: each day's date, how many steps were ticked, and whether it is today or still ahead. */
export function readWeek(storage, actor, now = new Date()) {
    const days = readHistory(storage, actor);
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
        const day = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
        const date = localDate(day);
        return { date, day, count: cleanKeys(days[date]).length, today: date === localDate(now), ahead: day > now && date !== localDate(now) };
    });
}

/** Days left to the exam, or null without a date. */
export const goalDaysLeft = (goal, now = new Date()) => (goal?.date ? daysUntil(goal.date, now) : null);

/** The concept for today: rotates through what the exam tests, one per calendar day, so it changes daily but not on reload. */
export function conceptOfDay(exam, now = new Date()) {
    const list = conceptsForExam(exam);
    if (!list.length) return null;
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    return list[day % list.length];
}

/**
 * Today's three steps. Minutes are split 40/40/20 and rounded to 5. Review points at saved mistakes when
 * there are any, otherwise at flashcards. In the final week the practice step becomes a timed paper.
 */
export function todayPlan(goal, { now = new Date(), reviewCount = 0 } = {}) {
    if (!goal) return [];
    const round = value => Math.max(5, Math.round(value / 5) * 5);
    const concept = conceptOfDay(goal.exam, now);
    const days = goalDaysLeft(goal, now);
    const finalWeek = days !== null && days >= 0 && days <= 7;
    return [
        concept && { key: 'learn', minutes: round(goal.minutes * .4), href: conceptHref(concept, goal.exam), concept: concept.name, detail: concept.can, lesson: Boolean(concept.guide) },
        { key: finalWeek ? 'timed' : 'practice', minutes: round(goal.minutes * .4), href: PRACTICE_HREF[goal.exam] },
        { key: reviewCount > 0 ? 'mistakes' : 'cards', minutes: round(goal.minutes * .2), href: reviewCount > 0 ? '/mistake-log' : '/flashcards', count: reviewCount },
    ].filter(Boolean);
}
