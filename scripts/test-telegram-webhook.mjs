import test from 'node:test';
import assert from 'node:assert/strict';
import { handleTelegramWebhook, telegramWebhookReady } from '../app/lib/telegram-webhook.mjs';

const token = '123456:abcdefghijklmnopqrstuvwxyz123456', secret = 'test_secret_abcdefghijklmnopqrstuvwxyz123456';
const update = { update_id: 101, message: { chat: { id: 123, type: 'private' }, from: { id: 123, is_bot: false }, text: '/study' } };
const request = (body = update, header = secret) => new Request('https://focused.example/api/telegram', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': header }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const setup = (overrides = {}) => { const calls = []; return { calls, options: { token, secret, recent: new Map(), dispatch: input => [{ method: 'sendMessage', payload: { chat_id: input.message.chat.id, text: 'FocusED original practice.' } }], fetchImpl: async (url, init) => { calls.push({ url, payload: JSON.parse(init.body) }); return Response.json({ ok: true }); }, ...overrides } }; };

test('Only a configured secret-authenticated webhook may trigger Telegram actions', async () => {
    const { calls, options } = setup();
    assert.equal(telegramWebhookReady(token, secret), true); assert.equal(telegramWebhookReady(token, 'short'), false);
    assert.equal((await handleTelegramWebhook(request(), { ...options, token: '' })).status, 503);
    assert.equal((await handleTelegramWebhook(request(update, 'wrong'), options)).status, 401);
    assert.equal(calls.length, 0);
});
test('Malformed, oversized, group and bot-originated updates send nothing', async () => {
    const { calls, options } = setup();
    for (const body of ['not-json', {}, { ...update, update_id: -1 }]) assert.equal((await handleTelegramWebhook(request(body), options)).status, 400);
    assert.equal((await handleTelegramWebhook(request('x'.repeat(32769)), options)).status, 413);
    assert.equal((await handleTelegramWebhook(request({ ...update, message: { ...update.message, chat: { id: 123, type: 'group' } } }), options)).body.ignored, true);
    assert.equal((await handleTelegramWebhook(request({ ...update, message: { ...update.message, from: { is_bot: true } } }), options)).body.ignored, true);
    assert.equal(calls.length, 0);
});
test('A private command sends only its own derived response and a warm-worker duplicate is ignored', async () => {
    const { calls, options } = setup();
    assert.equal((await handleTelegramWebhook(request(), options)).body.sent, 1);
    assert.equal((await handleTelegramWebhook(request(), options)).body.duplicate, true);
    assert.equal(calls.length, 1); assert.equal(calls[0].payload.chat_id, 123);
    assert.ok(calls[0].url.startsWith('https://api.telegram.org/bot'));
});
test('Dispatcher mistakes cannot send to another chat or invoke arbitrary Telegram methods', async () => {
    for (const action of [{ method: 'sendMessage', payload: { chat_id: 999, text: 'Wrong recipient' } }, { method: 'deleteWebhook', payload: {} }, { method: 'answerCallbackQuery', payload: { callback_query_id: 'unrelated' } }]) {
        const { calls, options } = setup({ dispatch: () => [action] });
        assert.equal((await handleTelegramWebhook(request(), options)).status, 503); assert.equal(calls.length, 0);
    }
});
test('A transport failure permits Telegram retry while a user block does not create a retry loop', async () => {
    let failing = true;
    const { options } = setup({ fetchImpl: async () => { if (failing) throw new Error('Transport unavailable'); return Response.json({ ok: true }); } });
    assert.equal((await handleTelegramWebhook(request(), options)).status, 503); assert.equal(options.recent.size, 0);
    failing = false; assert.equal((await handleTelegramWebhook(request(), options)).status, 200);
    const blocked = setup({ fetchImpl: async () => Response.json({ ok: false, error_code: 403 }, { status: 403 }) });
    assert.equal((await handleTelegramWebhook(request(), blocked.options)).status, 200);
});
test('Stateless callbacks may acknowledge only their own callback and private chat', async () => {
    const callback = { update_id: 102, callback_query: { id: 'cb-1', from: { id: 123, is_bot: false }, message: update.message, data: 'answer:original:A' } };
    const { calls, options } = setup({ dispatch: () => [{ method: 'answerCallbackQuery', payload: { callback_query_id: 'cb-1' } }, { method: 'sendMessage', payload: { chat_id: 123, text: 'Worked explanation.' } }] });
    assert.equal((await handleTelegramWebhook(request(callback), options)).body.sent, 2); assert.equal(calls.length, 2);
});
