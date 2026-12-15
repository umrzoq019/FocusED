import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { randomUUID } from 'node:crypto';
import * as plans from '../app/lib/monetization.mjs';
const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async file => (await swc.transform(readFileSync(file, 'utf8'), { filename: file, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const tutorCode = await compile('app/lib/useTutor.js'), premiumCode = await compile('app/premium/page.js'), assistantCode = await compile('app/assistant/page.js'), chatbotCode = await compile('app/components/Chatbot.js'), adminPremiumCode = await compile('app/admin/PremiumManagement.js');
const flush = async () => { for (let i = 0; i < 7; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const equal = (a, b) => a && b && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
function harness({ page = 'tutor', telegram = false, membership = true, manualStatus = false } = {}) {
    let actor = 'actor-a', result, index = 0, scheduled = false, disposed = false;
    const slots = [], effects = [], requests = [], snapshots = [];
    const schedule = () => { if (!scheduled && !disposed) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const slot = index++; if (!(slot in slots)) slots[slot] = typeof initial === 'function' ? initial() : initial; return [slots[slot], value => { const next = typeof value === 'function' ? value(slots[slot]) : value; if (!Object.is(next, slots[slot])) { slots[slot] = next; schedule(); } }]; },
        useRef(initial) { const slot = index++; if (!(slot in slots)) slots[slot] = { current: initial }; return slots[slot]; },
        useEffect(callback, deps) { const slot = index++; if (!equal(slots[slot]?.deps, deps)) { const previous = slots[slot]; slots[slot] = { deps }; effects.push(() => { previous?.cleanup?.(); if (!disposed) slots[slot].cleanup = callback(); }); } },
    };
    const apiRequest = (url, body) => {
        const pending = deferred(), request = { url, body, actor, ...pending }; requests.push(request);
        if (!manualStatus && url === '/api/premium' && body.action === 'status') pending.resolve({ premium: membership, usage: {}, limits: {}, orders: [] });
        return pending.promise;
    };
    const module = { exports: {} }, fragment = Symbol('fragment');
    const code = page === 'premium' ? premiumCode : page === 'assistant' ? assistantCode : page === 'chatbot' ? chatbotCode : page === 'adminPremium' ? adminPremiumCode : tutorCode;
    let scrolls = 0;
    vm.runInNewContext(code, { module, exports: module.exports, AbortController, Date, URL, URLSearchParams, crypto: { randomUUID }, fetch: async () => ({ ok: true, json: async () => ({ config: plans.DEFAULT_PLAN, exchange: null }) }),
        sessionStorage: { getItem: () => telegram ? '1' : null }, MutationObserver: class { observe() {} disconnect() {} },
        document: { documentElement: { dataset: {} } }, window: { location: { hash: '' }, addEventListener() {}, removeEventListener() {}, sessionStorage: { getItem: () => null, removeItem() {} }, localStorage: { getItem: () => null } }, console: { error() {} },
        require: name => {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: fragment };
            if (name === 'next/link') return { __esModule: true, default: 'a' };
            if (name === 'next/navigation') return { useRouter: () => ({ push() {} }) };
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: actor ? { id: actor, firstName: actor } : null }) };
            if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ t: {} }) };
            if (name.endsWith('/AppIcons')) return { IconAI: 'svg', ProductIcon: 'svg' };
            if (name.endsWith('/useTutor')) return { useTutor: () => ({ messages: [], history: [], premium: false, status: 'ready', sendMessage: message => apiRequest('/api/chat', message), newConversation() {}, openConversation() {}, deleteConversation() {} }) };
            if (name.endsWith('/api-client')) return { apiRequest };
            if (name.endsWith('/monetization.mjs')) return plans;
            if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => key }) };
            if (name.endsWith('/AICost')) return { __esModule: true, default: 'ai-cost' };
            if (name.endsWith('/focused-ai.mjs')) return { FOCUSED_AI_MODES: ['tutor', 'explain', 'hint', 'grader', 'coach'], FOCUSED_AI_MODE_COPY: { en: { tutor: 'Tutor', explain: 'Question explainer', hint: 'Hint only', grader: 'Writing grader', coach: 'Weakness coach' } }, openingQuestion: () => 'Explain this question step by step.' };
            if (name.endsWith('/focused-ai-client.mjs')) return { FOCUSED_AI_EVENT: 'focused-ai:ask', markFocusedAIListening() {}, localStudyRecord: () => ({ recall: [], attempts: [] }), takePendingAsk: () => null };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected UI import ' + name);
        },
    });
    const component = page === 'tutor' ? module.exports.useTutor : module.exports.default;
    function render() { index = 0; result = component(); snapshots.push(result); const work = effects.splice(0); if (work.length) queueMicrotask(() => work.forEach(effect => effect())); }
    render();
    return {
        requests, snapshots, get value() { return result; }, get allText() { return text(result); },
        actor(value) { actor = value; render(); },
        request(action, id) { return requests.findLast(row => row.body.action === action && (id === undefined || row.body.id === id)); },
        button(label) { const button = nodes(result).find(node => node.type === 'button' && (text(node) === label || node.props['aria-label'] === label)); assert.ok(button, 'Missing button ' + label); return button; },
        input(label) { const wrapped = nodes(result).find(node => node.type === 'label' && text(node).startsWith(label)); const input = nodes(wrapped).find(node => ['input', 'select', 'textarea'].includes(node.type)); if (input) return input; const direct = nodes(result).find(node => node.props?.['aria-label'] === label); assert.ok(direct, 'Missing input ' + label); return direct; },
        fill(label, value) { this.input(label).props.onChange({ target: { value } }); },
        submit() { return nodes(result).find(node => node.type === 'form').props.onSubmit({ preventDefault() {} }); },
        destroy() { disposed = true; slots.forEach(slot => slot?.cleanup?.()); },
    };
}
const loaded = (id, content) => ({ id, updated_at: id + '-version', messages: [{ role: 'user', content }] });
test('Admin Premium exposes no fallback prices or mutations while its initial load is pending', async () => {
    const h = harness({ page: 'adminPremium' });
    try {
        assert.equal(nodes(h.value).some(node => ['form', 'input', 'select'].includes(node.type)), false);
        await flush(); assert.ok(h.allText.includes('Loading current Premium settings'));
        assert.equal(nodes(h.value).some(node => node.type === 'form'), false); assert.equal(h.requests.length, 1); assert.equal(h.requests[0].body.action, 'load');
        h.request('load').resolve({ config: { ...plans.DEFAULT_PLAN, monthly_uzs: 177000, annual_uzs: 1888000 }, promos: [], orders: [] }); await flush();
        assert.equal(h.input('Monthly price (UZS)').props.value, 177000); assert.equal(h.input('Annual price (UZS)').props.value, 1888000);
        assert.equal(h.button('Save plan').props.disabled, false); assert.equal(h.button('Save promotion').props.disabled, false);
        h.fill('Monthly price (UZS)', '178000'); await flush(); h.submit();
        const mutation = h.request('config'); assert.equal(mutation.body.config.monthly_uzs, '178000'); assert.equal(mutation.body.config.annual_uzs, 1888000);
    } finally { h.destroy(); }
});
test('Admin Premium failed initial loading keeps mutations unavailable and a guarded retry loads actual configuration', async () => {
    const h = harness({ page: 'adminPremium' });
    try {
        await flush(); h.request('load').reject(new Error('Plan service unavailable')); await flush();
        assert.ok(h.allText.includes('Plan service unavailable')); assert.equal(nodes(h.value).some(node => node.type === 'form'), false);
        const retry = h.button('Retry loading Premium settings').props.onClick, pending = retry(); await retry(); await flush();
        assert.equal(h.requests.length, 2); assert.ok(h.allText.includes('Loading current Premium settings')); assert.equal(nodes(h.value).some(node => node.type === 'form'), false);
        h.request('load').resolve({ config: { ...plans.DEFAULT_PLAN, monthly_uzs: 199000 }, promos: [], orders: [] }); await pending; await flush();
        assert.equal(h.input('Monthly price (UZS)').props.value, 199000); assert.equal(h.allText.includes('Plan service unavailable'), false);
        assert.ok(h.requests.every(row => row.body.action === 'load'));
    } finally { h.destroy(); }
});
test('Admin Premium refresh failure after saving blocks stale mutation handlers until data is loaded again', async () => {
    const h = harness({ page: 'adminPremium' });
    try {
        await flush(); h.request('load').resolve({ config: { ...plans.DEFAULT_PLAN, monthly_uzs: 177000 }, promos: [], orders: [] }); await flush();
        const oldSubmit = nodes(h.value).find(node => node.type === 'form').props.onSubmit;
        oldSubmit({ preventDefault() {} }); h.request('config').resolve({ success: true }); await flush();
        assert.equal(nodes(h.value).some(node => node.type === 'form'), false);
        h.request('load').reject(new Error('Updated settings unavailable')); await flush();
        assert.ok(h.allText.includes('Changes were saved. Retry loading')); assert.ok(h.allText.includes('Updated settings unavailable'));
        oldSubmit({ preventDefault() {} }); await flush(); assert.equal(h.requests.filter(row => row.body.action === 'config').length, 1);
        assert.ok(h.button('Retry loading Premium settings'));
    } finally { h.destroy(); }
});
test('Tutor overlapping history loads show only the newest conversation, and New cancels a pending load', async () => {
    const h = harness();
    try {
        await flush(); const a = h.value.openConversation('a'), b = h.value.openConversation('b');
        h.request('load', 'b').resolve(loaded('b', 'Latest B')); await b; await flush();
        h.request('load', 'a').resolve(loaded('a', 'Stale A')); await a; await flush();
        assert.equal(h.value.messages[0].content, 'Latest B'); assert.equal(h.value.status, 'ready');
        const pending = h.value.openConversation('c'); h.value.newConversation();
        h.request('load', 'c').resolve(loaded('c', 'Cancelled C')); await pending; await flush();
        assert.deepEqual(Array.from(h.value.messages), []); assert.equal(h.value.status, 'ready');
    } finally { h.destroy(); }
});
test('Tutor New clears the message snapshot immediately and stale sends cannot repopulate it', async () => {
    const h = harness();
    try {
        await flush(); const first = h.value.sendMessage({ content: 'Private first question' }); await flush();
        const oldHandler = h.value.sendMessage;
        h.value.newConversation(); const second = oldHandler({ content: 'Fresh question' });
        const chats = h.requests.filter(row => row.url === '/api/chat'); assert.equal(chats.length, 2); assert.equal(chats[1].body.messages.length, 1); assert.equal(chats[1].body.messages[0].content, 'Fresh question');
        chats[1].resolve({ response: 'Fresh answer' }); await second; await flush(); chats[0].resolve({ response: 'Stale answer' }); await first; await flush();
        assert.deepEqual(Array.from(h.value.messages, row => row.content), ['Fresh question', 'Fresh answer']);
    } finally { h.destroy(); }
});
test('Tutor account switches hide messages/history immediately and reject stale account event handlers', async () => {
    const h = harness();
    try {
        await flush(); const loading = h.value.openConversation('a'); h.request('load', 'a').resolve(loaded('a', 'Actor A secret')); await loading; await flush();
        h.request('list').resolve({ conversations: [{ id: 'a', title: 'A private history' }] }); await flush();
        const old = h.value, pending = old.sendMessage({ content: 'Pending A secret' }); await flush();
        const chat = h.requests.find(row => row.url === '/api/chat'); h.actor('actor-b');
        assert.deepEqual(Array.from(h.value.messages), []); assert.deepEqual(Array.from(h.value.history), []);
        await old.sendMessage({ content: 'Stale handler text' }); await old.openConversation('old'); await old.deleteConversation('old'); old.newConversation();
        assert.equal(h.requests.filter(row => row.url === '/api/chat').length, 1); assert.equal(h.requests.some(row => row.body.id === 'old'), false);
        chat.resolve({ response: 'A private answer', conversationId: 'a', savedAt: 'v' }); await pending; await flush();
        assert.deepEqual(Array.from(h.value.messages), []); assert.equal(h.value.error, ''); assert.equal(h.value.saveNotice, '');
    } finally { h.destroy(); }
});
test('Tutor deletion overlapping another load refreshes history without clearing the newly opened conversation', async () => {
    const h = harness();
    try {
        await flush(); const removing = h.value.deleteConversation('a'), loading = h.value.openConversation('b');
        h.request('load', 'b').resolve(loaded('b', 'Keep B')); await loading; await flush();
        const before = h.requests.filter(row => row.body.action === 'list').length;
        h.request('delete', 'a').resolve({ success: true }); await removing; await flush();
        assert.equal(h.value.messages[0].content, 'Keep B'); assert.equal(h.requests.filter(row => row.body.action === 'list').length, before + 1);
    } finally { h.destroy(); }
});
test('Premium has neutral purchase UI before context detection and Telegram offers only free-code redemption', async () => {
    const h = harness({ page: 'premium', telegram: true });
    try {
        assert.equal(h.allText.includes('Request this plan'), false); await flush();
        assert.equal(h.allText.includes('Request this plan'), false); assert.equal(h.allText.includes('confirm payment arrangements'), false);
        assert.ok(h.allText.includes('Have a free Premium code?')); assert.ok(h.allText.includes('Apply free-access code'));
        h.fill('Promo code', 'FREECODE'); await flush(); const pending = h.submit();
        const order = h.request('order'); assert.equal(order.body.freeOnly, true); assert.equal(order.body.code, 'FREECODE');
        order.resolve({ status: 'approved' }); await pending; await flush(); assert.ok(h.allText.includes('Your promotion has activated Premium.'));
    } finally { h.destroy(); }
});
test('Premium account changes clear draft/order/notice state immediately and ignore old in-flight submissions', async () => {
    const h = harness({ page: 'premium', manualStatus: true });
    try {
        await flush(); h.request('status').resolve({ premium: false, usage: {}, limits: {}, orders: [{ id: 'a-order', plan: 'monthly', due_uzs: 100000, status: 'pending', decision_note: 'Private A decision' }] }); await flush();
        h.fill('Promo code', 'PRIVATEA'); h.fill('Message', 'Private A message'); await flush();
        const oldSubmit = nodes(h.value).find(node => node.type === 'form').props.onSubmit, pending = h.submit(), order = h.request('order');
        h.actor('actor-b'); assert.equal(h.allText.includes('Private A'), false); assert.equal(h.allText.includes('PRIVATEA'), false);
        await oldSubmit({ preventDefault() {} }); assert.equal(h.requests.filter(row => row.body.action === 'order').length, 1);
        await flush(); assert.equal(h.input('Promo code').props.value, ''); assert.equal(h.input('Message').props.value, '');
        order.resolve({ status: 'approved' }); await pending; await flush(); assert.equal(h.allText.includes('Your promotion has activated Premium.'), false); assert.equal(h.allText.includes('Private A'), false);
        h.request('status').resolve({ premium: false, usage: {}, limits: {}, orders: [] }); await flush();
        h.actor(''); await flush(); assert.ok(h.allText.includes('Create an account')); assert.equal(h.allText.includes('Opening your account options'), false);
    } finally { h.destroy(); }
});
test('Premium rejects duplicate synchronous submissions before React commits disabled state', async () => {
    const h = harness({ page: 'premium' });
    try {
        await flush(); const submit = nodes(h.value).find(node => node.type === 'form').props.onSubmit;
        const first = submit({ preventDefault() {} }); await submit({ preventDefault() {} });
        assert.equal(h.requests.filter(row => row.body.action === 'order').length, 1);
        h.request('order').resolve({ status: 'pending' }); await first; await flush(); assert.ok(h.allText.includes('No money has been collected.'));
    } finally { h.destroy(); }
});
test('Assistant unsent input and failed-send restoration never cross account changes', async () => {
    const h = harness({ page: 'assistant' });
    try {
        await flush(); h.fill('Message FocusED AI', 'Private actor A message'); await flush();
        const pending = h.submit(), chat = h.requests.find(row => row.url === '/api/chat');
        h.actor('actor-b'); assert.equal(h.input('Message FocusED AI').props.value, ''); await flush();
        chat.reject(new Error('Late old-account failure')); await pending; await flush(); assert.equal(h.input('Message FocusED AI').props.value, '');
    } finally { h.destroy(); }
});
test('Floating tutor clears account input and rejects late failed-send restoration and stale handlers', async () => {
    const h = harness({ page: 'chatbot' });
    try {
        await flush(); h.button('Ask FocusED AI').props.onClick(); await flush();
        h.fill('Message FocusED AI', 'Private actor A popup message'); await flush();
        const oldSubmit = nodes(h.value).find(node => node.type === 'form').props.onSubmit;
        const pending = h.submit(), chat = h.requests.find(row => row.url === '/api/chat');
        h.actor('actor-b');
        assert.equal(h.input('Message FocusED AI').props.value, '');
        await oldSubmit({ preventDefault() {} }); assert.equal(h.requests.filter(row => row.url === '/api/chat').length, 1);
        await flush(); h.button('Ask FocusED AI').props.onClick(); await flush();
        chat.reject(new Error('Late previous-account popup failure')); await pending; await flush();
        assert.equal(h.input('Message FocusED AI').props.value, '');
    } finally { h.destroy(); }
});
