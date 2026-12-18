import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createPrepLibrary, dispatchOfficialUpdate, handleOf, searchCatalog } from '../app/lib/telegram-library.mjs';
import { englishOnlyProblem, markdownToPlain, paginate, parseTashkentTime, tashkentParts } from '../app/lib/telegram-text.mjs';
import { adminIds, dispatchAutomationUpdate, handleAutomationWebhook, parseDraft, postPayload, publishPost } from '../app/lib/telegram-automation.mjs';
import { dueQuestionSlot, questionPostPayload, runQuestionRotation } from '../app/lib/telegram-channel.mjs';
import { verifyGithubOidc } from '../app/lib/github-oidc.mjs';
import { parseAnnounceBlock } from './lib/announce-block.mjs';
import { handleTelegramWebhook } from '../app/lib/telegram-webhook.mjs';

let passed = 0;
async function test(name, run) { await run(); passed++; console.log('PASS ' + name); }

// A tiny stand-in for the Supabase query builder: filters rows in memory.
function fakeAdmin(tables, rpc = {}) {
    const calls = [];
    function builder(name) {
        let rows = [...(tables[name] || [])], single = false, op = 'select', patch = null, inserted = null;
        const api = {
            select() { return api; }, order() { return api; }, limit(n) { rows = rows.slice(0, n); return api; },
            eq(column, value) { rows = rows.filter(row => row[column] === value); return api; },
            in(column, values) { rows = rows.filter(row => values.includes(row[column])); return api; },
            lte(column, value) { rows = rows.filter(row => row[column] && row[column] <= value); return api; },
            maybeSingle() { single = true; return api; }, single() { single = true; return api; },
            insert(row) { op = 'insert'; inserted = { id: (tables[name] || []).length + 1, ...row }; return api; },
            update(value) { op = 'update'; patch = value; return api; },
            delete() { op = 'delete'; return api; },
            then(resolve) {
                calls.push({ name, op });
                if (op === 'insert') {
                    if (name === 'system_settings' && (tables[name] || []).some(row => row.key === inserted.key)) return resolve({ error: { code: '23505' } });
                    (tables[name] ||= []).push(inserted); return resolve({ data: inserted, error: null });
                }
                if (op === 'update') { for (const row of rows) Object.assign(row, patch); return resolve({ data: single ? rows[0] || null : rows, error: null }); }
                if (op === 'delete') { tables[name] = (tables[name] || []).filter(row => !rows.includes(row)); return resolve({ error: null }); }
                return resolve({ data: single ? rows[0] || null : rows, error: null });
            },
        };
        return api;
    }
    return { calls, from: builder, rpc: async name => ({ data: rpc[name] ? rpc[name]() : [], error: null }) };
}

const tables = {
    prep_subjects: [{ id: 'sub-bio', name: 'Biology 9700', exam_type: 'A-level' }, { id: 'sub-sat', name: 'Digital SAT Mathematics', exam_type: 'SAT' }, { id: 'sub-empty', name: 'Empty subject', exam_type: 'IB' }],
    prep_units: [
        { id: 'unit-enzymes', subject_id: 'sub-bio', name: 'Enzymes', ord: 3, papers: ['1', '2'] },
        { id: 'unit-cells', subject_id: 'sub-bio', name: 'Cell structure', ord: 1, papers: ['1', '2'] },
        { id: 'unit-immunity', subject_id: 'sub-bio', name: 'Immunity', ord: 11, papers: ['4'] },
        { id: 'unit-linear', subject_id: 'sub-sat', name: 'Linear equations', ord: 1 },
        { id: 'unit-none', subject_id: 'sub-empty', name: 'Nothing here', ord: 1 },
    ],
    prep_questions: [
        { id: 'q1', unit_id: 'unit-enzymes', question: 'What does a competitive inhibitor bind to?', answer: 'The active site.' },
        { id: 'q2', unit_id: 'unit-enzymes', question: 'Why does activity fall above the optimum temperature?', answer: 'The enzyme denatures.' },
        { id: 'q3', unit_id: 'unit-linear', question: 'Solve 2x + 3 = 11.', answer: 'x = 4' },
        { id: 'q4', unit_id: 'unit-immunity', question: 'What do plasma cells secrete?', answer: 'Antibodies.' },
    ],
    prep_materials: [{ unit_id: 'unit-cells', type: 'Text', title: 'Lesson: Cell structure', url: '# Cell structure\n\n## Organelles\n- **Nucleus** holds DNA.\n\n| Organelle | Role |\n|---|---|\n| Ribosome | Protein synthesis |', sort_order: 1 }],
};
const library = createPrepLibrary(fakeAdmin(tables));
const msg = text => ({ message: { message_id: 7, chat: { id: 42, type: 'private' }, from: { id: 42, is_bot: false }, text } });
const tap = data => ({ callback_query: { id: 'cb', from: { id: 42 }, message: { message_id: 9, chat: { id: 42, type: 'private' } }, data } });
const run = update => dispatchOfficialUpdate(update, { library, random: () => 0 });
const buttons = action => (action.payload.reply_markup?.inline_keyboard || []).flat();

await test('Lesson markdown becomes readable plain text and long text pages cleanly', () => {
    const plain = markdownToPlain(tables.prep_materials[0].url);
    assert.doesNotMatch(plain, /[#*|]|---/); assert.match(plain, /• Nucleus holds DNA\./); assert.match(plain, /Ribosome · Protein synthesis/);
    const pages = paginate(('Paragraph one is here. '.repeat(40) + '\n\n').repeat(12), 1000);
    assert.ok(pages.length > 3 && pages.every(page => page.length <= 1000));
});
await test('English-only check blocks Cyrillic and Uzbek, keeps ordinary English', () => {
    assert.equal(englishOnlyProblem('New IGCSE Biology lessons are live. Practice enzymes and transport today: https://focused-edu.vercel.app'), null);
    assert.equal(englishOnlyProblem('Bring your calculator; we have a quiz at 6 pm.'), null);
    assert.match(englishOnlyProblem('Новые уроки'), /Cyrillic/);
    assert.match(englishOnlyProblem('Yangi darslar va mashqlar endi mavjud'), /Uzbek/);
    assert.match(englishOnlyProblem('Bugun o‘qing'), /Uzbek/);
});
await test('Tashkent times parse in UTC+5 and the next HH:MM is in the future', () => {
    assert.equal(parseTashkentTime('2026-12-20 18:00'), Date.UTC(2026, 11, 20, 13, 0));
    assert.equal(parseTashkentTime('2026-02-30 10:00'), null); assert.equal(parseTashkentTime('25:00'), null);
    const now = Date.UTC(2026, 11, 15, 14, 0); // 19:00 in Tashkent
    assert.equal(parseTashkentTime('18:00', now), Date.UTC(2026, 11, 16, 13, 0));
    assert.equal(parseTashkentTime('20:30', now), Date.UTC(2026, 11, 15, 15, 30));
    assert.deepEqual(tashkentParts(now), { date: '2026-12-15', hour: 19, minute: 0 });
});
await test('The library hides empty units and subjects, orders units and keeps callbacks under 64 bytes', async () => {
    const cat = await library.catalog();
    assert.deepEqual(cat.subjects.map(s => s.id), ['sub-bio', 'sub-sat']);
    assert.deepEqual(cat.bySubject.get(handleOf('sub-bio')).units.map(u => u.id), ['unit-cells', 'unit-enzymes', 'unit-immunity']);
    const home = (await run(msg('/library')))[0];
    for (const button of buttons(home)) assert.ok(Buffer.byteLength(button.callback_data) <= 64);
    assert.match(home.payload.text, /2 subjects, 1 lessons and 4 practice questions/);
    const longId = 'focused-international-v1-subject-cambridge-9618-information-representation';
    assert.equal(Buffer.byteLength('L:s:' + handleOf(longId) + ':99'), 17);
});
await test('Browsing edits the same message; a lesson and a question can be read in chat', async () => {
    const exam = await run(tap('L:x:A-level'));
    assert.equal(exam[0].method, 'answerCallbackQuery'); assert.equal(exam[1].method, 'editMessageText'); assert.equal(exam[1].payload.message_id, 9);
    const subject = await run(tap('L:s:' + handleOf('sub-bio') + ':0'));
    assert.deepEqual(buttons(subject[1]).map(b => b.text).slice(0, 2), ['Cell structure', 'Enzymes']);
    const lesson = await run(tap('L:r:' + handleOf('unit-cells') + ':0'));
    assert.match(lesson[1].payload.text, /Nucleus holds DNA/);
    const question = await run(tap('L:q:' + handleOf('unit-enzymes') + ':0'));
    assert.equal(question[1].method, 'sendMessage'); assert.match(question[1].payload.text, /competitive inhibitor/); assert.doesNotMatch(question[1].payload.text, /active site/);
    const answer = await run(tap('L:a:' + handleOf('unit-enzymes') + ':0'));
    assert.match(answer[1].payload.text, /Worked answer\nThe active site\./);
    const next = buttons(answer[1]).find(b => b.text === 'Next question');
    assert.equal(next.callback_data, 'L:q:' + handleOf('unit-enzymes') + ':1');
    for (const button of buttons(answer[1])) if (button.web_app) assert.ok(button.web_app.url.startsWith('https://focused-edu.vercel.app/exam-prep/a-level?subject=sub-bio&unit=unit-enzymes'));
});
await test('Topical questions go subject, paper, topic and answer, and /topical reads a paper from text', async () => {
    const home = (await run(msg('/topical')))[0];
    assert.deepEqual(buttons(home).map(b => b.text), ['Biology 9700', 'Browse the library']);
    const bio = handleOf('sub-bio');
    const pick = (await run(tap('L:t:' + bio)))[1];
    assert.deepEqual(buttons(pick).slice(0, 3).map(b => b.text), ['Paper 1 (2)', 'Paper 2 (2)', 'Paper 4 (1)']);
    const paper4 = (await run(tap('L:p:' + bio + ':4')))[1];
    assert.match(paper4.payload.text, /Paper 4/); assert.equal(buttons(paper4)[0].text, 'Immunity (1)');
    assert.ok(buttons(paper4).every(b => !b.callback_data || b.callback_data.length <= 64));
    const direct = (await run(msg('/topical biology paper 4')))[0];
    assert.equal(direct.payload.text, paper4.payload.text);
    const random = await run(tap('L:pr:' + bio + ':4'));
    assert.match(random[1].payload.text, /plasma cells/);
    assert.equal((await run(tap('L:p:' + bio + ':6')))[0].payload.text, 'This list has changed. Open the library again.');
    assert.deepEqual((await run(msg('Topical questions')))[0].payload.text, home.payload.text);
    const subject = (await run(tap('L:s:' + bio + ':0')))[1];
    assert.ok(buttons(subject).some(b => b.callback_data === 'L:t:' + bio));
});
await test('Stale or forged library buttons fall back to the library home', async () => {
    for (const data of ['L:u:AAAAAAAAAA', 'L:s:' + handleOf('sub-bio') + ':-1', 'L:x:Nope', 'L:q:' + handleOf('unit-cells') + ':0']) {
        const actions = await run(tap(data));
        assert.match(actions[0].payload.text, /changed/); assert.match(actions[1].payload.text, /study library/);
    }
    assert.deepEqual(await run({ callback_query: { ...tap('L:home').callback_query, from: { id: 99 } } }), []);
});
await test('Typed topics search the catalogue; /start adds the study keyboard; old commands still work', async () => {
    assert.deepEqual(searchCatalog(await library.catalog(), 'enzymes').map(hit => hit.item.id), ['unit-enzymes']);
    const found = (await run(msg('enzymes')))[0];
    assert.equal(buttons(found)[0].callback_data, 'L:u:' + handleOf('unit-enzymes'));
    assert.match((await run(msg('zzzz qqqq')))[0].payload.text, /Nothing matched/);
    const start = await run(msg('/start'));
    assert.equal(start.length, 2); assert.equal(start[1].payload.reply_markup.keyboard[0][0].text, 'Library');
    assert.match((await run(msg('Random question')))[0].payload.text, /question 1 of/);
    assert.match((await run(msg('/plan 30')))[0].payload.text, /30-minute study plan/);
    assert.deepEqual(await run(msg('/help@another_bot')), []);
});
await test('The webhook awaits async dispatch and allows edits only of the tapped message', async () => {
    const token = '123456:abcdefghijklmnopqrstuvwxyz123456', secret = 'test_secret_abcdefghijklmnopqrstuvwxyz123456';
    const update = { update_id: 5, callback_query: { id: 'cb', from: { id: 42, is_bot: false }, message: { message_id: 9, chat: { id: 42, type: 'private' } }, data: 'L:home' } };
    const request = () => new Request('https://x/api/telegram', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': secret }, body: JSON.stringify(update) });
    const calls = [];
    const fetchImpl = async (url, init) => { calls.push(JSON.parse(init.body)); return Response.json({ ok: true }); };
    assert.equal((await handleTelegramWebhook(request(), { token, secret, recent: new Map(), fetchImpl, dispatch: up => run(up) })).body.sent, 2);
    assert.equal(calls[1].message_id, 9);
    const wrong = await handleTelegramWebhook(request(), { token, secret, recent: new Map(), fetchImpl, dispatch: async () => [{ method: 'editMessageText', payload: { chat_id: 42, message_id: 1, text: 'x' } }] });
    assert.equal(wrong.status, 503);
});

function fakeTelegram() {
    const sent = [];
    let next = 100;
    const request = async (token, method, payload) => { sent.push({ method, payload }); return method === 'answerCallbackQuery' ? true : { message_id: next++ }; };
    return { sent, request };
}
function memoryStore() {
    const rows = [];
    return {
        rows,
        create: async row => { const post = { id: rows.length + 1, ...row }; rows.push(post); return post; },
        get: async id => rows.find(row => row.id === id) || null,
        update: async (id, patch, from) => { const row = rows.find(r => r.id === id && (!from || from.includes(r.status))); if (!row) return null; Object.assign(row, patch); return row; },
        scheduled: async () => rows.filter(row => row.status === 'scheduled'),
        due: async now => rows.filter(row => row.status === 'scheduled' && Date.parse(row.publish_at) <= now).map(({ id }) => ({ id })),
    };
}
const admins = adminIds('9061361599, nope, 12');
const dm = (text, extra = {}) => ({ message: { chat: { id: 9061361599, type: 'private' }, from: { id: 9061361599 }, text, ...extra } });

await test('Draft parsing keeps formatting, strips the command and reads trailing link buttons', () => {
    const text = '/post New lessons\nRead them today.\n[Open FocusED](https://focused-edu.vercel.app/exam-prep)';
    const draft = parseDraft(text, [{ type: 'bot_command', offset: 0, length: 5 }, { type: 'bold', offset: 6, length: 3 }, { type: 'italic', offset: 200, length: 2 }], 6);
    assert.equal(draft.text, 'New lessons\nRead them today.');
    assert.deepEqual(draft.entities, [{ type: 'bold', offset: 0, length: 3 }]);
    assert.deepEqual(draft.buttons, [{ text: 'Open FocusED', url: 'https://focused-edu.vercel.app/exam-prep' }]);
    assert.deepEqual(parseDraft('[Bad](http://insecure.example)').buttons, []);
    assert.equal(postPayload({ text: 'Hi', photo_file_id: 'F', entities: [], buttons: [] }).method, 'sendPhoto');
    assert.deepEqual([...admins], [9061361599, 12]);
});
await test('Only admins can draft; drafts preview privately and publish once to the channel', async () => {
    const store = memoryStore(), tg = fakeTelegram();
    const deps = { admins, store, token: 't', request: tg.request };
    await dispatchAutomationUpdate({ message: { chat: { id: 5, type: 'private' }, from: { id: 5 }, text: 'Post this please' } }, deps);
    assert.equal(store.rows.length, 0); assert.match(tg.sent[0].payload.text, /only takes posts from its admins/);
    await dispatchAutomationUpdate(dm('Yangi darslar va mashqlar'), deps);
    assert.equal(store.rows.length, 0); assert.match(tg.sent.at(-1).payload.text, /English only/);
    await dispatchAutomationUpdate(dm('Biology 9700 now has every AS unit.'), deps);
    assert.equal(store.rows[0].status, 'draft');
    assert.equal(tg.sent.at(-2).payload.chat_id, 9061361599); // preview goes to the admin, not the channel
    const publish = tg.sent.at(-1).payload.reply_markup.inline_keyboard[0][0].callback_data;
    const tapPublish = { callback_query: { id: 'c', data: publish, from: { id: 9061361599 }, message: { chat: { id: 9061361599, type: 'private' } } } };
    await dispatchAutomationUpdate(tapPublish, deps);
    assert.equal(store.rows[0].status, 'posted');
    assert.equal(tg.sent.filter(call => call.payload.chat_id === '@focused019').length, 1);
    await dispatchAutomationUpdate(tapPublish, deps); // second tap: nothing new is sent to the channel
    assert.equal(tg.sent.filter(call => call.payload.chat_id === '@focused019').length, 1);
    const forged = { callback_query: { ...tapPublish.callback_query, from: { id: 5 }, message: { chat: { id: 5, type: 'private' } } } };
    await dispatchAutomationUpdate(forged, deps);
    assert.match(tg.sent.at(-1).payload.text, /Only FocusED channel admins/);
});
await test('Scheduling, the queue, cancelling and due publishing work end to end', async () => {
    const store = memoryStore(), tg = fakeTelegram();
    const now = Date.UTC(2026, 11, 15, 6, 0);
    const deps = { admins, store, token: 't', request: tg.request, now };
    await dispatchAutomationUpdate(dm('Photo caption in English', { text: undefined, caption: 'Photo caption in English', photo: [{ file_id: 'small' }, { file_id: 'large' }] }), deps);
    assert.equal(store.rows[0].photo_file_id, 'large');
    await dispatchAutomationUpdate(dm('/schedule 1 2026-12-15 18:00'), deps);
    assert.equal(store.rows[0].status, 'scheduled'); assert.equal(store.rows[0].publish_at, '2026-12-15T13:00:00.000Z');
    await dispatchAutomationUpdate(dm('/queue'), deps);
    assert.match(tg.sent.at(-1).payload.text, /#1 · 2026-12-15 18:00 Tashkent · photo/);
    assert.deepEqual(await store.due(now), []);
    const due = await store.due(Date.UTC(2026, 11, 15, 13, 1));
    assert.equal((await publishPost(store, 't', due[0].id, { request: tg.request, fromStatuses: ['scheduled'] })).state, 'posted');
    assert.equal(tg.sent.at(-1).method, 'sendPhoto'); assert.equal(tg.sent.at(-1).payload.photo, 'large');
    await dispatchAutomationUpdate(dm('Another post'), deps);
    await dispatchAutomationUpdate(dm('/cancel 2'), deps);
    assert.equal(store.rows[1].status, 'cancelled');
    await dispatchAutomationUpdate(dm('/schedule 2 18:00'), deps);
    assert.match(tg.sent.at(-1).payload.text, /not a draft or scheduled post/);
});
await test('The publishing webhook needs its secret and configured admins', async () => {
    const token = '123456:abcdefghijklmnopqrstuvwxyz123456', secret = 's'.repeat(40);
    const req = header => new Request('https://x', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': header }, body: JSON.stringify({ update_id: 1, ...dm('/help') }) });
    const tg = fakeTelegram();
    const deps = { store: memoryStore(), request: tg.request };
    assert.equal((await handleAutomationWebhook(req(secret), { token, secret, admins: new Set(), deps, recent: new Map() })).status, 503);
    assert.equal((await handleAutomationWebhook(req('wrong'), { token, secret, admins, deps, recent: new Map() })).status, 401);
    const recent = new Map();
    assert.equal((await handleAutomationWebhook(req(secret), { token, secret, admins, deps, recent })).status, 200);
    assert.equal((await handleAutomationWebhook(req(secret), { token, secret, admins, deps, recent })).body.duplicate, true);
    assert.equal(tg.sent.length, 1);
});
await test('Custom posts add their links as text, so the channel post keeps its comments', () => {
    const { method, payload } = postPayload({ text: 'Hello ✓', entities: [{ type: 'bold', offset: 0, length: 5 }], buttons: [{ text: 'Open FocusED', url: 'https://focused-edu.vercel.app' }] });
    assert.equal(method, 'sendMessage'); assert.equal(payload.reply_markup, undefined);
    assert.equal(payload.text, 'Hello ✓\n\nOpen FocusED');
    const link = payload.entities.at(-1);
    assert.deepEqual(link, { type: 'text_link', offset: payload.text.length - 'Open FocusED'.length, length: 12, url: 'https://focused-edu.vercel.app' });
    assert.equal(postPayload({ text: 'No links' }).payload.text, 'No links');
});
await test('The weekly question posts once a week, never repeats a question and stops when the bank is empty', async () => {
    assert.equal(dueQuestionSlot(Date.UTC(2026, 11, 20, 10, 30)), null); // Sunday 15:30 Tashkent
    assert.equal(dueQuestionSlot(Date.UTC(2026, 11, 20, 11, 5)).key, 'api_telegram_question_2026-12-20_16'); // Sunday 16:05
    assert.equal(dueQuestionSlot(Date.UTC(2026, 11, 20, 14, 5)), null); // Sunday 19:05, window closed
    assert.equal(dueQuestionSlot(Date.UTC(2026, 11, 19, 11, 5)), null); // Saturday 16:05
    const bank = [{ question_id: 'q1', question: 'Solve 2x + 3 = 11 <b>', answer: 'x = 4', unit_id: 'u1', unit_name: '3. Linear equations', unit_ord: 3, subject_id: 'sub-sat', subject_name: 'Physics (9702)', exam_type: 'A-level' }];
    const db = { system_settings: [], telegram_question_posts: [] };
    const admin = fakeAdmin(db, { next_channel_question: () => bank.filter(row => !db.telegram_question_posts.some(p => p.question_id === row.question_id)) });
    const tg = fakeTelegram();
    const at = Date.UTC(2026, 11, 20, 11, 5);
    assert.equal((await runQuestionRotation(admin, 't', { now: at, request: tg.request })).state, 'posted');
    assert.equal((await runQuestionRotation(admin, 't', { now: at + 300000, request: tg.request })).state, 'done');
    assert.equal(tg.sent.length, 1);
    assert.match(tg.sent[0].payload.text, /&lt;b&gt;/); assert.match(tg.sent[0].payload.text, /<tg-spoiler>x = 4<\/tg-spoiler>/);
    assert.match(tg.sent[0].payload.text, /^Board: Cambridge International AS &amp; A Level\nSubject: Physics 9702\nTopic: Linear equations\nUnit: 3\n/);
    assert.equal(tg.sent[0].payload.reply_markup, undefined, 'no inline keyboard, so the post keeps its comments');
    assert.equal((await runQuestionRotation(admin, 't', { now: Date.UTC(2026, 11, 27, 11, 5), request: tg.request })).state, 'exhausted');
    assert.equal(tg.sent.length, 1);
    assert.match(questionPostPayload(bank[0]).text, /Practise this unit: https:\/\/focused-edu\.vercel\.app\/exam-prep\/a-level\?subject=sub-sat&amp;unit=u1&amp;view=practice$/);
});
await test('Release announcements parse from the PR body and need a valid workflow token', async () => {
    assert.deepEqual(parseAnnounceBlock('Summary\n<!-- telegram-announce\npath: /exam-prep/igcse\n---\nIGCSE Biology now covers all seven units.\n-->'), { path: '/exam-prep/igcse', caption: 'IGCSE Biology now covers all seven units.' });
    assert.equal(parseAnnounceBlock('no block'), null);
    assert.equal(parseAnnounceBlock('<!-- telegram-announce\npath: //evil.example\n---\nHi\n-->'), null);
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const now = Date.UTC(2026, 11, 15, 8, 0);
    const claims = { iss: 'https://token.actions.githubusercontent.com', aud: 'focused-telegram-announce', exp: now / 1000 + 300, repository: 'umrzoq019/FocusED', ref: 'refs/heads/main', event_name: 'push', sha: 'a'.repeat(40), workflow_ref: 'umrzoq019/FocusED/.github/workflows/announce-update.yml@refs/heads/main' };
    const jwt = body => { const head = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'k' })).toString('base64url') + '.' + Buffer.from(JSON.stringify(body)).toString('base64url'); return head + '.' + sign('RSA-SHA256', Buffer.from(head), privateKey).toString('base64url'); };
    const options = { audience: 'focused-telegram-announce', repository: 'umrzoq019/FocusED', ref: 'refs/heads/main', workflowPath: '.github/workflows/announce-update.yml', eventName: 'push', now, keyFor: async () => publicKey };
    assert.equal((await verifyGithubOidc(jwt(claims), options)).sha, claims.sha);
    for (const bad of [{ ref: 'refs/heads/feature' }, { repository: 'someone/fork' }, { event_name: 'pull_request' }, { aud: 'other' }, { exp: now / 1000 - 1 }, { workflow_ref: 'umrzoq019/FocusED/.github/workflows/verify.yml@refs/heads/main' }]) {
        await assert.rejects(verifyGithubOidc(jwt({ ...claims, ...bad }), options));
    }
    const tampered = jwt(claims).split('.'); tampered[1] = Buffer.from(JSON.stringify({ ...claims, sha: 'b'.repeat(40) })).toString('base64url');
    await assert.rejects(verifyGithubOidc(tampered.join('.'), options), /signature/);
    const workflow = readFileSync('.github/workflows/announce-update.yml', 'utf8');
    assert.match(workflow, /id-token: write/); assert.match(workflow, /branches: \[main\]/); assert.doesNotMatch(workflow, /secrets\./);
});


await test('The tick keeps the publishing webhook pointed at production', async () => {
    const { ensureAutomationWebhook } = await import('../app/lib/telegram-automation.mjs');
    let url = '';
    const calls = [];
    const request = async (token, method, payload) => { calls.push(method); if (method === 'getWebhookInfo') return { url }; if (method === 'setWebhook') url = payload.url; return true; };
    assert.equal(await ensureAutomationWebhook('t', 'short', 'https://focused-edu.vercel.app', request), 'missing_secret');
    assert.equal(await ensureAutomationWebhook('t', 'x'.repeat(40), 'https://focused-edu.vercel.app', request), 'configured');
    assert.equal(await ensureAutomationWebhook('t', 'x'.repeat(40), 'https://focused-edu.vercel.app', request), 'ok');
    assert.deepEqual(calls, ['getWebhookInfo', 'setWebhook', 'setMyCommands', 'getWebhookInfo']);
    assert.equal(url, 'https://focused-edu.vercel.app/api/telegram/automation');
});
console.log(`\n${passed} Telegram platform checks passed. No external messages sent.`);
