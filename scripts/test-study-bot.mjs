import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dispatchStudyUpdate, makeStudyPlan, STUDY_QUESTIONS, STUDY_BOT_COMMANDS, FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME } from '../app/lib/focused-study-bot.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';
import { configureStudyWebhook, STUDY_WEBHOOK_URL } from './configure-study-webhook.mjs';

// Controlled Telegram fixtures; no real message, user lookup or API call.
const msg = text => ({ message: { chat: { id: 123, type: 'private' }, from: { id: 123, is_bot: false }, text } });
const callback = data => ({ callback_query: { id: 'test-callback', from: { id: 123 }, message: { chat: { id: 123, type: 'private' } }, data } });
const first = text => dispatchStudyUpdate(msg(text))[0]?.payload;
let passed = 0;
async function test(name, run) { await run(); passed++; console.log('PASS ' + name); }

await test('Only explicit requests in matching private user chats produce replies', () => {
    for (const update of [null, {}, { channel_post: msg('/start').message }, msg('hello'), msg('explain this private document'), msg('/start'.repeat(100)), { message: { ...msg('/start').message, chat: { id: -123, type: 'group' } } }, { message: { ...msg('/start').message, from: { id: 456 } } }, { message: { ...msg('/start').message, from: { id: 123, is_bot: true } } }]) assert.deepEqual(dispatchStudyUpdate(update), []);
    assert.match(first('/start').text, /FocusED/);
    assert.equal(first('/start').reply_markup.inline_keyboard[0][0].web_app.url, FOCUSED_ORIGIN+'/telegram');
});
await test('Commands are anchored and addressed commands match this bot', () => {
    assert.deepEqual(dispatchStudyUpdate(msg('/help@another_bot')), []);
    assert.deepEqual(dispatchStudyUpdate(msg('please /help')), []);
    assert.match(first('/HELP@'+FOCUSED_BOT_USERNAME).text, /study companion/);
    assert.deepEqual(dispatchStudyUpdate(msg('/help@cwp_gulistan_bot')), []);
    assert.match(first('/starter').text, /Use \/help/);
});
await test('Every original question can be checked without prior chat state', () => {
    assert.equal(STUDY_QUESTIONS.length, 9);
    assert.equal(new Set(STUDY_QUESTIONS.map(q => q.id)).size, 9);
    for (const question of STUDY_QUESTIONS) {
        assert.match(first(`/answer ${question.id} ${question.answer.toLowerCase()}`).text, /^Correct\./);
        const wrong = question.answer === 'A' ? 'B' : 'A';
        assert.match(first(`/answer ${question.id} ${wrong}`).text, /^Review this one\./);
        assert.equal(dispatchStudyUpdate(callback(`answer:${question.id}:${question.answer}`))[0].method, 'answerCallbackQuery');
        assert.match(dispatchStudyUpdate(callback(`answer:${question.id}:${question.answer}`))[1].payload.text, /^Correct\./);
    }
});
await test('Mathematical and computing keys agree with independent calculations', () => {
    const value = id => { const q = STUDY_QUESTIONS.find(item => item.id === id); return q.choices[q.answer.charCodeAt(0) - 65]; };
    assert.equal(Number(value('maths-derivative')), 3 * 2 ** 2);
    assert.equal(value('maths-limit'), '1/6');
    assert.ok(Math.abs((Math.sqrt(9.0001) - 3) / 0.0001 - 1 / 6) < 0.00001);
    assert.equal(Number(value('maths-integral')), 3 ** 2 - 0 ** 2);
    assert.equal(Number(value('computing-binary')), parseInt('10110', 2));
    assert.equal(Number(value('computing-kib')), 2 * 2 ** 10);
    assert.equal(value('computing-bcd'), [...String(25)].map(digit => Number(digit).toString(2).padStart(4, '0')).join(' '));
    assert.match(first('/help').text, /computing drills cover data representation/);
});
await test('Subject menus, next buttons and answer buttons remain stateless and bounded', () => {
    for (const subject of ['maths', 'ielts', 'computing']) {
        for (let index = 0; index < 6; index++) {
            const action = dispatchStudyUpdate(callback(`practice:${subject}:${index}`))[1];
            assert.match(action.payload.text, /original micro-practice/);
            for (const row of action.payload.reply_markup.inline_keyboard) for (const button of row) if (button.callback_data) {
                assert.ok(Buffer.byteLength(button.callback_data) <= 64);
                assert.equal(dispatchStudyUpdate(callback(button.callback_data)).length, 2);
            }
        }
    }
    for (const text of ['/practice', '/practice unknown', '/practice maths -1', '/practice maths 1000', '/practice maths 1 extra']) assert.match(first(text).text, /Choose a short/);
});
await test('Malformed callback requests cannot choose arbitrary content or recipients', () => {
    const bad = callback('answer:unknown:A');
    assert.equal(dispatchStudyUpdate(bad).length, 1);
    assert.equal(dispatchStudyUpdate(bad)[0].method, 'answerCallbackQuery');
    for (const update of [{ callback_query: { ...bad.callback_query, id: '' } }, { callback_query: { ...bad.callback_query, data: 'x'.repeat(65) } }, { callback_query: { ...bad.callback_query, message: null } }, { callback_query: { ...bad.callback_query, from: { id: 456 } } }, { callback_query: { ...bad.callback_query, data: 'send:456:anything' } }]) {
        assert.ok(dispatchStudyUpdate(update).every(action => action.method !== 'sendMessage'));
    }
    assert.match(first('/answer maths-derivative D').text, /Use the task ID/);
    assert.match(first('/answer maths-derivative B extra').text, /Use the task ID/);
});
await test('Plans total the requested whole minutes and do not promise reminders', () => {
    for (let minutes = 10; minutes <= 120; minutes++) { const p = makeStudyPlan(minutes); assert.equal(p.read + p.example + p.practice + p.review, minutes); assert.ok(p.practice >= p.read); }
    for (const bad of [9, 121, NaN, Infinity, '25', 25.5]) assert.equal(makeStudyPlan(bad), null);
    assert.match(first('/plan').text, /^25-minute/);
    for (const bad of ['/plan -1', '/plan 25.5', '/plan 121', '/plan 25 ignored']) assert.match(first(bad).text, /Choose 10–120/);
    assert.match(first('/plan 25').text, /not a saved schedule or reminder/);
});
await test('Legacy account commands redirect to authenticated website tools', () => {
    for (const [command, pathname] of [['connect', '/profile'], ['profile', '/profile'], ['classes', '/classes'], ['teacher', '/classes'], ['ai', '/assistant'], ['premium', '/premium'], ['install', '/install']]) {
        assert.equal(first('/' + command).reply_markup.inline_keyboard[0][0].url, FOCUSED_ORIGIN + pathname);
    }
    assert.match(first('/connect').text, /linking is not enabled/);
    assert.doesNotMatch(first('/premium').text, /unlimited/i);
});
await test('Stop and subscription controls never create a broadcast or subscriber state', () => {
    assert.match(first('/stop').text, /no automatic messages or broadcasts/i);
    for (const command of ['subscribe', 'unsubscribe', 'broadcast']) assert.match(first('/' + command).text, /No subscriptions, broadcasts/);
    assert.match(first('/privacy').text, /do not read your FocusED account/);
    assert.match(first('/privacy').text, /requires your normal FocusED sign-in/);
    assert.deepEqual(dispatchStudyUpdate({}), []);
});
await test('Public links and message sizes use the exact approved origin', () => {
    const all = [...STUDY_BOT_COMMANDS.map(c => '/' + c.command), '/study', '/practice maths', '/practice ielts', '/practice computing', '/answer maths-derivative B', '/plan 120', '/teacher', '/premium', '/connect'];
    for (const command of all) for (const action of dispatchStudyUpdate(msg(command))) {
        assert.equal(action.method, 'sendMessage'); assert.equal(action.payload.chat_id, 123); assert.ok(action.payload.text.length <= 4096); assert.equal(action.payload.parse_mode, undefined);
        for (const row of action.payload.reply_markup?.inline_keyboard || []) for (const button of row) {
            if (button.url) assert.equal(new URL(button.url).origin, FOCUSED_ORIGIN);
            if (button.web_app) assert.equal(new URL(button.web_app.url).origin, FOCUSED_ORIGIN);
        }
    }
    for (const c of STUDY_BOT_COMMANDS) { assert.match(c.command, /^[a-z_]{1,32}$/); assert.ok(c.description.length <= 256); }
});
await test('Dispatcher and standalone launcher do not load AI or private database clients', () => {
    const code = readFileSync('app/lib/focused-study-bot.mjs', 'utf8') + readFileSync('scripts/bot.mjs', 'utf8');
    assert.doesNotMatch(code, /supabase|SERVICE_ROLE|generateContent|GoogleGenerativeAI|gemini-1\.5|setInterval|setTimeout/);
    assert.match(readFileSync('scripts/bot.mjs', 'utf8'), /if \(webhook\.url\) throw/);
});
await test('Telegram transport bounds requests and redacts token-bearing failures', async () => {
    let request;
    assert.equal(await telegramRequest('private-test-token', 'getMe', {}, { fetchImpl: async (url, options) => { request = { url, options }; return { ok: true, json: async () => ({ ok: true, result: 'accepted' }) }; } }), 'accepted');
    assert.equal(request.options.method, 'POST'); assert.ok(request.options.signal instanceof AbortSignal);
    const failure = () => { throw new Error('https://api.telegram.org/botprivate-test-token/getMe'); };
    await assert.rejects(telegramRequest('private-test-token', 'getMe', {}, { fetchImpl: failure }), error => !error.message.includes('private-test-token') && /could not be reached/.test(error.message));
    await assert.rejects(telegramRequest('private-test-token', 'sendBroadcast'), /configuration is invalid/);
    await assert.rejects(telegramRequest('private-test-token', 'getMe', {}, { fetchImpl: async () => ({ ok: false, status: 401, json: async () => ({ ok: false, description: 'private-test-token' }) }) }), error => !error.message.includes('private-test-token') && /HTTP 401/.test(error.message));
    for (const result of [null, [], 'private-test-token', { ok: 'true' }]) await assert.rejects(telegramRequest('private-test-token', 'getMe', {}, { fetchImpl: async () => ({ ok: true, status: 200, json: async () => result }) }), error => !error.message.includes('private-test-token') && /HTTP 200/.test(error.message));
    await assert.rejects(telegramRequest('private-test-token', 'getMe', {}, { fetchImpl: async () => ({ ok: true, json: async () => { throw new Error('private-test-token'); } }) }), error => !error.message.includes('private-test-token') && /invalid response/.test(error.message));
});
await test('Profile setup checks bot identity and uses only metadata methods', async () => {
    const original = { argv: process.argv, token: process.env.TELEGRAM_BOT_TOKEN, fetch: globalThis.fetch, log: console.log, exitCode: process.exitCode };
    const calls = [], output = [];
    const saved = { description: '', short_description: '', commands: [], menu_button: { type: 'default' } };
    let username = FOCUSED_BOT_USERNAME;
    try {
        process.env.TELEGRAM_BOT_TOKEN = 'private-test-token';
        process.argv = [process.execPath, 'scripts/setup-study-bot.mjs', '--apply'];
        console.log = value => output.push(value);
        globalThis.fetch = async (url, options) => {
            const method = new URL(url).pathname.split('/').at(-1), payload = JSON.parse(options.body);
            calls.push({ method, payload });
            let result;
            if (method === 'getMe') result = { username, first_name: 'FocusED' };
            else if (method === 'setMyDescription') { saved.description = payload.description; result = true; }
            else if (method === 'setMyShortDescription') { saved.short_description = payload.short_description; result = true; }
            else if (method === 'setMyCommands') { saved.commands = payload.commands; assert.deepEqual(payload.scope, { type: 'all_private_chats' }); result = true; }
            else if (method === 'setChatMenuButton') { saved.menu_button = payload.menu_button; result = true; }
            else if (method === 'getMyDescription') result = { description: saved.description };
            else if (method === 'getMyShortDescription') result = { short_description: saved.short_description };
            else if (method === 'getMyCommands') result = saved.commands;
            else if (method === 'getChatMenuButton') result = saved.menu_button;
            else if (method === 'getWebhookInfo') result = { url: '', pending_update_count: 0 };
            else assert.fail('Profile setup attempted an unexpected API method: ' + method);
            return { ok: true, status: 200, json: async () => ({ ok: true, result }) };
        };
        await import('./setup-study-bot.mjs?profile-test=apply');
        assert.equal(JSON.parse(output.at(-1)).metadataMatches, true);
        assert.ok(saved.description.length <= 512); assert.ok(saved.short_description.length <= 120);
        assert.equal(calls.filter(call => call.method.startsWith('set')).length, 4);
        assert.deepEqual(saved.commands, STUDY_BOT_COMMANDS);
        assert.deepEqual(saved.menu_button, {type:'web_app',text:'Open FocusED',web_app:{url:FOCUSED_ORIGIN+'/telegram'}});
        calls.length = 0; process.argv[2] = '--check';
        await import('./setup-study-bot.mjs?profile-test=check');
        assert.ok(calls.every(call => call.method.startsWith('get')));
        calls.length = 0; process.argv[2] = '--dry-run';
        await import('./setup-study-bot.mjs?profile-test=dry-run');
        assert.equal(calls.length, 0); assert.equal(JSON.parse(output.at(-1)).mode, 'dry-run');
        calls.length = 0; process.argv[2] = '--apply'; username = 'another_bot';
        await assert.rejects(import('./setup-study-bot.mjs?profile-test=wrong-identity'), /does not identify the intended FocusED bot/);
        assert.deepEqual(calls.map(call => call.method), ['getMe']);
    } finally {
        process.argv = original.argv; globalThis.fetch = original.fetch; console.log = original.log; process.exitCode = original.exitCode;
        if (original.token === undefined) delete process.env.TELEGRAM_BOT_TOKEN; else process.env.TELEGRAM_BOT_TOKEN = original.token;
    }
});

function webhookFixture(overrides = {}) {
    const calls = [], token = 'private-test-token', secret = 'private-test-secret-' + 'x'.repeat(32);
    let applied = false;
    const state = { username: FOCUSED_BOT_USERNAME, name: 'FocusED', deployment: 'dpl_VerifiedFixture', homepageStatus: 200, ready: true, unauthorizedStatus: 401, existingUrl: '', readbackUrl: STUDY_WEBHOOK_URL, allowedUpdates: ['message', 'callback_query'], maxConnections: 4, ...overrides };
    const fetchImpl = async (url, options = {}) => {
        assert.ok(options.signal instanceof AbortSignal);
        calls.push({ url, options });
        if (state.networkError) throw new Error(token + secret);
        const parsed = new URL(url);
        if (parsed.origin === 'https://api.telegram.org') {
            const method = parsed.pathname.split('/').at(-1);
            let result;
            if (method === 'getMe') result = { username: state.username, first_name: state.name };
            else if (method === 'getWebhookInfo') result = {
                url: applied ? state.readbackUrl : state.existingUrl, pending_update_count: 7,
                allowed_updates: state.allowedUpdates, max_connections: state.maxConnections,
                last_error_message: token + secret,
            };
            else if (method === 'setWebhook') { applied = true; result = true; }
            else assert.fail('Unexpected Telegram method in webhook fixture: ' + method);
            return new Response(JSON.stringify({ ok: true, result }), { status: 200 });
        }
        assert.equal(options.redirect, 'manual'); assert.equal(options.cache, 'no-store');
        assert.equal(options.headers?.['X-Telegram-Bot-Api-Secret-Token'], undefined);
        assert.equal(options.headers?.['x-telegram-bot-api-secret-token'], undefined);
        if (url === FOCUSED_ORIGIN + '/') return new Response(`<html${state.deployment ? ` data-dpl-id="${state.deployment}"` : ''}></html>`, { status: state.homepageStatus });
        assert.equal(url, STUDY_WEBHOOK_URL);
        if (options.method === 'POST') { assert.equal(options.body, '{}'); return new Response('{}', { status: state.unauthorizedStatus }); }
        return new Response(JSON.stringify({ service: 'FocusED study bot', ready: state.ready }), { status: 200 });
    };
    return { calls, config: { expectedDeployment: 'dpl_VerifiedFixture', token, secret, fetchImpl } };
}
const telegramMethods = fixture => fixture.calls.filter(call => new URL(call.url).origin === 'https://api.telegram.org').map(call => new URL(call.url).pathname.split('/').at(-1));
await test('Webhook default check is read-only, exact-origin and redacts readback', async () => {
    const fixture = webhookFixture();
    const report = await configureStudyWebhook(fixture.config);
    assert.deepEqual(telegramMethods(fixture), ['getMe', 'getWebhookInfo']);
    assert.equal(report.mode, '--check'); assert.equal(report.webhookConfigured, false); assert.equal(report.webhookMatches, false);
    assert.equal(report.observedDeployment, fixture.config.expectedDeployment); assert.equal(report.deploymentMatches, true);
    assert.equal(report.productionReady, true); assert.equal(report.unauthenticatedRequestsRejected, true);
    assert.equal(report.pendingUpdates, 7); assert.equal(report.lastErrorPresent, true);
    assert.ok(!JSON.stringify(report).includes(fixture.config.token)); assert.ok(!JSON.stringify(report).includes(fixture.config.secret));
    const publicCalls = fixture.calls.filter(call => new URL(call.url).origin !== 'https://api.telegram.org');
    assert.deepEqual(publicCalls.map(call => [call.url, call.options.method || 'GET']), [[FOCUSED_ORIGIN + '/', 'GET'], [STUDY_WEBHOOK_URL, 'GET'], [STUDY_WEBHOOK_URL, 'POST']]);
});
await test('Webhook apply preserves pending requests and verifies exact Telegram readback', async () => {
    const fixture = webhookFixture();
    const report = await configureStudyWebhook({ ...fixture.config, mode: '--apply' });
    assert.deepEqual(telegramMethods(fixture), ['getMe', 'getWebhookInfo', 'setWebhook', 'getWebhookInfo']);
    const mutation = fixture.calls.find(call => call.url.endsWith('/setWebhook'));
    assert.equal(fixture.calls.indexOf(mutation), 5, 'Identity, deployment, readiness, unauthorized rejection and existing webhook must be checked first.');
    assert.deepEqual(JSON.parse(mutation.options.body), { url: STUDY_WEBHOOK_URL, secret_token: fixture.config.secret, allowed_updates: ['message', 'callback_query'], drop_pending_updates: false, max_connections: 4 });
    assert.equal(report.webhookMatches, true); assert.equal(report.pendingUpdates, 7);
    assert.equal(report.maxConnections, 4); assert.deepEqual(report.allowedUpdates, ['message', 'callback_query']);
    const same = webhookFixture({ existingUrl: STUDY_WEBHOOK_URL });
    assert.equal((await configureStudyWebhook({ ...same.config, mode: '--apply' })).webhookMatches, true);
});
await test('Webhook apply fails closed before mutation when any preflight is unproven', async () => {
    const cases = [
        [{}, { expectedDeployment: undefined }, /requires EXPECTED_DPL/],
        [{}, { expectedDeployment: 'dpl_wrong/endpoint' }, /exact deployment identifier/],
        [{}, { secret: 'short' }, /TELEGRAM_WEBHOOK_SECRET/],
        [{ username: 'another_bot' }, {}, /intended FocusED bot/],
        [{ homepageStatus: 302 }, {}, /not publicly available/],
        [{ deployment: '' }, {}, /identifier is missing/],
        [{ deployment: 'dpl_UnverifiedFixture' }, {}, /does not match EXPECTED_DPL/],
        [{ ready: false }, {}, /not ready/],
        [{ ready: 'true' }, {}, /not ready/],
        [{ unauthorizedStatus: 200 }, {}, /did not reject/],
        [{ existingUrl: 'https://private.invalid/do-not-print' }, {}, /unrelated Telegram webhook/],
        [{ networkError: true }, {}, /could not be reached/],
    ];
    for (const [state, config, pattern] of cases) {
        const fixture = webhookFixture(state);
        await assert.rejects(configureStudyWebhook({ ...fixture.config, ...config, mode: '--apply' }), error => pattern.test(error.message) && !error.message.includes(fixture.config.token) && !error.message.includes(fixture.config.secret) && !error.message.includes('private.invalid'));
        assert.ok(!telegramMethods(fixture).includes('setWebhook'));
    }
    for (const state of [{ readbackUrl: '' }, { allowedUpdates: ['message'] }, { allowedUpdates: ['message', 'callback_query', 'channel_post'] }, { maxConnections: 40 }]) {
        const fixture = webhookFixture(state);
        await assert.rejects(configureStudyWebhook({ ...fixture.config, mode: '--apply' }), /readback does not match/);
        assert.equal(telegramMethods(fixture).filter(method => method === 'setWebhook').length, 1);
    }
});
console.log(`\n${passed} study-bot checks passed. No external messages sent.`);
