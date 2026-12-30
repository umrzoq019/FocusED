import { quickQuestions } from '../../content/quick-questions.mjs';
import { satMathMock } from '../../content/mock-exams.mjs';
import { satMathModules } from '../../content/sat-math-modules.mjs';
import { satRwModule2Questions } from '../../content/sat-rw-module-2.mjs';
import { satRwModule3Questions } from '../../content/sat-rw-module-3.mjs';
import { satRwModule4Questions } from '../../content/sat-rw-module-4.mjs';
import { satRwModule5Questions } from '../../content/sat-rw-module-5.mjs';
import { satRwModule6Questions } from '../../content/sat-rw-module-6.mjs';
import { satRwModule7Questions } from '../../content/sat-rw-module-7.mjs';
import { satRwModule8Questions } from '../../content/sat-rw-module-8.mjs';
import { telegramRequest } from '../../scripts/lib/telegram-api.mjs';
import { FOCUSED_BOT_USERNAME, FOCUSED_ORIGIN } from './focused-study-bot.mjs';
import { dayNumber } from './quick-question.mjs';
import { FOCUSED_SOCIAL_LINKS } from './social-links.mjs';
import { tashkentParts } from './telegram-text.mjs';

export const channelUrl = FOCUSED_SOCIAL_LINKS.find(link => link.id === 'channel').href;
export const channelChatId = '@' + new URL(channelUrl).pathname.slice(1);
const chatId = channelChatId;
const pending = 'pending';

// Daily polls draw from the whole standalone SAT bank, not the small homepage pool.
// Only four-option multiple-choice questions with a safe length and no figure/table
// reference are included: the image shows the full question, passage and options.
const NEEDS_A_FIGURE = /graph|figure|table|diagram|shown|scatter|histogram|chart|above|below|following|passage|text/i;
const mathQuestions = [satMathMock, ...satMathModules].flatMap(module => module.questions).filter(question =>
    question.type === 'choice' && question.options?.length === 4 && question.answers?.length === 1 &&
    question.options.includes(question.answers[0]) && question.explanation && question.answers[0] &&
    question.prompt.length > 0 && question.prompt.length <= 300 &&
    question.options.every(option => typeof option === 'string' && option.length > 0 && option.length <= 100) &&
    !NEEDS_A_FIGURE.test(question.prompt)
).map(question => ({
    id: question.id, domain: question.domain, prompt: question.prompt,
    options: [...question.options], answer: question.answers[0], explanation: question.explanation,
}));

const rwModules = [
    satRwModule2Questions, satRwModule3Questions, satRwModule4Questions,
    satRwModule5Questions, satRwModule6Questions, satRwModule7Questions, satRwModule8Questions,
];
const englishQuestions = rwModules.flat().filter(question =>
    typeof question.text === 'string' && question.text.length > 0 && question.text.length <= 950 &&
    typeof question.prompt === 'string' && question.prompt.length > 0 && question.prompt.length <= 300 &&
    question.options?.length === 4 && question.options.every(option => typeof option === 'string' && option.length > 0 && option.length <= 100) &&
    question.options.includes(question.answer) && question.explanation
);

// The old daily pools were the 12 homepage quick questions and RW modules 2-4.
// Put every question from those pools at the end of the new cycle, so nothing
// already used (or possibly used before today) comes round again first.
const legacyMathIds = new Set(quickQuestions.map(question => question.id));
const legacyEnglishIds = new Set(rwModules.slice(0, 3).flat().filter(question =>
    typeof question.text === 'string' && question.text.length > 0 && question.text.length <= 950 &&
    typeof question.prompt === 'string' && question.prompt.length <= 300 &&
    question.options?.every(option => typeof option === 'string' && option.length <= 100)
).map(question => question.id));

function seededShuffle(items, seed) {
    const list = [...items];
    let state = seed >>> 0;
    const random = () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
    for (let index = list.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(random() * (index + 1));
        [list[index], list[swap]] = [list[swap], list[index]];
    }
    return list;
}

function dailyQuestionPool(questions, legacyIds, seed) {
    const fresh = seededShuffle(questions.filter(question => !legacyIds.has(question.id)), seed);
    const legacy = seededShuffle(questions.filter(question => legacyIds.has(question.id)), seed ^ 0x9E3779B9);
    return [...fresh, ...legacy];
}

export const dailyQuestionBanks = Object.freeze({
    math: dailyQuestionPool(mathQuestions, legacyMathIds, 0x51A7C0DE),
    english: dailyQuestionPool(englishQuestions, legacyEnglishIds, 0x5A7E1234),
});

// A fixed cycle from 30 December 2026: every question in the pool appears once
// before any question can come round again.
const DAILY_CYCLE_START_DAY = dayNumber(Date.parse('2026-12-30T00:00:00+05:00'));
function dailyQuestion(questions, now) {
    const offset = dayNumber(now) - DAILY_CYCLE_START_DAY;
    return questions[((offset % questions.length) + questions.length) % questions.length];
}

const tracks = [
    { id: 'math', title: 'SAT Math', anchor: 'math', schedule: 'telegram-daily', hour: 13, suffix: '', questions: dailyQuestionBanks.math },
    { id: 'english', title: 'SAT Reading and Writing', anchor: 'reading-writing', schedule: 'telegram-daily-english', hour: 18, suffix: '_rw', questions: dailyQuestionBanks.english },
];

export function dailyQuizzes(now = Date.now()) {
    const date = new Date(dayNumber(now) * 86400000).toISOString().slice(0, 10);
    return tracks.map(({ id, title, anchor, schedule, hour, suffix, questions }) => {
        const question = dailyQuestion(questions, now);
        const imagePath = '/api/telegram/question-image/' + encodeURIComponent(question.id);
        return { date, track: id, title, schedule, slotHour: hour, question, imagePath,
            practiceUrl: FOCUSED_ORIGIN + '/mock-exams/sat#' + anchor,
            key: 'api_telegram_daily_' + date + suffix };
    });
}

// A quiz is claimed by its own key, so the Vercel schedule and the pg_cron tick
// can both try without ever posting twice. The tick waits out this grace period
// so the scheduled run (which usually fires a few minutes late) goes first.
export const DAILY_CATCH_UP_GRACE_MINUTES = 20;

export function dueDailyCatchUp(now = Date.now(), graceMinutes = DAILY_CATCH_UP_GRACE_MINUTES) {
    const { date, hour, minute } = tashkentParts(now);
    const minutes = hour * 60 + minute;
    return dailyQuizzes(now).filter(quiz => quiz.date === date && minutes >= quiz.slotHour * 60 + graceMinutes);
}

// Safety net for the every-five-minutes tick: publishes any daily quiz whose
// scheduled run failed or never fired. Unposted quizzes keep being retried on
// later ticks until Telegram accepts them (a definitive rejection clears the
// claim, an uncertain failure stays pending so it is never posted twice).
export async function runDailyCatchUp(admin, token, { now = Date.now(), request = telegramRequest, graceMinutes = DAILY_CATCH_UP_GRACE_MINUTES } = {}) {
    const results = [];
    for (const quiz of dueDailyCatchUp(now, graceMinutes)) {
        const existing = await quizDelivery(admin, quiz);
        if (existing.state !== 'unposted') {
            results.push({ track: quiz.track, state: existing.state, ...(existing.postUrl ? { postUrl: existing.postUrl } : {}) });
            continue;
        }
        if (!token) { results.push({ track: quiz.track, state: 'missing_token' }); continue; }
        results.push({ track: quiz.track, ...(await publishDailyQuiz(admin, token, quiz, request)) });
    }
    return results;
}

// The image carries the whole question as it appears on the test: passage, question and lettered options.
export function quizImageContent(id) {
    for (const track of tracks) {
        const question = track.questions.find(item => item.id === id);
        if (question) return { title: track.title, domain: question.domain, text: question.text || '', prompt: question.prompt, options: [...question.options] };
    }
    return null;
}

export const OPTION_LETTERS = Object.freeze(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']);
// Poll options longer than this are hard to read in the poll, so every option becomes its letter
// and the reader matches it with the lettered option in the image.
export const POLL_OPTION_TEXT_LIMIT = 40;

export function pollOptionLabels(options) {
    return options.some(option => option.length > POLL_OPTION_TEXT_LIMIT) ? options.map((_, i) => OPTION_LETTERS[i]) : [...options];
}

function pollExplanation(explanation) {
    const text = explanation.replace(/\s+/g, ' ').trim();
    if (text.length <= 200) return text;
    const sentenceEnd = text.slice(0, 200).lastIndexOf('. ');
    if (sentenceEnd >= 60) return text.slice(0, sentenceEnd + 1);
    return text.slice(0, 199).replace(/\s+\S*$/, '') + '…';
}

// Channel posts carry no inline keyboard: Telegram hides the comments button on a channel post that has one.
export function dailyPollPayload({ title, question, imagePath, practiceUrl }) {
    const correct = question.options.indexOf(question.answer);
    const description = 'Daily ' + title + ' · ' + question.domain + '\nThe full question and options are in the image.\nPractice more: ' + practiceUrl;
    if (correct < 0 || !question.prompt || question.prompt.length > 300 ||
        question.options.length < 2 || question.options.length > 12 ||
        question.options.some(option => !option || option.length > 100) || description.length > 1024) {
        throw new Error('The daily question cannot be formatted as a Telegram quiz.');
    }
    return {
        chat_id: chatId,
        question: question.prompt,
        options: pollOptionLabels(question.options).map(text => ({ text })),
        description,
        media: { type: 'photo', media: FOCUSED_ORIGIN + imagePath },
        type: 'quiz',
        is_anonymous: true,
        correct_option_ids: [correct],
        explanation: pollExplanation(question.explanation),
    };
}

export async function channelReadiness(token, request = telegramRequest) {
    if (!token) return 'missing_token';
    try {
        const bot = await request(token, 'getMe');
        if (bot?.username?.toLowerCase() !== FOCUSED_BOT_USERNAME.toLowerCase()) return 'wrong_bot';
        const member = await request(token, 'getChatMember', { chat_id: chatId, user_id: bot.id });
        return member?.status === 'administrator' && member.can_post_messages === true
            ? 'ready' : 'missing_permission';
    } catch (error) {
        return error.telegramRejected ? 'telegram_rejected' : 'unavailable';
    }
}

function delivery(value) {
    if (value == null) return { state: 'unposted' };
    const id = Number(value);
    if (Number.isSafeInteger(id) && id > 0) return { state: 'posted', postUrl: channelUrl + '/' + id };
    return { state: pending };
}

export async function quizDelivery(admin, quiz) {
    const { data, error } = await admin.from('system_settings').select('value').eq('key', quiz.key).maybeSingle();
    if (error) throw new Error('The delivery status could not be loaded.');
    return delivery(data?.value);
}

export const SEND_POLL_ATTEMPTS = 2;
export const SEND_POLL_RETRY_DELAY_MS = 800;

export async function publishDailyQuiz(admin, token, quiz, request = telegramRequest, { retryDelayMs = SEND_POLL_RETRY_DELAY_MS } = {}) {
    const existing = await quizDelivery(admin, quiz);
    if (existing.state !== 'unposted') return existing;
    const payload = dailyPollPayload(quiz);
    const readiness = await channelReadiness(token, request);
    if (readiness !== 'ready') return { state: readiness };

    const { error: claimError } = await admin.from('system_settings').insert({ key: quiz.key, value: pending });
    if (claimError?.code === '23505') return quizDelivery(admin, quiz);
    if (claimError) throw new Error('The daily post could not be reserved.');

    let result = null;
    for (let attempt = 1; attempt <= SEND_POLL_ATTEMPTS; attempt += 1) {
        try {
            result = await request(token, 'sendPoll', payload);
            break;
        } catch (error) {
            // Only a definitive Telegram rejection is safe to retry; an uncertain
            // failure may already be live, so the pending claim is kept.
            if (!error.telegramRejected) return { state: pending };
            if (attempt < SEND_POLL_ATTEMPTS) {
                // A rejected photo URL is usually Telegram's fetch timing out during
                // a cold start; the image is warmed by then, so one retry clears it.
                if (retryDelayMs > 0) await new Promise(resolve => setTimeout(resolve, retryDelayMs));
                continue;
            }
            const { error: clearError } = await admin.from('system_settings').delete().eq('key', quiz.key).eq('value', pending);
            if (clearError) return { state: pending };
            return { state: 'rejected' };
        }
    }
    if (!Number.isSafeInteger(result?.message_id) || result.message_id <= 0) return { state: pending };
    const { error: saveError } = await admin.from('system_settings').update({ value: String(result.message_id) }).eq('key', quiz.key);
    if (saveError) return { state: pending };
    return delivery(result.message_id);
}
