import { timingSafeEqual } from 'node:crypto';
import { dailyQuestions } from '../../content/daily-questions.mjs';
import { FOCUSED_ORIGIN } from './focused-study-bot.mjs';
import { telegramRequest } from './telegram-client.mjs';
import { dailyIndex } from './quick-question.mjs';

// Telegram quiz limits: question 300 characters, option 100, explanation 200.
export const LIMITS = { question: 300, option: 100, explanation: 200 };
export const DEFAULT_CHANNEL = '@focused019';
const PRACTICE_URL = FOCUSED_ORIGIN + '/mock-exams/sat';

const clip = (text, max) => (text.length <= max ? text : text.slice(0, max - 1).trimEnd() + '…');
/** Keeps whole sentences where it can, so the explanation under the poll reads as finished. */
export function clipExplanation(text, max = LIMITS.explanation) {
    if (text.length <= max) return text;
    const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [];
    let out = '';
    for (const sentence of sentences) { if ((out + sentence).trim().length > max) break; out += sentence; }
    return out.trim() ? out.trim() : clip(text, max);
}

export function questionOfTheDay(now = Date.now(), pool = dailyQuestions) { return pool[dailyIndex(pool.length, now)]; }

/** A Telegram quiz poll: the member taps an answer and Telegram shows the explanation. Anonymous, because channels require it. */
export function quizPayload(question, chatId) {
    const correct = question.options.indexOf(question.answer);
    if (correct < 0) throw new Error('The question has no matching correct option.');
    return {
        chat_id: chatId, type: 'quiz', is_anonymous: true,
        question: clip(`SAT Math · ${question.domain}\n\n${question.prompt}`, LIMITS.question),
        options: question.options.map(option => clip(option, LIMITS.option)),
        correct_option_id: correct, explanation: clipExplanation(question.explanation),
    };
}
export const linkPayload = chatId => ({
    chat_id: chatId, text: 'More SAT Math, free: worked explanations, short drills and full modules.', disable_web_page_preview: true,
    reply_markup: { inline_keyboard: [[{ text: 'Practise on FocusED', url: PRACTICE_URL }]] },
});

export async function postQuestionOfTheDay({ token, chatId = DEFAULT_CHANNEL, now = Date.now(), fetchImpl = fetch, pool = dailyQuestions }) {
    const question = questionOfTheDay(now, pool);
    const api = (method, payload) => telegramRequest(token, method, payload, { fetchImpl });
    await api('sendPoll', quizPayload(question, chatId));
    await api('sendMessage', linkPayload(chatId));
    return { questionId: question.id, domain: question.domain };
}

/** Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. A missing secret means the route stays closed. */
export function cronAuthorized(header, secret) {
    if (!secret || secret.length < 16) return false;
    const left = Buffer.from(header || ''), right = Buffer.from('Bearer ' + secret);
    return left.length === right.length && timingSafeEqual(left, right);
}
