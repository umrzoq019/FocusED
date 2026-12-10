import assert from 'node:assert/strict';
import test from 'node:test';
import { dailyQuestions } from '../content/daily-questions.mjs';
import { mockExams } from '../content/mock-exams.mjs';
import { ALLOWED_UPDATES, WEBHOOK_URL, readTelegramStatus, registerTelegramWebhook, updateBotCommands, webhookSummary } from '../app/lib/telegram-admin.mjs';
import { LIMITS, clipExplanation, cronAuthorized, linkPayload, postQuestionOfTheDay, questionOfTheDay, quizPayload } from '../app/lib/telegram-daily.mjs';
import { telegramRequest } from '../app/lib/telegram-client.mjs';

const token = '123456:abcdefghijklmnopqrstuvwxyz123456', secret = 'test_secret_abcdefghijklmnopqrstuvwxyz123456';
const good = { url: WEBHOOK_URL, allowed_updates: ALLOWED_UPDATES, max_connections: 4, pending_update_count: 2 };
// A fake Telegram: records calls, serves getMe and a webhook state that setWebhook changes.
function telegram({ username = 'focused_edu_bot', webhook = {}, failSend = false } = {}) {
    const calls = []; let info = { ...webhook }; let commands = [];
    const fetchImpl = async (url, options) => {
        const method = url.split('/').pop(); const payload = JSON.parse(options.body); calls.push({ method, payload });
        const reply = (result, ok = true, status = 200) => ({ ok: ok && status < 400, status, json: async () => ({ ok, result }) });
        if (method === 'getMe') return reply({ username });
        if (method === 'getWebhookInfo') return reply(info);
        if (method === 'setMyCommands') { commands = payload.commands; return reply(true); }
        if (method === 'getMyCommands') return reply(commands);
        if (method === 'setWebhook') { info = { url: payload.url, allowed_updates: payload.allowed_updates, max_connections: payload.max_connections }; return reply(true); }
        if (failSend) return reply(null, false, 400);
        return reply({ message_id: 1 });
    };
    return { calls, fetchImpl };
}

test('status reports a healthy, an unregistered and a mismatched webhook', async () => {
    assert.equal((await readTelegramStatus({ token, secret, fetchImpl: telegram({ webhook: good }).fetchImpl })).matches, true);
    const none = await readTelegramStatus({ token, secret, fetchImpl: telegram().fetchImpl });
    assert.equal(none.registered, false); assert.equal(none.matches, false);
    const other = await readTelegramStatus({ token, secret, fetchImpl: telegram({ webhook: { ...good, url: 'https://elsewhere.example/hook' } }).fetchImpl });
    assert.equal(other.registered, true); assert.equal(other.pointsHere, false);
    assert.equal(webhookSummary({ ...good, max_connections: 40 }).matches, false);
    assert.equal(webhookSummary({ ...good, allowed_updates: ['message'] }).matches, false);
});

test('status says plainly when the server settings are missing, and never contains the token or secret', async () => {
    const missing = await readTelegramStatus({ token: '', secret, fetchImpl: async () => { throw new Error('must not be called'); } });
    assert.equal(missing.tokenAndSecretSet, false); assert.match(missing.problem, /missing or malformed/);
    const failing = await readTelegramStatus({ token, secret, fetchImpl: async () => { throw new Error(`boom ${token}`); } });
    assert.equal(failing.reachable, false);
    for (const result of [missing, failing, await readTelegramStatus({ token, secret, fetchImpl: telegram({ webhook: { ...good, last_error_message: 'Wrong response: 401' } }).fetchImpl })])
        assert.ok(!JSON.stringify(result).includes(token) && !JSON.stringify(result).includes(secret));
    assert.equal(webhookSummary({ ...good, last_error_message: 'Wrong response from the webhook: 401' }).lastError, 'Wrong response from the webhook: 401');
});

test('registering points Telegram at our endpoint and verifies the readback', async () => {
    const { calls, fetchImpl } = telegram();
    const result = await registerTelegramWebhook({ token, secret, fetchImpl });
    assert.equal(result.matches, true);
    const set = calls.find(call => call.method === 'setWebhook').payload;
    assert.equal(set.url, WEBHOOK_URL); assert.equal(set.secret_token, secret); assert.equal(set.drop_pending_updates, false); assert.deepEqual(set.allowed_updates, ['message', 'callback_query']);
});

test('registering refuses another bot\'s token and an unrelated webhook, and changes nothing', async () => {
    for (const setup of [telegram({ username: 'some_other_bot' }), telegram({ webhook: { url: 'https://elsewhere.example/hook' } })]) {
        await assert.rejects(registerTelegramWebhook({ token, secret, fetchImpl: setup.fetchImpl }), /nothing was changed/);
        assert.ok(!setup.calls.some(call => call.method === 'setWebhook'));
    }
    await assert.rejects(registerTelegramWebhook({ token, secret: 'short', fetchImpl: async () => {} }), /missing or malformed/);
});

test('every daily question fits Telegram quiz limits and its correct option is present', () => {
    assert.ok(dailyQuestions.length >= 30, 'a month of questions');
    for (const question of dailyQuestions) {
        const payload = quizPayload(question, '@channel');
        assert.ok(payload.question.length <= LIMITS.question, question.id);
        assert.ok(payload.options.length >= 2 && payload.options.length <= 10 && payload.options.every(option => option.length > 0 && option.length <= LIMITS.option), question.id);
        assert.ok(payload.explanation.length > 0 && payload.explanation.length <= LIMITS.explanation, question.id);
        assert.equal(payload.options[payload.correct_option_id], question.answer, question.id);
        assert.equal(payload.type, 'quiz'); assert.equal(payload.is_anonymous, true);
    }
});

test('daily questions are exact copies of the practice modules', () => {
    const source = new Map(mockExams.flatMap(exam => exam.questions).map(question => [question.id, question]));
    for (const item of dailyQuestions) {
        const original = source.get(item.id);
        assert.ok(original, item.id);
        assert.deepEqual([item.prompt, item.options, [item.answer], item.explanation], [original.prompt, original.options, original.answers, original.explanation], item.id);
    }
});

test('explanations are cut at a sentence when too long', () => {
    const long = 'First sentence here. ' + 'Second sentence is quite a bit longer than the first one is. '.repeat(5);
    const cut = clipExplanation(long);
    assert.ok(cut.length <= LIMITS.explanation && cut.startsWith('First sentence here.') && cut.endsWith('.') && long.startsWith(cut), 'ends on a whole sentence');
    assert.ok(cut.length < long.length);
    assert.ok(clipExplanation('x'.repeat(400)).length <= LIMITS.explanation);
    assert.equal(clipExplanation('Short.'), 'Short.');
});

test('the daily post sends one quiz then one link to the practice centre, and the question changes by day', async () => {
    const { calls, fetchImpl } = telegram();
    const noon = Date.UTC(2026, 11, 10, 7);
    const posted = await postQuestionOfTheDay({ token, chatId: '@focused019', now: noon, fetchImpl });
    assert.deepEqual(calls.map(call => call.method), ['sendPoll', 'sendMessage']);
    assert.equal(calls[0].payload.chat_id, '@focused019');
    assert.equal(posted.questionId, questionOfTheDay(noon).id);
    assert.notEqual(questionOfTheDay(noon).id, questionOfTheDay(noon + 86400000).id);
    assert.equal(linkPayload('@x').reply_markup.inline_keyboard[0][0].url, 'https://focused-edu.vercel.app/mock-exams/sat');
    await assert.rejects(postQuestionOfTheDay({ token, now: noon, fetchImpl: telegram({ failSend: true }).fetchImpl }), error => !error.message.includes(token));
});

test('the cron route accepts only the exact bearer secret and stays closed without one', () => {
    const cron = 'cron_secret_abcdefghijklmnop';
    assert.equal(cronAuthorized('Bearer ' + cron, cron), true);
    for (const header of [null, '', cron, 'Bearer wrong', 'Bearer ' + cron + 'x', 'bearer ' + cron]) assert.equal(cronAuthorized(header, cron), false, String(header));
    assert.equal(cronAuthorized('Bearer ', ''), false); assert.equal(cronAuthorized('Bearer short', 'short'), false); assert.equal(cronAuthorized('Bearer undefined', undefined), false);
});

test('the Telegram client still rejects methods outside its allow-list but now allows polls', async () => {
    await assert.rejects(telegramRequest(token, 'banChatMember'), /configuration is invalid/);
    assert.equal(await telegramRequest(token, 'sendPoll', {}, { fetchImpl: async () => ({ ok: true, status: 200, json: async () => ({ ok: true, result: 1 }) }) }), 1);
});

test('updating the command menu sends the bot\'s own command list to private chats only, after checking the bot', async () => {
    const { calls, fetchImpl } = telegram();
    const result = await updateBotCommands({ token, secret, fetchImpl });
    assert.ok(result.commandCount >= 30);
    const set = calls.find(call => call.method === 'setMyCommands').payload;
    assert.deepEqual(set.scope, { type: 'all_private_chats' }); assert.ok(set.commands.some(entry => entry.command === 'menu'));
    const other = telegram({ username: 'some_other_bot' });
    await assert.rejects(updateBotCommands({ token, secret, fetchImpl: other.fetchImpl }), /nothing was changed/);
    assert.ok(!other.calls.some(call => call.method === 'setMyCommands'));
});
