import assert from 'node:assert/strict';
import { quickQuestions } from '../content/quick-questions.mjs';
import { channelReadiness, dailyQuiz, dailyPollPayload, publishDailyQuiz, quizDelivery } from '../app/lib/telegram-daily.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

const beforeMidnight = Date.parse('2026-12-10T18:59:59Z');
const quiz = dailyQuiz(beforeMidnight);
assert.equal(quiz.date, '2026-12-10');
assert.equal(dailyQuiz(beforeMidnight + 1000).date, '2026-12-11');
for (const question of quickQuestions) {
    const payload = dailyPollPayload({ ...quiz, question });
    assert.equal(payload.question, question.prompt);
    assert.deepEqual(payload.correct_option_ids, [question.options.indexOf(question.answer)]);
    assert.equal(payload.chat_id, '@focused019');
    assert.equal(payload.media.type, 'photo');
    assert.equal(payload.media.media, 'https://focused-edu.vercel.app' + quiz.imagePath);
    assert.equal(payload.is_anonymous, true);
    assert.ok(payload.explanation.length <= 200);
}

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
    assert.deepEqual(payload, dailyPollPayload(quiz));
    sends += 1;
    return { message_id: 100 };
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
console.log('Telegram daily quiz payload, scheduling date, permissions and deduplication passed.');
