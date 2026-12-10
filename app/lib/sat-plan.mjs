// A weekly SAT practice plan from a test date and a number of sessions a week.
// It is a schedule of practice, not a score prediction: FocusED has no way to know the score a person will get.
// The plan is kept in this browser only. Pure functions so the rules can be tested without a page.
import { SAT_DOMAINS, SAT_SECTION_LABEL, satSectionParam, satStudyHref } from './sat-study-links.mjs';
import { drillHref } from './sat-drill.mjs';
import { MIN_FOR_PLAN, mistakesHref } from './mistake-log.mjs';

const PREFIX = 'focused:sat-plan:v1:';
const DAY = 86400000;
const validActor = value => typeof value === 'string' && value.length > 0 && value.length <= 80 && !value.includes(':');
export const planKey = actor => PREFIX + actor;
export const MIN_SESSIONS = 1;
export const MAX_SESSIONS = 7;
export const MAX_DAYS_AHEAD = 730;
export const FINAL_WEEK_DAYS = 7;
export const BUILD_DAYS = 28;

/** Days since 1970 for a calendar date, ignoring the time of day and time zones. */
const dayNumber = (year, month, date) => Math.round(Date.UTC(year, month, date) / DAY);
const today = now => dayNumber(now.getFullYear(), now.getMonth(), now.getDate());

/** Read "YYYY-MM-DD" as a real calendar date, or null. */
export function parseTestDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ''));
    if (!match) return null;
    const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])];
    const check = new Date(Date.UTC(year, month - 1, date));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== date) return null;
    return dayNumber(year, month - 1, date);
}

/** Whole days from today to the test date; 0 on the day itself, negative once it has passed. Null without a valid date. */
export function daysUntil(testDate, now = new Date()) {
    const target = parseTestDate(testDate);
    return target === null ? null : target - today(now);
}

/** open: no date; steady: more than four weeks; build: two to four weeks; final: the last week; past: date has gone. */
export function planPhase(days) {
    if (days === null) return 'open';
    if (days < 0) return 'past';
    if (days <= FINAL_WEEK_DAYS) return 'final';
    if (days <= BUILD_DAYS) return 'build';
    return 'steady';
}

/** Midnight at the start of this week (Monday), local time, in milliseconds. */
export function weekStart(now = new Date()) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    return start.getTime();
}

/** A saved plan is a valid test date (today to two years ahead, or none) and 1 to 7 sessions a week; anything else is dropped. */
export function normalizePlan(value, now = new Date()) {
    if (!value || typeof value !== 'object') return null;
    const sessions = Number(value.sessions);
    if (!Number.isInteger(sessions) || sessions < MIN_SESSIONS || sessions > MAX_SESSIONS) return null;
    let testDate = null;
    if (value.testDate !== null && value.testDate !== undefined && value.testDate !== '') {
        const days = daysUntil(value.testDate, now);
        if (days === null || days > MAX_DAYS_AHEAD) return null;
        testDate = value.testDate;
    }
    return { testDate, sessions };
}

export function readPlan(storage, actor, now = new Date()) {
    if (!validActor(actor)) return null;
    try { return normalizePlan(JSON.parse(storage.getItem(planKey(actor))), now); } catch { return null; }
}
export function savePlan(storage, actor, plan, now = new Date()) {
    const clean = normalizePlan(plan, now);
    if (!clean || !validActor(actor)) return null;
    try { storage.setItem(planKey(actor), JSON.stringify(clean)); return clean; } catch { return null; }
}
export function clearPlan(storage, actor) {
    if (!validActor(actor)) return false;
    try { storage.removeItem(planKey(actor)); return true; } catch { return false; }
}

/**
 * Domains in the order to practise them: a tried domain under 70% first (weakest first), then domains not
 * started, then the rest weakest first. The same order the skills map uses for its next step.
 */
export function rankDomains(maps) {
    const rows = ['rw', 'math'].flatMap(kind => (maps[kind] || []).map((row, index) => ({ ...row, kind, order: index })));
    const tried = row => ['attempted', 'familiar', 'proficient', 'mastered'].includes(row.level);
    const weak = rows.filter(row => tried(row) && row.accuracy < 70).sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered);
    const fresh = rows.filter(row => row.level === 'notStarted');
    const rest = rows.filter(row => tried(row) && row.accuracy >= 70).sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered);
    return [...weak.map(row => ({ ...row, why: 'weak' })), ...fresh.map(row => ({ ...row, why: 'fresh' })), ...rest.map(row => ({ ...row, why: 'keep' }))];
}

const findUnit = row => (SAT_DOMAINS[row.kind] || []).find(item => item.domain === row.domain) || null;
const moduleItem = (kind, why) => ({ type: 'module', kind, why, label: 'Timed ' + SAT_SECTION_LABEL[kind] + ' module', href: '/mock-exams/sat-modules?section=' + satSectionParam(kind) });

/**
 * This week's practice. `done` is what was already finished since Monday (each { label, href }); the rest of the
 * week's sessions are planned from the current skills map. `drills[kind][unit]` is how many drill sets a domain has,
 * and `nextSet(kind, unit, count, skip)` returns the set to do next, skipping the sets already in `skip`.
 */
export function weekPlan({ maps, drills = {}, sessions, phase = 'open', done = [], nextSet, mistakes = {} }) {
    const target = Math.max(MIN_SESSIONS, Math.min(MAX_SESSIONS, Number(sessions) || MIN_SESSIONS));
    const left = Math.max(0, target - done.length);
    const ranked = rankDomains(maps);
    const todo = [];
    const picked = new Map();
    if (left > 0 && ranked.length) {
        const modulesDone = done.some(item => item.type === 'module');
        if (phase === 'final' && !modulesDone) todo.push(moduleItem(ranked[0].kind, 'final'));
        else if (phase === 'build' && target >= 4 && !modulesDone && left >= 2) todo.push(moduleItem(ranked[0].kind === 'math' ? 'rw' : 'math', 'build'));
        // One mistakes review a week once a section has a few saved mistakes: it retakes questions, so it is no new topic, but the last week keeps to the timed module and drills.
        const reviewKind = phase === 'final' || done.some(item => item.type === 'review') ? null : ['math', 'rw'].filter(kind => (mistakes[kind] || 0) >= MIN_FOR_PLAN).sort((a, b) => mistakes[b] - mistakes[a])[0] || null;
        if (reviewKind && todo.length < left) todo.push({ type: 'review', kind: reviewKind, why: 'mistakes', label: SAT_SECTION_LABEL[reviewKind] + ' · mistakes review', href: mistakesHref(reviewKind) });
        let cursor = 0;
        while (todo.length < left) {
            const row = ranked[cursor % ranked.length];
            const info = findUnit(row);
            const count = info ? drills[row.kind]?.[info.unit] || 0 : 0;
            if (info && count) {
                const used = picked.get(info.unit) || [];
                const set = nextSet(row.kind, info.unit, count, used);
                picked.set(info.unit, [...used, set]);
                todo.push({ type: 'drill', kind: row.kind, domain: row.domain, unit: info.unit, set, count, why: row.why, label: row.domain + ' · drill set ' + set + ' of ' + count, href: drillHref(row.kind, info.unit, set) });
            } else {
                todo.push({ type: 'lesson', kind: row.kind, domain: row.domain, why: row.why, label: 'Study ' + row.domain, href: row.href || satStudyHref(row.kind, row.domain) });
            }
            cursor++;
            if (cursor > ranked.length * MAX_SESSIONS) break;
        }
    }
    return { target, done, todo, left };
}


/** One plain sentence on what the current phase asks for. */
export function phaseAdvice(phase) {
    return ({
        open: 'No test date yet, so this is a steady weekly routine. Add a date to see how many sessions you have left.',
        steady: 'There is time: build the weaker domains first, and revisit each one so it sticks.',
        build: 'A few weeks to go: keep the weakest domains moving and add a timed module so the clock feels normal.',
        final: 'Last week: no new topics. One timed module, then short drills on your weakest domains.',
        past: 'The date you set has passed. Choose a new date or remove the plan.',
    })[phase] || '';
}

/** Sessions left before the test, counting this week in full, from today to the day before the test. Null without a date. */
export function sessionsLeft(testDate, sessions, now = new Date()) {
    const days = daysUntil(testDate, now);
    if (days === null || days < 0) return null;
    return Math.ceil(days / 7) * sessions;
}
