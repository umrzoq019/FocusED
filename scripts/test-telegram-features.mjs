import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { dailyQuestions } from '../content/daily-questions.mjs';
import { STUDY_BOT_COMMANDS, FOCUSED_ORIGIN, dispatchStudyUpdate } from '../app/lib/focused-study-bot.mjs';
import { TELEGRAM_FEATURES, TELEGRAM_FEATURE_GROUPS } from '../app/lib/telegram-features.mjs';

const msg = text => ({ message: { chat: { id: 123, type: 'private' }, from: { id: 123, is_bot: false }, text } });
const callback = data => ({ callback_query: { id: 'cb', from: { id: 123 }, message: { chat: { id: 123, type: 'private' } }, data } });
const buttons = action => (action.payload.reply_markup?.inline_keyboard || []).flat();
const pathOf = href => href.split('?')[0];

test('every page in the website sidebar is reachable from the bot', () => {
    const sidebar = readFileSync('app/components/Sidebar.js', 'utf8');
    const linked = new Set([...sidebar.matchAll(/href:\s*'(\/[^']*)'/g)].map(match => pathOf(match[1])));
    const offered = new Set(TELEGRAM_FEATURES.map(item => pathOf(item.href)));
    const missing = [...linked].filter(path => !offered.has(path));
    assert.deepEqual(missing, [], 'Sidebar pages missing from app/lib/telegram-features.mjs: ' + missing.join(', '));
});

test('every feature points at a real page and the catalogue has no duplicates', () => {
    for (const item of TELEGRAM_FEATURES) {
        assert.ok(existsSync('app' + pathOf(item.href) + '/page.js'), item.href + ' has no page');
        assert.ok(item.title && item.detail && item.icon, item.key);
    }
    for (const field of ['key', 'href']) assert.equal(new Set(TELEGRAM_FEATURES.map(item => item[field])).size, TELEGRAM_FEATURES.length, 'duplicate ' + field);
    const commands = TELEGRAM_FEATURES.filter(item => item.command).map(item => item.command);
    assert.equal(new Set(commands).size, commands.length, 'duplicate command');
});

test('every feature command is in the bot menu list and opens its page inside Telegram', () => {
    const registered = new Set(STUDY_BOT_COMMANDS.map(entry => entry.command));
    for (const item of TELEGRAM_FEATURES.filter(entry => entry.command && !['sat', 'ielts'].includes(entry.command))) {
        assert.ok(registered.has(item.command), '/' + item.command + ' is not in STUDY_BOT_COMMANDS');
        const actions = dispatchStudyUpdate(msg('/' + item.command));
        assert.ok(actions.some(action => buttons(action).some(button => button.web_app?.url === FOCUSED_ORIGIN + item.href)), '/' + item.command + ' does not open ' + item.href);
    }
    for (const command of ['sat', 'ielts']) {
        const actions = dispatchStudyUpdate(msg('/' + command));
        assert.equal(actions.length, 2);
        assert.ok(buttons(actions[0]).some(button => button.web_app?.url === FOCUSED_ORIGIN + '/mock-exams/' + command));
    }
    assert.ok(registered.has('menu'));
    assert.ok(STUDY_BOT_COMMANDS.length <= 100);
});

test('/menu lists every group, and each group lists every feature in it', () => {
    const [main] = dispatchStudyUpdate(msg('/menu'));
    const groupButtons = buttons(main).filter(button => button.callback_data);
    assert.deepEqual(groupButtons.map(button => button.callback_data), TELEGRAM_FEATURE_GROUPS.map(group => 'menu:' + group.key));
    assert.ok(buttons(main).some(button => button.web_app?.url === FOCUSED_ORIGIN + '/telegram'));
    for (const group of TELEGRAM_FEATURE_GROUPS) {
        const actions = dispatchStudyUpdate(callback('menu:' + group.key));
        assert.equal(actions[0].method, 'answerCallbackQuery');
        const urls = buttons(actions[1]).filter(button => button.web_app).map(button => button.web_app.url);
        assert.deepEqual(urls, group.items.map(item => FOCUSED_ORIGIN + item.href), group.key);
        assert.ok(buttons(actions[1]).some(button => button.callback_data === 'menu:main'), 'a way back');
        assert.ok(actions[1].payload.text.length <= 4096);
    }
    assert.equal(dispatchStudyUpdate(callback('menu:main'))[1].payload.text.startsWith('Everything in FocusED'), true);
    for (const bad of ['menu:', 'menu:admin_all', 'menu:nope', 'menu:../x', 'menu:' + 'x'.repeat(80)]) {
        const actions = dispatchStudyUpdate(callback(bad));
        assert.ok(actions.length === 0 || actions[0].payload.text?.includes('unavailable'), bad);
    }
});

test('every button stays on the approved origin and inside Telegram size limits', () => {
    const commands = [...STUDY_BOT_COMMANDS.map(entry => '/' + entry.command), '/menu', '/practice sat', '/practice sat 40'];
    for (const text of commands) for (const action of dispatchStudyUpdate(msg(text))) {
        assert.ok(action.payload.text.length <= 4096);
        for (const button of buttons(action)) {
            if (button.callback_data) assert.ok(Buffer.byteLength(button.callback_data) <= 64, button.callback_data);
            for (const link of [button.url, button.web_app?.url].filter(Boolean)) assert.equal(new URL(link).origin, FOCUSED_ORIGIN);
        }
    }
});

test('SAT Math questions can be answered in the chat, right and wrong, with stateless buttons', () => {
    assert.ok(dailyQuestions.length >= 30);
    for (const item of dailyQuestions) {
        const letter = String.fromCharCode(65 + item.options.indexOf(item.answer));
        const wrong = letter === 'A' ? 'B' : 'A';
        const right = dispatchStudyUpdate(callback(`answer:${item.id}:${letter}`));
        assert.match(right[1].payload.text, /^Correct\./); assert.ok(right[1].payload.text.includes(item.explanation.slice(0, 20)));
        assert.match(dispatchStudyUpdate(callback(`answer:${item.id}:${wrong}`))[1].payload.text, /^Review this one\./);
        assert.match(dispatchStudyUpdate(msg(`/answer ${item.id} ${letter.toLowerCase()}`))[0].payload.text, /^Correct\./);
    }
    for (let index = 0; index < 45; index++) {
        const [ack, question] = dispatchStudyUpdate(callback(`practice:sat:${index}`));
        assert.equal(ack.method, 'answerCallbackQuery');
        assert.match(question.payload.text, /^SAT Math/);
        for (const button of buttons(question)) if (button.callback_data) { assert.ok(Buffer.byteLength(button.callback_data) <= 64); assert.equal(dispatchStudyUpdate(callback(button.callback_data)).length, 2); }
    }
    // A fourth option is only valid for a question that has one.
    assert.match(dispatchStudyUpdate(msg('/answer maths-derivative D'))[0].payload.text, /Use the task ID/);
});

test('the Mini App page shows every feature from the same catalogue', () => {
    const page = readFileSync('app/telegram/page.js', 'utf8');
    assert.match(page, /TELEGRAM_FEATURE_GROUPS\.map/);
    assert.match(page, /group\.items\.map/);
});
