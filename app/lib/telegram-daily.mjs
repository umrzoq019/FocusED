import { quickQuestions } from '../../content/quick-questions.mjs';
import { satRwModule2Questions } from '../../content/sat-rw-module-2.mjs';
import { satRwModule3Questions } from '../../content/sat-rw-module-3.mjs';
import { satRwModule4Questions } from '../../content/sat-rw-module-4.mjs';
import { telegramRequest } from '../../scripts/lib/telegram-api.mjs';
import { FOCUSED_BOT_USERNAME, FOCUSED_ORIGIN } from './focused-study-bot.mjs';
import { dailyIndex, dayNumber } from './quick-question.mjs';
import { FOCUSED_SOCIAL_LINKS } from './social-links.mjs';

export const channelUrl = FOCUSED_SOCIAL_LINKS.find(link => link.id === 'channel').href;
export const channelChatId = '@' + new URL(channelUrl).pathname.slice(1);
const chatId = channelChatId;
const pending = 'pending';

const englishQuestions = [satRwModule2Questions, satRwModule3Questions, satRwModule4Questions]
    .flat().filter(question => question.text.length > 0 && question.text.length <= 950 &&
        question.prompt.length <= 300 && question.options.every(option => option.length <= 100));

const tracks = [
    { id: 'math', title: 'SAT Math', anchor: 'math', schedule: 'telegram-daily', suffix: '', questions: quickQuestions },
    { id: 'english', title: 'SAT Reading and Writing', anchor: 'reading-writing', schedule: 'telegram-daily-english', suffix: '_rw', questions: englishQuestions },
];

export function dailyQuizzes(now = Date.now()) {
    const date = new Date(dayNumber(now) * 86400000).toISOString().slice(0, 10);
    return tracks.map(({ id, title, anchor, schedule, suffix, questions }) => {
        const question = questions[dailyIndex(questions.length, now)];
        const imagePath = '/api/telegram/question-image/' + encodeURIComponent(question.id);
        return { date, track: id, title, schedule, question, imagePath,
            practiceUrl: FOCUSED_ORIGIN + '/mock-exams/sat#' + anchor,
            key: 'api_telegram_daily_' + date + suffix };
    });
}

export function quizImageContent(id) {
    for (const track of tracks) {
        const question = track.questions.find(item => item.id === id);
        if (question) return { title: track.title, domain: question.domain, prompt: question.prompt };
    }
    return null;
}

function pollExplanation(explanation) {
    const text = explanation.replace(/\s+/g, ' ').trim();
    if (text.length <= 200) return text;
    const sentenceEnd = text.slice(0, 200).lastIndexOf('. ');
    if (sentenceEnd >= 60) return text.slice(0, sentenceEnd + 1);
    return text.slice(0, 199).replace(/\s+\S*$/, '') + '…';
}

export function dailyPollPayload({ title, question, imagePath, practiceUrl }) {
    const correct = question.options.indexOf(question.answer);
    const description = 'Daily ' + title + ' · ' + question.domain + (question.text ? '\n\n' + question.text : '');
    if (correct < 0 || !question.prompt || question.prompt.length > 300 ||
        question.options.length < 2 || question.options.length > 12 ||
        question.options.some(option => !option || option.length > 100) || description.length > 1024) {
        throw new Error('The daily question cannot be formatted as a Telegram quiz.');
    }
    return {
        chat_id: chatId,
        question: question.prompt,
        options: question.options.map(text => ({ text })),
        description,
        media: { type: 'photo', media: FOCUSED_ORIGIN + imagePath },
        type: 'quiz',
        is_anonymous: true,
        correct_option_ids: [correct],
        explanation: pollExplanation(question.explanation),
        reply_markup: { inline_keyboard: [[{ text: 'Practice ' + title + ' on FocusED', url: practiceUrl }]] },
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

export async function publishDailyQuiz(admin, token, quiz, request = telegramRequest) {
    const existing = await quizDelivery(admin, quiz);
    if (existing.state !== 'unposted') return existing;
    const payload = dailyPollPayload(quiz);
    const readiness = await channelReadiness(token, request);
    if (readiness !== 'ready') return { state: readiness };

    const { error: claimError } = await admin.from('system_settings').insert({ key: quiz.key, value: pending });
    if (claimError?.code === '23505') return quizDelivery(admin, quiz);
    if (claimError) throw new Error('The daily post could not be reserved.');

    let result;
    try {
        result = await request(token, 'sendPoll', payload);
    } catch (error) {
        // Only a definitive Telegram rejection is safe to retry.
        if (!error.telegramRejected) return { state: pending };
        const { error: clearError } = await admin.from('system_settings').delete().eq('key', quiz.key).eq('value', pending);
        if (clearError) return { state: pending };
        return { state: 'rejected' };
    }
    if (!Number.isSafeInteger(result?.message_id) || result.message_id <= 0) return { state: pending };
    const { error: saveError } = await admin.from('system_settings').update({ value: String(result.message_id) }).eq('key', quiz.key);
    if (saveError) return { state: pending };
    return delivery(result.message_id);
}
