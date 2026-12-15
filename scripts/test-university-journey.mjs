import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as workspaceRoutes from '../app/lib/workspace-routes.mjs';
import * as scopedReadCache from '../app/lib/scoped-read-cache.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';

// Compile and run the actual provider, journey screen and its form components.
// Service boundaries are in-memory fakes: these checks never connect to Supabase,
// call an AI endpoint, or read/change a real learner's university plan.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async filename => (await swc.transform(readFileSync(filename, 'utf8'), {
    filename,
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
})).code;
const [providerCode, journeyCode, helperCode] = await Promise.all([
    compile('app/contexts/DataContext.js'), compile('app/components/UniversityJourney.js'), compile('app/lib/university-journey.mjs'),
]);
const helperModule = { exports: {} };
vm.runInNewContext(helperCode, { module: helperModule, exports: helperModule.exports, Date });
const journeyHelpers = helperModule.exports;
const clone = value => JSON.parse(JSON.stringify(value));
const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(done => setTimeout(done, 0)); };
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };

// A small hook renderer also evaluates the actual local child components. This
// lets tests use form handlers and inspect disabled inputs instead of asserting
// source text. It is not a browser or a substitute for a full React DOM test.
function renderer() {
    const frames = new Map();
    let active, index = 0, scheduled = false, dead = false, component, props, output, effects, alive;
    const frame = path => { if (!frames.has(path)) frames.set(path, { hooks: [] }); alive.add(path); return frames.get(path); };
    const call = (fn, fnProps, path) => {
        const previous = active, previousIndex = index;
        active = frame(path); index = 0;
        const result = fn(fnProps);
        active = previous; index = previousIndex;
        return resolve(result, path);
    };
    const resolve = (node, path) => {
        if (Array.isArray(node)) return node.map((child, i) => resolve(child, path + '/' + (child?.key ?? i)));
        if (!node || typeof node !== 'object') return node;
        if (typeof node.type === 'function') return call(node.type, node.props, path + ':' + node.type.name);
        return { ...node, props: { ...node.props, children: resolve(node.props?.children, path + '/children') } };
    };
    const cleanup = target => target.hooks.forEach(hook => hook?.cleanup?.());
    const render = () => {
        if (dead) return;
        effects = []; alive = new Set();
        output = call(component, props, 'root');
        for (const [path, value] of frames) if (!alive.has(path)) { cleanup(value); frames.delete(path); }
        const pending = effects;
        pending.forEach(effect => effect());
    };
    const schedule = () => {
        if (dead || scheduled) return;
        scheduled = true;
        queueMicrotask(() => { scheduled = false; render(); });
    };
    const react = {
        createContext: () => ({ Provider: 'provider' }),
        useContext: () => output?.props.value,
        useState: initial => {
            const target = active, at = index++;
            target.hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial };
            return [target.hooks[at].value, next => {
                const value = typeof next === 'function' ? next(target.hooks[at].value) : next;
                if (!Object.is(value, target.hooks[at].value)) { target.hooks[at].value = value; schedule(); }
            }];
        },
        useRef: initial => { const at = index++; return active.hooks[at] ??= { current: initial }; },
        useMemo: (fn, deps) => { const at = index++; if (!active.hooks[at] || !same(active.hooks[at].deps, deps)) active.hooks[at] = { value: fn(), deps }; return active.hooks[at].value; },
        useCallback: (fn, deps) => { const at = index++; if (!active.hooks[at] || !same(active.hooks[at].deps, deps)) active.hooks[at] = { fn, deps }; return active.hooks[at].fn; },
        useEffect: (fn, deps) => {
            const target = active, at = index++;
            if (!target.hooks[at] || !same(target.hooks[at].deps, deps)) {
                const old = target.hooks[at]; target.hooks[at] = { deps };
                effects.push(() => { old?.cleanup?.(); target.hooks[at].cleanup = fn(); });
            }
        },
    };
    return {
        react,
        jsx: { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'fragment' },
        mount(fn, initialProps = {}) { component = fn; props = initialProps; render(); },
        update() { render(); },
        get output() { return output; },
        destroy() { dead = true; frames.forEach(cleanup); },
    };
}

const learner = { id: 'test-learner-a', role: 'student', firstName: 'Test' };
const otherLearner = { id: 'test-learner-b', role: 'student', firstName: 'Another' };
const baseJourney = (userId = learner.id) => ({
    userId, majors: ['Mathematics'], extracurriculars: [{ name: 'Robotics', description: 'Lead' }], certificates: [],
    safetyUnis: [], reachUnis: [], hardReachUnis: [], aiRecommendations: '',
    testScores: [{ test: 'SAT', score: '1450', date: '2026-09' }],
});
const snakeJourney = journey => ({ ...journeyHelpers.universityJourneyPayload(journey, journey.userId), id: 'controlled-journey' });
const quietConsole = { log() {}, warn() {}, error() {} };
const browser = {
    window: { addEventListener() {}, removeEventListener() {}, print() {} },
    document: { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} },
};

function providerHarness(initialUser = learner, initialPath = '/university') {
    const r = renderer(), calls = [];
    let currentUser = initialUser, rows = initialUser ? [snakeJourney(baseJourney(initialUser.id))] : [];
    let response, courseResponse, readErrors = new Map(), malformedJourneys = false;
    class Query {
        constructor(table) { this.table = table; this.filters = {}; this.operation = 'read'; }
        select(columns) { this.selected = true; this.columns = columns; return this; }
        eq(column, value) { this.filters[column] = value; return this; }
        order() { return this; } range() { return this; } limit() { return this; } in() { return this; }
        upsert(payload, options) { this.operation = 'upsert'; this.payload = payload; this.options = options; return this; }
        insert(payload) { this.operation = 'insert'; this.payload = payload; return this; }
        update(payload) { this.operation = 'update'; this.payload = payload; return this; }
        delete() { this.operation = 'delete'; return this; }
        async execute() {
            calls.push({ table: this.table, operation: this.operation, filters: { ...this.filters }, payload: this.payload && clone(this.payload), options: this.options, selected: this.selected, single: this.one });
            if (this.table === 'user_courses' && this.operation !== 'read') return courseResponse === undefined ? { data: { course_id: 'controlled-course' }, error: null } : await courseResponse;
            if (this.operation === 'upsert') {
                const result = response === undefined ? { data: { ...this.payload, id: 'confirmed-journey' }, error: null } : typeof response === 'function' ? await response(this.payload) : await response;
                if (result.data && !result.error) rows = [...rows.filter(row => row.user_id !== result.data.user_id), clone(result.data)];
                return result;
            }
            if (readErrors.has(this.table)) return { data: null, error: { message: readErrors.get(this.table) } };
            const data = this.table === 'uni_journeys' ? malformedJourneys ? [null] : rows.filter(row => !this.filters.user_id || row.user_id === this.filters.user_id) : [];
            return { data: clone(data), error: null };
        }
        single() { this.one = true; return this.execute(); }
        then(done, fail) { return this.execute().then(done, fail); }
    }
    const supabase = {
        from: table => new Query(table),
        channel: () => ({ on() { return this; }, subscribe() { return this; } }), removeChannel() {},
    };
    const module = { exports: {} };
    vm.runInNewContext(providerCode, {
        module, exports: module.exports, ...browser, console: quietConsole, Date, URLSearchParams,
        setTimeout, clearTimeout, queueMicrotask, setInterval: () => 1, clearInterval() {},
        require: name => {
            if (name === 'react') return r.react;
            if (name === 'react/jsx-runtime') return r.jsx;
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg-icon' };
            if (name === 'next/navigation') return { usePathname: () => initialPath };
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: currentUser, loading: false }) };
            if (name.endsWith('/supabase')) return { supabase };
            if (name.endsWith('/security')) return { sanitize: value => value };
            if (name.endsWith('/university-journey.mjs')) return journeyHelpers;
            if (name.endsWith('/workspace-routes.mjs')) return workspaceRoutes;
            if (name.endsWith('/scoped-read-cache.mjs')) return scopedReadCache;
            if (name.endsWith('/classroom-controls.mjs')) return classroomControls;
            if (name.endsWith('/api-client')) return { apiRequest: () => { throw new Error('Unexpected API call'); }, authFetch: () => { throw new Error('Unexpected API call'); } };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected provider dependency: ' + name);
        },
    });
    r.mount(module.exports.DataProvider, { children: null });
    return {
        get value() { return r.output.props.value; }, calls,
        response(next) { response = next; }, failRead(table, error = 'Controlled offline read') { readErrors.set(table, error); },
        courseResponse(next) { courseResponse = next; },
        malformedRefresh() { malformedJourneys = true; },
        setUser(user) { currentUser = user; r.update(); },
        destroy: () => r.destroy(),
    };
}

const nodes = node => Array.isArray(node) ? node.flatMap(nodes) : !node || typeof node !== 'object' ? [] : [node, ...nodes(node.props?.children)];
const text = node => Array.isArray(node) ? node.map(text).join(' ') : typeof node === 'string' || typeof node === 'number' ? String(node) : !node || typeof node !== 'object' ? '' : text(node.props?.children);
function isDisabled(target, root, inherited = false) {
    if (Array.isArray(root)) {
        for (const child of root) { const found = isDisabled(target, child, inherited); if (found !== undefined) return found; }
        return undefined;
    }
    if (!root || typeof root !== 'object') return undefined;
    if (root === target) return inherited || Boolean(root.props.disabled);
    return isDisabled(target, root.props.children, inherited || (root.type === 'fieldset' && Boolean(root.props.disabled)));
}
function journeyHarness({ initialJourney = baseJourney(), onSave = async draft => ({ success: true, journey: draft }), onRecommend, initialLoading = false, initialErrors = [] } = {}) {
    const r = renderer(), saves = [], requests = [], alerts = [];
    let currentUser = learner, journeys = initialJourney ? [clone(initialJourney)] : [], loading = initialLoading, dataErrors = initialErrors;
    const module = { exports: {} };
    vm.runInNewContext(journeyCode, {
        module, exports: module.exports, ...browser, console: quietConsole, Date, setTimeout, clearTimeout, queueMicrotask,
        alert: message => alerts.push(message),
        fetch: async url => { assert.equal(url, '/api/artifacts/exam_systems_data.json'); return { json: async () => ({ exams: [] }) }; },
        require: name => {
            if (name === 'react') return r.react;
            if (name === 'react/jsx-runtime') return r.jsx;
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: currentUser }) };
            if (name.endsWith('/DataContext')) return { useData: () => ({ uniJourneys: journeys, universities: [], loading, dataErrors, saveUniJourney: async draft => { saves.push(clone(draft)); return onSave(draft); } }) };
            if (name.endsWith('/university-journey.mjs')) return journeyHelpers;
            if (name.endsWith('/supabase')) return { supabase: { auth: { getSession: async () => ({ data: { session: null } }) } } };
            if (name.endsWith('/api-client')) return { authFetch: async (url, options) => { requests.push({ url, body: JSON.parse(options.body) }); if (!onRecommend) throw new Error('Unexpected AI request'); return onRecommend(url, options); } };
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg-icon' };
            if(name.endsWith('/AICost'))return{__esModule:true,default:'ai-cost'};
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected journey dependency: ' + name);
        },
    });
    r.mount(module.exports.default);
    const find = (type, matcher, scope = r.output) => nodes(scope).find(node => node.type === type && (typeof matcher === 'function' ? matcher(node) : matcher instanceof RegExp ? matcher.test(text(node)) : text(node) === matcher));
    return {
        saves, requests, alerts,
        get output() { return r.output; }, get text() { return text(r.output); },
        disabled(node) { return isDisabled(node, r.output); },
        section(title) { const section = find('div', node => node.props.className?.includes('journey-section') && text(node).includes(title)); assert.ok(section, 'Missing journey section: ' + title); return section; },
        button(label, scope) { const button = find('button', label, scope); assert.ok(button, 'Missing button: ' + label); return button; },
        click(label, scope) { const button = this.button(label, scope); assert.ok(!this.disabled(button), 'Disabled button: ' + label); return button.props.onClick(); },
        input(placeholder, scope = r.output) { const input = find('input', node => node.props.placeholder === placeholder, scope); assert.ok(input, 'Missing input: ' + placeholder); return input; },
        change(placeholder, value, scope) { const input = this.input(placeholder, scope); assert.ok(!this.disabled(input), 'Disabled input: ' + placeholder); input.props.onChange({ target: { value } }); },
        reload(nextJourneys) { journeys = clone(nextJourneys); r.update(); },
        setDataStatus(nextLoading, nextErrors = []) { loading = nextLoading; dataErrors = nextErrors; r.update(); },
        setUser(user, nextJourneys = []) { currentUser = user; journeys = clone(nextJourneys); r.update(); },
        destroy: () => r.destroy(),
    };
}

async function addMajor(h, name = 'Physics') {
    h.change('e.g. Computer Science', name); await flush();
    h.click('Add', h.section('Intended Majors')); await flush();
}
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS ' + name); }

await test('The real provider saves test attempts, owns the row, and confirms the returned cloud record', async () => {
    const h = providerHarness();
    try {
        await flush();
        const draft = { ...baseJourney(), userId: otherLearner.id, testScores: [{ test: 'IELTS', score: '7.5', date: '2026-10' }] };
        const result = await h.value.saveUniJourney(draft); await flush();
        const write = h.calls.find(call => call.operation === 'upsert');
        assert.equal(write.table, 'uni_journeys'); assert.equal(write.payload.user_id, learner.id);
        assert.deepEqual(write.payload.test_scores, draft.testScores);
        assert.equal(write.options.onConflict, 'user_id'); assert.equal(write.selected, true); assert.equal(write.single, true);
        assert.equal(result.success, true); assert.equal(result.journey.userId, learner.id);
        assert.deepEqual(clone(result.journey.testScores), draft.testScores);
        assert.deepEqual(clone(h.value.uniJourneys[0].testScores), draft.testScores);
    } finally { h.destroy(); }
});
await test('A rejected or unconfirmed upsert is a failure and cannot install a saved journey', async () => {
    for (const response of [{ data: null, error: { message: 'Controlled save rejection' } }, { data: null, error: null }, { data: snakeJourney(baseJourney(otherLearner.id)), error: null }]) {
        const h = providerHarness();
        try {
            await flush(); h.response(response);
            const result = await h.value.saveUniJourney({ ...baseJourney(), majors: ['Rejected draft'] }); await flush();
            assert.equal(result.success, false); assert.ok(result.error);
            assert.deepEqual(clone(h.value.uniJourneys[0].majors), ['Mathematics']);
        } finally { h.destroy(); }
    }
});
await test('Guest saves reject before any university journey mutation', async () => {
    const h = providerHarness(null);
    try { await flush(); const result = await h.value.saveUniJourney(baseJourney()); assert.equal(result.success, false); assert.match(result.error, /sign in/i); assert.equal(h.calls.some(call => call.operation === 'upsert'), false); }
    finally { h.destroy(); }
});
await test('A confirmed save remains successful when an unrelated read is offline or its refresh throws', async () => {
    for (const throws of [false, true]) {
        const h = providerHarness();
        try {
            await flush(); if (throws) h.malformedRefresh(); else h.failRead('role_permissions');
            const result = await h.value.saveUniJourney({ ...baseJourney(), majors: ['Saved Physics'] }); await flush();
            assert.equal(result.success, true); assert.deepEqual(clone(result.journey.majors), ['Saved Physics']);
            if (throws) assert.match(result.warning, /saved.*could not be refreshed/i);
            else assert.ok(h.value.dataErrors.some(error => error.table === 'role_permissions'));
        } finally { h.destroy(); }
    }
});
await test('An old provider save cannot populate the next signed-in learner workspace', async () => {
    const h = providerHarness(), gate = deferred();
    try {
        await flush(); h.response(gate.promise);
        const pending = h.value.saveUniJourney({ ...baseJourney(), majors: ['Old learner draft'] });
        h.setUser(otherLearner); await flush();
        gate.resolve({ data: snakeJourney({ ...baseJourney(), majors: ['Old learner draft'] }), error: null });
        const result = await pending; await flush();
        assert.equal(result.success, true);
        assert.equal(h.value.uniJourneys.some(journey => journey.userId === learner.id), false);
    } finally { h.destroy(); }
});
await test('An old provider save cannot replace a newer plan after returning to the same learner account', async () => {
    const h = providerHarness(), gate = deferred();
    try {
        await flush(); h.response(gate.promise);
        const pending = h.value.saveUniJourney({ ...baseJourney(), majors: ['Old pending A plan'] });
        h.setUser(otherLearner); await flush(); h.setUser(learner); await flush();
        h.response(undefined);
        const newer = await h.value.saveUniJourney({ ...baseJourney(), majors: ['New confirmed A plan'] }); await flush();
        assert.equal(newer.success, true);
        gate.resolve({ data: snakeJourney({ ...baseJourney(), majors: ['Old pending A plan'] }), error: null });
        await pending; await flush();
        assert.deepEqual(clone(h.value.uniJourneys.find(journey => journey.userId === learner.id).majors), ['New confirmed A plan']);
    } finally { h.destroy(); }
});
await test('The real testing screen keeps saved attempts after provider reload', async () => {
    const h = journeyHarness();
    try { await flush(); h.click(/Testing/); await flush(); assert.match(h.text, /1450/); h.reload([clone(baseJourney())]); await flush(); assert.match(h.text, /1450/); assert.equal(h.saves.length, 0); }
    finally { h.destroy(); }
});
await test('The actual score form saves each attempt and adopts the confirmed saved record', async () => {
    let confirmedJourney;
    const h = journeyHarness({ onSave: async draft => {
        confirmedJourney = { ...draft, testScores: [...draft.testScores, { test: 'IELTS', score: '7.5', date: '2026-08' }] };
        return { success: true, journey: confirmedJourney };
    } });
    try {
        await flush(); h.click(/Testing/); await flush();
        h.change('e.g. 1550', ' 1530 ');
        const month = nodes(h.output).find(node => node.type === 'input' && node.props.type === 'month');
        month.props.onChange({ target: { value: '2026-10' } }); await flush();
        h.click('Log Attempt'); await flush();
        assert.equal(h.saves.length, 1);
        assert.deepEqual(h.saves[0].testScores, [{ test: 'SAT', score: '1450', date: '2026-09' }, { test: 'SAT', score: '1530', date: '2026-10' }]);
        assert.match(h.text, /1450/); assert.match(h.text, /1530/); assert.match(h.text, /7\.5/);
        h.reload([confirmedJourney]); await flush(); assert.match(h.text, /1530/); assert.match(h.text, /7\.5/); assert.equal(h.saves.length, 1);
    } finally { h.destroy(); }
});
await test('A failed autosave retains the draft, displays the error, and retry resubmits that draft', async () => {
    let count = 0;
    const h = journeyHarness({ onSave: async draft => ++count === 1 ? { success: false, error: 'Controlled write rejection' } : { success: true, journey: draft } });
    try {
        await flush(); await addMajor(h);
        assert.match(h.text, /Controlled write rejection/); assert.doesNotMatch(h.text, /Last saved:/);
        assert.match(text(h.section('Intended Majors')), /Physics/);
        h.reload([{ ...baseJourney(), majors: ['Background replacement'] }]); await flush();
        assert.match(text(h.section('Intended Majors')), /Physics/); assert.doesNotMatch(text(h.section('Intended Majors')), /Background replacement/);
        await h.click(/Retry save/i); await flush();
        assert.equal(h.saves.length, 2); assert.deepEqual(h.saves[1].majors, ['Mathematics', 'Physics']);
        assert.doesNotMatch(h.text, /Controlled write rejection/); assert.match(h.text, /Last saved:/);
    } finally { h.destroy(); }
});
await test('A thrown autosave also exposes retry and retains the unsaved edit', async () => {
    const h = journeyHarness({ onSave: async () => { throw new Error('Controlled transport failure'); } });
    try { await flush(); await addMajor(h, 'Chemistry'); assert.match(h.text, /Controlled transport failure/); assert.match(text(h.section('Intended Majors')), /Chemistry/); assert.ok(h.button(/Retry save/i)); assert.doesNotMatch(h.text, /Last saved:/); }
    finally { h.destroy(); }
});
await test('A pending save disables the real forms and blocks a second stale event', async () => {
    const gate = deferred(), h = journeyHarness({ onSave: () => gate.promise });
    try {
        await flush(); const staleRemove = h.button(node=>/^Remove /.test(node.props['aria-label']||''), h.section('Intended Majors'));
        await addMajor(h);
        assert.equal(h.saves.length, 1);
        const section = h.section('Intended Majors');
        for (const node of nodes(section).filter(node => ['input', 'button', 'select'].includes(node.type))) assert.equal(h.disabled(node), true, 'Every journey editor must be disabled while saving');
        staleRemove.props.onClick(); await flush(); assert.equal(h.saves.length, 1);
        h.reload([{ ...baseJourney(), majors: ['Pending background replacement'] }]); await flush();
        assert.match(text(h.section('Intended Majors')), /Physics/);
        gate.resolve({ success: true, journey: h.saves[0] }); await flush();
        assert.match(h.text, /Last saved:/); assert.equal(h.disabled(h.input('e.g. Computer Science')), false);
    } finally { h.destroy(); }
});
await test('A clean journey accepts background updates without writing them back', async () => {
    const h = journeyHarness();
    try { await flush(); h.reload([{ ...baseJourney(), majors: ['Background Astronomy'] }]); await flush(); assert.match(text(h.section('Intended Majors')), /Background Astronomy/); assert.equal(h.saves.length, 0); }
    finally { h.destroy(); }
});
await test('Editors cannot submit an empty replacement while the owned journey is loading or unavailable', async () => {
    const h = journeyHarness({ initialJourney: null, initialLoading: true });
    try {
        await flush(); assert.equal(h.disabled(h.input('e.g. Computer Science')), true); assert.match(h.text, /Loading your university plan/);
        h.setDataStatus(false, [{ table: 'uni_journeys', message: 'Controlled plan read failure' }]); await flush();
        assert.equal(h.disabled(h.input('e.g. Computer Science')), true); assert.match(h.text, /saved plan could not be loaded/i); assert.equal(h.saves.length, 0);
        h.reload([baseJourney()]); h.setDataStatus(false); await flush();
        assert.equal(h.disabled(h.input('e.g. Computer Science')), false); assert.match(text(h.section('Intended Majors')), /Mathematics/);
    } finally { h.destroy(); }
});
await test('A stale save response cannot install old edits or save status after an account switch', async () => {
    const gate = deferred(), h = journeyHarness({ onSave: () => gate.promise });
    try {
        await flush(); await addMajor(h, 'Old learner Physics');
        h.setUser(otherLearner, [{ ...baseJourney(otherLearner.id), majors: ['New learner Economics'] }]); await flush();
        gate.resolve({ success: true, journey: h.saves[0] }); await flush();
        assert.match(text(h.section('Intended Majors')), /New learner Economics/);
        assert.doesNotMatch(h.text, /Old learner Physics|Last saved:/);
    } finally { h.destroy(); }
});
await test('An old screen save cannot replace or unlock a newer draft after an A-to-B-to-A account return', async () => {
    const first = deferred(), second = deferred();
    let count = 0;
    const h = journeyHarness({ onSave: () => ++count === 1 ? first.promise : second.promise });
    try {
        await flush(); await addMajor(h, 'Old pending A Physics');
        h.setUser(otherLearner, [baseJourney(otherLearner.id)]); await flush();
        h.setUser(learner, [baseJourney()]); await flush();
        await addMajor(h, 'New pending A Biology'); assert.equal(h.saves.length, 2);
        first.resolve({ success: true, journey: h.saves[0] }); await flush();
        assert.match(text(h.section('Intended Majors')), /New pending A Biology/);
        assert.doesNotMatch(h.text, /Old pending A Physics|Last saved:/);
        assert.equal(h.disabled(h.input('e.g. Computer Science')), true, 'The old response cannot finish the newer save');
        second.resolve({ success: true, journey: h.saves[1] }); await flush();
        assert.match(text(h.section('Intended Majors')), /New pending A Biology/);
        assert.equal(h.disabled(h.input('e.g. Computer Science')), false); assert.match(h.text, /Last saved:/);
    } finally { h.destroy(); }
});
await test('A pending AI roadmap disables editing and ignores its response after an account switch', async () => {
    const gate = deferred(), h = journeyHarness({ onRecommend: () => gate.promise });
    try {
        await flush(); const pending = h.click(/Generate AI Roadmap/); await flush();
        assert.equal(h.requests.length, 1); assert.equal(h.disabled(h.input('e.g. Computer Science')), true);
        h.setUser(otherLearner, [{ ...baseJourney(otherLearner.id), majors: ['New learner Economics'] }]); await flush();
        gate.resolve({ ok: true, json: async () => ({ recommendations: 'Old learner recommendations\n- [ ] Old task' }) });
        await pending; await flush();
        assert.equal(h.saves.length, 0); assert.match(text(h.section('Intended Majors')), /New learner Economics/);
        assert.doesNotMatch(h.text, /Old learner recommendations|Old task|Last saved:/);
    } finally { h.destroy(); }
});
await test('Roadmap helpers preserve legacy bullets, existing completion, headings and task line identity', async () => {
    const roadmap = 'Plan\n\n- Read admissions guide\n* [x] Book exam\n  - [ ] Prepare essays\nClosing paragraph';
    const tasks = journeyHelpers.roadmapChecklist(roadmap);
    assert.deepEqual(clone(tasks), [
        { lineIndex: 2, task: 'Read admissions guide', done: false },
        { lineIndex: 3, task: 'Book exam', done: true },
        { lineIndex: 4, task: 'Prepare essays', done: false },
    ]);
    const toggled = journeyHelpers.toggleRoadmapTask(roadmap, tasks[0].lineIndex);
    assert.equal(toggled, roadmap.replace('- Read admissions guide', '- [x] Read admissions guide'));
    assert.equal(journeyHelpers.toggleRoadmapTask(toggled, 0), toggled);
    assert.equal(journeyHelpers.toggleRoadmapTask(toggled, 2), roadmap.replace('- Read admissions guide', '- [ ] Read admissions guide'));
});
await test('The actual roadmap checklist saves completion and restores it on reload', async () => {
    const plan = { ...baseJourney(), aiRecommendations: 'Strategy\n- [ ] Submit application\n- [x] Book exam' };
    const h = journeyHarness({ initialJourney: plan });
    try {
        await flush(); h.click(/AI Roadmap/); await flush();
        const task = nodes(h.output).find(node => node.type === 'label' && text(node).includes('Submit application'));
        const checkbox = nodes(task).find(node => node.type === 'input' && node.props.type === 'checkbox');
        assert.ok(checkbox, 'Missing roadmap task checkbox'); assert.equal(checkbox.props.checked, false);
        checkbox.props.onChange(); await flush();
        assert.equal(h.saves.length, 1); assert.match(h.saves[0].aiRecommendations, /- \[x\] Submit application/);
        h.reload([h.saves[0]]); await flush();
        const restored = nodes(h.output).find(node => node.type === 'label' && text(node).includes('Submit application'));
        assert.equal(nodes(restored).find(node => node.type === 'input' && node.props.type === 'checkbox').props.checked, true);
        assert.equal(h.saves.length, 1);
    } finally { h.destroy(); }
});

await test('Late course enrollment, leave and progress replies cannot reload another signed-in actor', async () => {
    for (const operation of ['enrollCourse','dropCourse','updateCourseProgress']) {
        const h = providerHarness();
        try {
            await flush(); const pending = deferred(); h.courseResponse(pending.promise);
            const saving = h.value[operation]('controlled-course', 50, ['lesson-a']); await flush();
            h.setUser(otherLearner); await flush();
            const reads = h.calls.filter(call => call.operation === 'read').length;
            pending.resolve({ data: { course_id: 'controlled-course' }, error: null });
            const result = await saving; await flush();
            assert.equal(result.stale, true); assert.equal(h.value.dataReady, true);
            assert.equal(h.calls.filter(call => call.operation === 'read').length, reads, operation);
        } finally { h.destroy(); }
    }
});
await test('Returning to the same actor does not revive a course mutation from an obsolete login generation', async () => {
    for (const operation of ['enrollCourse','dropCourse','updateCourseProgress']) {
        const h = providerHarness();
        try {
            await flush(); const pending = deferred(); h.courseResponse(pending.promise);
            const saving = h.value[operation]('controlled-course', 50, ['lesson-a']); await flush();
            h.setUser(otherLearner); await flush(); h.setUser(learner); await flush();
            const reads = h.calls.filter(call => call.operation === 'read').length;
            pending.resolve({ data: { course_id: 'controlled-course' }, error: null });
            assert.equal((await saving).stale, true); await flush();
            assert.equal(h.value.dataReady, true); assert.equal(h.calls.filter(call => call.operation === 'read').length, reads, operation);
        } finally { h.destroy(); }
    }
});

await test('Signed-in contact, notices, groups load only lightweight sidebar permissions', async () => {
    for (const path of ['/contact','/notices','/community']) {
        const h=providerHarness(learner,path);
        try { await flush(); assert.equal(h.value.connectionStatus,'connected'); assert.equal(h.value.dataReady,true); assert.deepEqual(h.calls.map(row=>row.table),['role_permissions']); }
        finally { h.destroy(); }
    }
});
await test('Anonymous public utility pages do not load private or whole-library workspace data', async () => {
    for (const path of ['/contact','/notices','/community']) {
        const h=providerHarness(null,path);
        try { await flush(); assert.equal(h.calls.length,0); assert.equal(h.value.loading,false); }
        finally { h.destroy(); }
    }
});

console.log(`\n${passed} university journey, course actor and shared-page shell checks passed. No live plans or AI requests were changed.`);


