// The next few practice steps for the dashboard, worked out from what is saved in this browser:
// the SAT skills map, the saved mistakes and the weekly plan. Pure functions, so the rules are testable without a page.
// It is a suggestion of what to practise, not a score prediction.
import { SAT_SECTION_LABEL } from './sat-study-links.mjs';
import { mistakesHref, REVIEW_SIZE } from './mistake-log.mjs';
import { daysUntil } from './sat-plan.mjs';
import { nextStep } from './skill-progress.mjs';

export const SKILLS_CHECK_HREF = '/mock-exams/skills-check';
export const FREE_PRACTICE_HREF = '/mock-exams/sat';
export const MAX_STEPS = 3;

const plural = (count, one, many) => count + ' ' + (count === 1 ? one : many);

/** A short line about the test date, or null when there is no usable date. */
export function countdown(plan, now = new Date()) {
    const days = plan?.testDate ? daysUntil(plan.testDate, now) : null;
    if (days === null || days < 0) return null;
    if (days === 0) return 'Your SAT is today.';
    return plural(days, 'day', 'days') + ' until your SAT.';
}

/** Cards in the spaced-review list whose review time has come. */
export const dueRecallCount = (rows, now = Date.now()) => (Array.isArray(rows) ? rows.filter(row => Number.isFinite(row?.dueAt) && row.dueAt <= now).length : 0);

/**
 * Up to three steps, most useful first: spaced-review cards that are due, mistakes to retake, then the skills-map suggestion, then the weekly plan.
 * With nothing saved yet there is one starting point, the short skills check, plus free practice.
 */
export function buildNextSteps({ maps = {}, counts = { math: 0, rw: 0 }, plan = null, due = 0 } = {}) {
    const steps = [];
    if (due > 0) {
        steps.push({
            key: 'recall', href: '/mistake-log', action: 'Review ' + plural(Math.min(due, 99), 'card', 'cards'), title: 'Cards are due for review',
            detail: plural(due, 'saved practice mistake is', 'saved practice mistakes are') + ' ready to see again. Spaced reviews stick better than one long session.',
        });
    }
    const missed = (counts.math || 0) + (counts.rw || 0);
    if (missed) {
        const kind = (counts.math || 0) >= (counts.rw || 0) ? 'math' : 'rw';
        steps.push({
            key: 'mistakes', href: mistakesHref(kind), action: 'Review ' + Math.min(counts[kind], REVIEW_SIZE),
            title: 'Retake what you missed',
            detail: plural(missed, 'question is', 'questions are') + ' saved from your practice. One leaves the list when you get it right.',
        });
    }
    const started = ['math', 'rw'].some(kind => (maps[kind] || []).some(row => row.level !== 'notStarted'));
    const next = started ? nextStep(maps) : null;
    if (next && next.type === 'timed') {
        steps.push({ key: 'timed', href: FREE_PRACTICE_HREF, action: 'Open SAT practice', title: 'Sit a timed module', detail: 'Every domain has been practised. A timed module keeps the clock familiar.' });
    } else if (next) {
        const section = SAT_SECTION_LABEL[next.kind] || 'SAT';
        steps.push({
            key: 'skill', href: next.href, action: next.type === 'start' ? 'Start the topic' : 'Study the topic',
            title: (next.type === 'start' ? 'Try ' : 'Strengthen ') + next.domain.toLowerCase(),
            detail: next.type === 'start' ? section + ' · not started yet.' : section + ' · ' + next.accuracy + '% correct over ' + plural(next.answered, 'question', 'questions') + '.',
        });
    }
    if (plan) {
        steps.push({
            key: 'plan', href: '/mock-exams/sat#plan', action: 'Open my plan', title: 'Follow your weekly plan',
            detail: plan.sessions + (plan.sessions === 1 ? ' session' : ' sessions') + ' a week' + (plan.testDate ? ' until ' + plan.testDate : '') + '.',
        });
    }
    if (!steps.length) {
        steps.push({ key: 'check', href: SKILLS_CHECK_HREF, action: 'Start the check', title: 'Find your starting point', detail: 'Eight SAT questions, no account needed. It shows which topics to practise first.' });
    }
    return steps.slice(0, MAX_STEPS);
}
