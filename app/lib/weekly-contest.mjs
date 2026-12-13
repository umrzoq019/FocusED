// Weekly contest: a fixed ten-question set per week, scored on the server so a
// leaderboard score cannot be typed in by the browser. Pure helpers only.
import { SAT_MODULE_MANIFEST } from '../../content/sat-module-manifest.mjs';
import { parseSatQuestion, satAnswerCorrect } from './sat-module.mjs';

export const CONTEST_SIZE = 10;
export const CONTEST_MINUTES = 20;
const GRACE_SECONDS = 60;
const TASHKENT_OFFSET = 5 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

// Weeks run Monday 00:00 to Monday 00:00 in Tashkent time (UTC+5, no daylight saving).
export function contestWeek(now = Date.now()) {
    const local = new Date(now + TASHKENT_OFFSET);
    const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
    const monday = midnight - ((local.getUTCDay() + 6) % 7) * DAY;
    // ISO week: the week containing that week's Thursday.
    const thursday = new Date(monday + 3 * DAY);
    const yearStart = Date.UTC(thursday.getUTCFullYear(), 0, 1);
    const week = Math.floor((thursday.getTime() - yearStart) / DAY / 7) + 1;
    return {
        key: `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`,
        startsAt: monday - TASHKENT_OFFSET, endsAt: monday + 7 * DAY - TASHKENT_OFFSET,
    };
}

function seedOf(text) {
    let hash = 2166136261;
    for (let index = 0; index < text.length; index++) hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
    return hash >>> 0;
}
function random(seed) {
    let state = seed;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
}

// Half maths, half reading and writing, the same ten for everyone that week.
export function contestManifest(weekKey, manifest = SAT_MODULE_MANIFEST) {
    const next = random(seedOf('focused-contest:' + weekKey));
    const take = section => {
        const pool = manifest.filter(item => item.section === section);
        for (let index = pool.length - 1; index > 0; index--) {
            const swap = Math.floor(next() * (index + 1));
            [pool[index], pool[swap]] = [pool[swap], pool[index]];
        }
        return pool.slice(0, CONTEST_SIZE / 2);
    };
    return [...take('math'), ...take('reading-writing')];
}

export function parseContestRows(items, rows) {
    const byId = new Map((rows || []).map(row => [row.id, row]));
    const questions = items.map(item => parseSatQuestion(byId.get(item.id), item));
    return questions.every(Boolean) ? questions : null;
}

// What the browser may see: never the key or the explanation.
export const publicContestQuestion = question => ({
    id: question.id, section: question.section, format: question.format,
    prompt: question.prompt, choices: question.choices,
});

export function cleanContestAnswers(questions, raw) {
    const answers = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return answers;
    for (const question of questions) {
        const value = raw[question.id];
        if (typeof value !== 'string') continue;
        if (question.format === 'choice' ? /^[A-D]$/.test(value) : value.length <= 20) answers[question.id] = value;
    }
    return answers;
}

export const scoreContest = (questions, answers) =>
    questions.reduce((total, question) => total + Number(Boolean(answers[question.id]) && satAnswerCorrect(question, answers[question.id])), 0);

// Seconds taken, measured by the server from the stored start. A submission after
// the limit (plus a short grace period) is scored as unanswered.
export function contestTiming(startedAt, now = Date.now()) {
    const elapsed = Math.max(0, Math.round((now - startedAt) / 1000));
    const limit = CONTEST_MINUTES * 60;
    return { seconds: Math.min(elapsed, limit), late: elapsed > limit + GRACE_SECONDS };
}

export function publicContestName(profile) {
    const first = String(profile?.first_name || '').trim().split(/\s+/)[0];
    const initial = String(profile?.surname || '').trim().charAt(0);
    const name = first ? first + (initial ? ' ' + initial.toUpperCase() + '.' : '') : String(profile?.username || '').trim();
    return (name || 'Student').slice(0, 40);
}

export function rankContest(entries) {
    return [...entries]
        .sort((a, b) => b.score - a.score || a.seconds - b.seconds || String(a.submitted_at).localeCompare(String(b.submitted_at)))
        .map((entry, index) => ({ rank: index + 1, ...entry }));
}
