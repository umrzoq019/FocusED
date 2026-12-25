import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as timer from '../app/lib/study-timer.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/study-room/page.js', 'utf8'), { filename: 'study-room.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
function harness({ storage = new Map(), initialNow = 1_800_000_000_000, blocked = false } = {}) {
    const hooks = [], effects = [], intervals = new Map(), sessions = [], points = [], notices = [];
    let cursor = 0, tree, clock = initialNow, actor = 'alice', queued = false, dead = false, consent = true, nextInterval = 0;
    const equal = (a, b) => a && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
    const schedule = () => { if (!queued && !dead) { queued = true; queueMicrotask(() => { queued = false; render(); }); } };
    const react = {
        useState(initial) { const i = cursor++; hooks[i] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[i].value, next => { const value = typeof next === 'function' ? next(hooks[i].value) : next; if (!Object.is(value, hooks[i].value)) { hooks[i].value = value; schedule(); } }]; },
        useRef(initial) { return hooks[cursor++] ??= { current: initial }; },
        useCallback(fn, deps) { const i = cursor++; if (!hooks[i] || !equal(hooks[i].deps, deps)) hooks[i] = { deps, fn }; return hooks[i].fn; },
        useEffect(fn, deps) { const i = cursor++; if (!hooks[i] || !equal(hooks[i].deps, deps)) { const old = hooks[i]; hooks[i] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[i].cleanup = fn(); }); } },
    };
    const toast = { info: message => notices.push(message), success: message => notices.push(message), fp() {} };
    const awardFocusPoints = async value => { points.push({ actor, value }); return { success: true }; };
    const addStudySession = async session => { sessions.push({ actor, ...session }); };
    const module = { exports: {} }, jsx = (type, props) => ({ type, props });
    class TestDate extends Date { static now() { return clock; } }
    vm.runInNewContext(code, { module, exports: module.exports, Date: TestDate, window: { confirm: () => consent }, setInterval: fn => { const id = ++nextInterval; intervals.set(id, fn); return id; }, clearInterval: id => intervals.delete(id), localStorage: { getItem: key => { if (blocked) throw Error('blocked'); return storage.get(key) || null; }, setItem: (key, value) => { if (blocked) throw Error('blocked'); storage.set(key, value); } }, require: name => {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
        if (name === 'next/navigation') return { useRouter: () => ({ push() {} }) };
        if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: { id: actor }, isAuthenticated: true, loading: false, awardFocusPoints }) };
        if (name.endsWith('/DataContext')) return { useData: () => ({ studySessions: [], addStudySession }) };
        if (name.endsWith('/Toast')) return { useToast: () => toast };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/study-timer.mjs')) return timer;
        if (name.endsWith('/supabase')) return { supabase: { auth: { getUser: async () => ({ data: { user: { id: actor } } }) }, from: () => ({ insert: async () => ({ error: null }) }) } };
        throw Error(name);
    } });
    function render() { if (dead) return; cursor = 0; tree = module.exports.default(); for (const effect of effects.splice(0)) effect(); }
    render();
    return {
        storage, sessions, points, notices, get tree() { return tree; }, get now() { return clock; },
        async duration(focus, short = 5, long = 15) { for (const [index, value] of [focus, short, long].entries()) nodes(tree).filter(node => node.type === 'input' && node.props?.type === 'number')[index].props.onChange({ target: { value: String(value) } }); await flush(); nodes(tree).filter(node => node.type === 'form').at(-1).props.onSubmit({ preventDefault() {} }); await flush(); },
        async click(label) { const button = nodes(tree).find(node => node.type === 'button' && text(node).trim() === label); assert.ok(button, label); assert.ok(!button.props.disabled); button.props.onClick(); await flush(); },
        async advance(seconds) { clock += seconds * 1000; for (const callback of [...intervals.values()]) callback(); await flush(); },
        async actor(value) { actor = value; render(); await flush(); },
        cancelModeSwitch() { consent = false; },
        destroy() { dead = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

test('Duration bounds and corrupt persisted timers fall back safely', () => {
    assert.deepEqual(timer.studyMinutes({ focus: '30', short: '3', long: '20' }), { focus: 30, short: 3, long: 20 });
    for (const focus of [0, 4, 181, 25.5, NaN, Infinity, '']) assert.equal(timer.studyMinutes({ focus, short: 5, long: 15 }), null);
    for (const raw of ['', '{', 'null', '{"version":1,"minutes":{},"mode":"constructor"}']) assert.equal(timer.restoreStudyTimer(raw).remaining, 1500);
    assert.notEqual(timer.studyTimerKey('alice'), timer.studyTimerKey('bob'));
});

test('A chosen focus duration persists between visits and is isolated by account', async () => {
    const h = harness(); await flush();
    await h.duration(40, 4, 20); assert.ok(text(h.tree).includes('40:00'));
    const storage = h.storage; h.destroy();
    const reopened = harness({ storage }); await flush(); assert.ok(text(reopened.tree).includes('40:00'));
    await reopened.actor('bob'); assert.ok(text(reopened.tree).includes('25:00'));
    await reopened.actor('alice'); assert.ok(text(reopened.tree).includes('40:00')); reopened.destroy();
});

test('Saving new settings keeps running and paused sessions; reopening restores the deadline and remaining time', async () => {
    const h = harness(); await flush(); await h.click('Start'); await h.advance(60);
    await h.duration(40); assert.ok(text(h.tree).includes('24:00'));
    const saved = JSON.parse(h.storage.get(timer.studyTimerKey('alice'))); assert.equal(saved.total, 1500); assert.equal(saved.minutes.focus, 40);
    const storage = h.storage, now = h.now; h.destroy();
    const reopened = harness({ storage, initialNow: now + 30_000 }); await flush(); assert.ok(text(reopened.tree).includes('23:30'));
    await reopened.click('Pause'); await reopened.duration(50); assert.ok(text(reopened.tree).includes('23:30'));
    await reopened.click('Reset'); assert.ok(text(reopened.tree).includes('50:00')); reopened.destroy();
});

test('Completing a custom focus session saves its actual minutes once and proportionate points', async () => {
    const h = harness(); await flush(); await h.duration(10); await h.click('Start'); await h.advance(600); await h.advance(20);
    assert.deepEqual(h.sessions, [{ actor: 'alice', type: 'pomodoro', minutes: 10 }]);
    assert.deepEqual(h.points, [{ actor: 'alice', value: 6 }]); h.destroy();
});

test('An expired restored timer does not resubmit completed history; restarting uses the saved settings', async () => {
    const h = harness(); await flush(); await h.duration(5); await h.click('Start'); const storage = h.storage, now = h.now; h.destroy();
    const reopened = harness({ storage, initialNow: now + 600_000 }); await flush(); assert.ok(text(reopened.tree).includes('00:00')); assert.equal(reopened.sessions.length, 0);
    await reopened.click('Restart'); assert.ok(text(reopened.tree).includes('05:00')); reopened.destroy();
});

test('A cancelled mode change retains the active session, breaks do not save focus activity, and blocked storage stays usable', async () => {
    const h = harness({ blocked: true }); await flush(); await h.duration(5, 1, 5); await h.click('Start'); await h.advance(30);
    h.cancelModeSwitch(); await h.click('Short Break'); assert.ok(text(h.tree).includes('04:30'));
    await h.click('Reset'); await h.click('Short Break'); await h.click('Start'); await h.advance(60);
    assert.equal(h.sessions.length, 0); assert.equal(h.points.length, 0); assert.ok(text(h.tree).includes('00:00')); h.destroy();
});
