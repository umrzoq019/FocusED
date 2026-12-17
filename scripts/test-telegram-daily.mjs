import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quickQuestions } from '../content/quick-questions.mjs';
import { channelReadiness, dailyQuizzes, dailyPollPayload, pollOptionLabels, publishDailyQuiz, quizDelivery, quizImageContent } from '../app/lib/telegram-daily.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

const beforeMidnight = Date.parse('2026-12-10T18:59:59Z');
const [quiz, englishQuiz] = dailyQuizzes(beforeMidnight);
assert.equal(quiz.date, '2026-12-10');
assert.equal(englishQuiz.date, quiz.date);
assert.ok(dailyQuizzes(beforeMidnight + 1000).every(item => item.date === '2026-12-11'));
assert.equal(quiz.key, 'api_telegram_daily_2026-12-10');
assert.equal(englishQuiz.key, 'api_telegram_daily_2026-12-10_rw');
const { schedules } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
for (const [item, hour] of [[quiz, 13], [englishQuiz, 18]]) {
    assert.deepEqual(schedules[item.schedule], {
        schedule: '0 ' + hour + ' * * *', timezone: 'Asia/Tashkent', function: 'api/cron/telegram-daily',
    });
}
for (const question of quickQuestions) {
    const payload = dailyPollPayload({ ...quiz, question });
    assert.equal(payload.question, question.prompt);
    assert.deepEqual(payload.correct_option_ids, [question.options.indexOf(question.answer)]);
    assert.equal(payload.chat_id, '@focused019');
    assert.equal(payload.media.type, 'photo');
    assert.equal(payload.media.media, 'https://focused-edu.vercel.app' + quiz.imagePath);
    assert.equal(payload.is_anonymous, true);
    assert.ok(payload.explanation.length <= 200);
    assert.equal(payload.reply_markup, undefined, 'no inline keyboard, so the post keeps its comments');
    assert.ok(payload.description.includes('https://focused-edu.vercel.app/mock-exams/sat#math'));
    assert.deepEqual(payload.options.map(option => option.text), pollOptionLabels(question.options));
}
assert.deepEqual(pollOptionLabels(['3', '5', '7', '11']), ['3', '5', '7', '11']);
assert.deepEqual(pollOptionLabels(['short', 'The mean increases by 2, and the median is unchanged.', 'c', 'd']), ['A', 'B', 'C', 'D']);

const englishIds = new Set();
const englishDomains = new Set();
for (let day = 0; day < 81; day++) {
    const [, item] = dailyQuizzes(beforeMidnight + day * 86400000);
    const { question } = item;
    englishIds.add(question.id);
    englishDomains.add(question.domain);
    const payload = dailyPollPayload(item);
    assert.ok(!payload.description.includes(question.text), 'the passage is in the image, not the poll');
    assert.ok(payload.description.length <= 1024);
    assert.equal(payload.question, question.prompt);
    assert.equal(new Set(question.options).size, 4);
    assert.deepEqual(payload.correct_option_ids, [question.options.indexOf(question.answer)]);
    assert.ok(payload.explanation.length > 0 && payload.explanation.length <= 200);
    assert.equal(payload.reply_markup, undefined);
    assert.ok(payload.description.includes('https://focused-edu.vercel.app/mock-exams/sat#reading-writing'));
    assert.deepEqual(quizImageContent(question.id), { title: item.title, domain: question.domain, text: question.text, prompt: question.prompt, options: question.options });
}
assert.ok(englishIds.size >= 30);
assert.equal(englishDomains.size, 4);
assert.equal(quizImageContent('missing'), null);

const rows = new Map();
const admin = {
    from(table) {
        assert.equal(table, 'system_settings');
        return {
            select: () => ({ eq: (_column, key) => ({
                maybeSingle: async () => ({ data: rows.has(key) ? { value: rows.get(key) } : null }),
            }) }),
            insert: async ({ key, value }) => {
                if (rows.has(key)) return { error: { code: '23505' } };
                rows.set(key, value);
                return {};
            },
            delete: () => ({ eq: (_column, key) => ({ eq: async (_field, value) => {
                if (rows.get(key) === value) rows.delete(key);
                return {};
            } }) }),
            update: ({ value }) => ({ eq: async (_column, key) => {
                rows.set(key, value);
                return {};
            } }),
        };
    },
};

let sends = 0;
async function telegram(_token, method, payload) {
    if (method === 'getMe') return { username: 'focused_edu_bot', id: 1 };
    if (method === 'getChatMember') {
        assert.deepEqual(payload, { chat_id: '@focused019', user_id: 1 });
        return { status: 'administrator', can_post_messages: true };
    }
    assert.equal(method, 'sendPoll');
    const deliveredQuiz = [quiz, englishQuiz].find(item => item.question.prompt === payload.question);
    assert.ok(deliveredQuiz);
    assert.deepEqual(payload, dailyPollPayload(deliveredQuiz));
    sends += 1;
    return { message_id: deliveredQuiz.track === 'math' ? 100 : 101 };
}
assert.equal(await channelReadiness('', telegram), 'missing_token');
assert.equal(await channelReadiness('token', async () => ({ username: 'wrong_bot' })), 'wrong_bot');
assert.equal(await channelReadiness('token', async (token, method) =>
    method === 'getChatMember' ? { status: 'administrator', can_post_messages: false } : telegram(token, method)), 'missing_permission');
const post = () => publishDailyQuiz(admin, 'token', quiz, telegram);
await Promise.all([post(), post()]);
assert.equal(sends, 1);
const result = { state: 'posted', postUrl: 'https://t.me/focused019/100' };
assert.deepEqual(await post(), result);
assert.equal(sends, 1);

rows.clear();
const rejectedFetch = async () => new Response(JSON.stringify({ ok: false, error_code: 400 }), { status: 400 });
assert.equal((await publishDailyQuiz(admin, 'token', quiz, (token, method, payload) => method === 'sendPoll'
    ? telegramRequest(token, method, payload, { fetchImpl: rejectedFetch })
    : telegram(token, method, payload))).state, 'rejected');
assert.equal((await quizDelivery(admin, quiz)).state, 'unposted');
assert.deepEqual(await post(), result);

rows.clear();
assert.equal((await publishDailyQuiz(admin, 'token', quiz, (token, method, payload) => {
    if (method === 'sendPoll') throw new Error('Connection interrupted');
    return telegram(token, method, payload);
})).state, 'pending');
assert.equal((await post()).state, 'pending');
assert.equal(sends, 2);
await Promise.all([
    publishDailyQuiz(admin, 'token', englishQuiz, telegram),
    publishDailyQuiz(admin, 'token', englishQuiz, telegram),
]);
assert.deepEqual(await quizDelivery(admin, englishQuiz), { state: 'posted', postUrl: 'https://t.me/focused019/101' });
assert.equal((await quizDelivery(admin, quiz)).state, 'pending');
assert.equal(sends, 3);
console.log('Both Telegram quiz payloads, schedules, permissions and independent deduplication passed.');
