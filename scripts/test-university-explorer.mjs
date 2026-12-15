import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { normalizeUniversityJourney } from '../app/lib/university-journey.mjs';

// Run the actual Explorer with controlled hook and persistence boundaries.
// No checks connect to Supabase, call AI, or change a real university plan.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const explorerCode = (await swc.transform(readFileSync('app/components/UniversityExplorer.js', 'utf8'), {
    filename: 'app/components/UniversityExplorer.js',
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
})).code;
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const clone = value => JSON.parse(JSON.stringify(value));
const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(done => setTimeout(done, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((done, fail) => { resolve = done; reject = fail; }); return { promise, resolve, reject }; };

function renderer() {
    const hooks = [], effects = [];
    let index = 0, scheduled = false, dead = false, component, props, output, writesAfterDestroy = 0;
    const render = () => { if (dead) return; index = 0; output = component(props); while (effects.length) effects.shift()(); };
    const schedule = () => { if (dead || scheduled) return; scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); };
    const react = {
        useState: initial => {
            const at = index++; hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial };
            return [hooks[at].value, next => {
                if (dead) { writesAfterDestroy++; return; }
                const value = typeof next === 'function' ? next(hooks[at].value) : next;
                if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); }
            }];
        },
        useRef: initial => { const at = index++; return hooks[at] ??= { current: initial }; },
        useMemo: (fn, deps) => { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) hooks[at] = { value: fn(), deps }; return hooks[at].value; },
        useEffect: (fn, deps) => {
            const at = index++;
            if (!hooks[at] || !same(hooks[at].deps, deps)) {
                const old = hooks[at]; hooks[at] = { deps };
                effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); });
            }
        },
    };
    return {
        react,
        jsx: { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'fragment' },
        mount(fn, initialProps) { component = fn; props = initialProps; render(); },
        update(nextProps = props) { props = nextProps; render(); },
        get output() { return output; }, get writesAfterDestroy() { return writesAfterDestroy; },
        destroy() { if (dead) return; dead = true; hooks.forEach(hook => hook?.cleanup?.()); },
    };
}

const nodes = node => Array.isArray(node) ? node.flatMap(nodes) : !node || typeof node !== 'object' ? [] : [node, ...nodes(node.props?.children)];
const text = node => Array.isArray(node) ? node.map(text).join(' ') : typeof node === 'string' || typeof node === 'number' ? String(node) : !node || typeof node !== 'object' ? '' : text(node.props?.children);
const learner = { id: 'explorer-learner-a', role: 'student' };
const otherLearner = { id: 'explorer-learner-b', role: 'student' };
const university = { id: 'university-one', name: 'Controlled University', location: 'Test city', rank: 12, tags: [], tuition: 'Recorded tuition', stats: 'Recorded statistics', requirements: 'Recorded admissions requirements' };
const savedJourney = { userId: learner.id, majors: ['Physics'], extracurriculars: [], certificates: [], safetyUnis: [], reachUnis: [], hardReachUnis: [], aiRecommendations: '- [x] Completed task', testScores: [{ test: 'SAT', score: '1450', date: '2026-09' }] };

function harness({ universities = [university], loading = false, dataErrors = [], journey = savedJourney, onSave = async () => ({ success: true }), user = learner } = {}) {
    const r = renderer(), saves = [], alerts = [];
    let refreshes = 0;
    let currentUser = user;
    let data = { loading, dataErrors, uniJourneys: journey ? [clone(journey)] : [] };
    const module = { exports: {} };
    vm.runInNewContext(explorerCode, {
        module, exports: module.exports, setTimeout, clearTimeout, queueMicrotask,
        alert: message => alerts.push(message),
        require: name => {
            if (name === 'react') return r.react;
            if (name === 'react/jsx-runtime') return r.jsx;
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg-icon' };
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: currentUser }) };
            if (name.endsWith('/university-journey.mjs')) return { normalizeUniversityJourney };
            if (name.endsWith('/DataContext')) return { useData: () => ({ ...data, refreshAll: () => { refreshes++; }, saveUniJourney: async draft => { saves.push(clone(draft)); return onSave(draft); } }) };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected Explorer dependency: ' + name);
        },
    });
    r.mount(module.exports.default, { universities });
    const find = (type, matcher) => nodes(r.output).find(node => node.type === type && matcher(node));
    return {
        saves, alerts,
        get output() { return r.output; }, get text() { return text(r.output); }, get refreshes() { return refreshes; }, get writesAfterDestroy() { return r.writesAfterDestroy; },
        get dataHasUser() { return Object.hasOwn(data, 'user'); },
        target() { const select = find('select', node => node.props['aria-label']?.startsWith('Add ')); assert.ok(select, 'Target selector is available'); return select; },
        choose(category = 'Reach', selector = this.target()) { selector.props.onChange({ target: { value: category } }); },
        click(label) { const button = find('button', node => text(node) === label); assert.ok(button, 'Missing button: ' + label); button.props.onClick(); },
        hasRole(role) { return nodes(r.output).some(node => node.props?.role === role); },
        update(patch, nextUniversities = universities) { const { user: nextUser, ...nextData } = patch; if (Object.hasOwn(patch, 'user')) currentUser = nextUser; data = { ...data, ...nextData }; universities = nextUniversities; r.update({ universities }); },
        destroy: () => r.destroy(),
    };
}

let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log('PASS ' + name); }

await test('Initial catalog loading exposes a loading status', async () => {
    const h = harness({ universities: [], loading: true });
    try { assert.ok(h.hasRole('status')); assert.ok(nodes(h.output).some(node => node.props?.['aria-label'] === 'Loading universities')); assert.doesNotMatch(h.text, /No universities published/); }
    finally { h.destroy(); }
});
await test('A successful empty catalog stops loading and explains unpublished content', async () => {
    const h = harness({ universities: [] });
    try { assert.match(h.text, /No universities published yet/); assert.ok(h.hasRole('status')); assert.ok(!nodes(h.output).some(node => node.props?.className === 'skeleton-pulse')); }
    finally { h.destroy(); }
});
await test('Failed catalog reads expose an error with a working retry', async () => {
    const h = harness({ universities: [], dataErrors: [{ table: 'universities', message: 'Controlled read failure' }] });
    try { assert.match(h.text, /Universities could not be loaded/); assert.match(h.text, /Controlled read failure/); assert.ok(h.hasRole('alert')); h.click('Retry'); assert.equal(h.refreshes, 1); }
    finally { h.destroy(); }
});
await test('A refresh error preserves the browsable catalog and retry', async () => {
    const h = harness({ dataErrors: [{ table: 'universities', message: 'Refresh offline' }] });
    try { assert.match(h.text, /Showing the last available catalog/); assert.match(h.text, /Controlled University/); h.click('Retry'); assert.equal(h.refreshes, 1); }
    finally { h.destroy(); }
});
await test('Missing fields and nullable tags display unknown values without fabricated statistics', async () => {
    const h = harness({ universities: [{ id: 'empty-fields', name: 'Incomplete University', location: null, tags: null }] });
    try { assert.match(h.text, /Rank not provided/); assert.match(h.text, /Not provided/); assert.doesNotMatch(h.text, /25%|10:1|Confidence Meter|Early Decision Recommended/); }
    finally { h.destroy(); }
});
await test('Actual cloud details and zero values are preserved', async () => {
    const h = harness({ universities: [{ ...university, tuition: 0, stats: '0% recorded acceptance', intlStudents: 0, facultyRatio: 'Recorded ratio', intl_students: '99%', faculty_ratio: 'Invented fallback' }] });
    try { assert.match(h.text, /0% recorded acceptance/); assert.match(h.text, /Recorded ratio/); assert.match(h.text, /Recorded admissions requirements/); assert.match(h.text, /Key Statistics/); assert.doesNotMatch(h.text, /99%|Invented fallback|Confidence Meter/); assert.ok(nodes(h.output).some(node => node.type === 'span' && node.props.children === 0)); }
    finally { h.destroy(); }
});
await test('Adding a target retains existing test scores and normalizes invalid list values', async () => {
    const h = harness({ journey: { ...savedJourney, majors: null, certificates: 'invalid', safetyUnis: null, reachUnis: null, extracurriculars: null } });
    try {
        h.choose(); await flush(); assert.equal(h.saves.length, 1);
        assert.deepEqual(h.saves[0].testScores, savedJourney.testScores); assert.deepEqual(h.saves[0].majors, []); assert.deepEqual(h.saves[0].certificates, []);
        assert.deepEqual(h.saves[0].reachUnis, [{ name: university.name, status: 'Planned' }]); assert.equal(h.saves[0].aiRecommendations, savedJourney.aiRecommendations); assert.equal(h.alerts.length, 1);
    } finally { h.destroy(); }
});
await test('Native Auth identity permits saving when DataContext exposes no user', async () => {
    const h = harness();
    try { assert.equal(h.dataHasUser, false); h.choose(); await flush(); assert.equal(h.saves.length, 1); assert.equal(h.saves[0].userId, learner.id); assert.equal(h.alerts.length, 1); }
    finally { h.destroy(); }
});
await test('An anonymous visitor cannot save a target', async () => {
    const h = harness({ user: null, journey: null });
    try { h.choose(); await flush(); assert.equal(h.saves.length, 0); assert.equal(h.alerts.length, 0); assert.match(h.text, /Sign in to save/); }
    finally { h.destroy(); }
});
await test('Rejected persistence is visible and never announces success', async () => {
    const h = harness({ onSave: async () => ({ success: false, error: 'Controlled target rejection' }) });
    try { h.choose(); await flush(); assert.match(h.text, /Controlled target rejection/); assert.ok(h.hasRole('alert')); assert.equal(h.alerts.length, 0); assert.equal(h.target().props.disabled, false); }
    finally { h.destroy(); }
});
await test('Undefined and null save results never confirm success', async () => {
    for (const result of [undefined, null, {}]) {
        const h = harness({ onSave: async () => result });
        try { h.choose(); await flush(); assert.match(h.text, /save could not be confirmed/); assert.equal(h.alerts.length, 0); }
        finally { h.destroy(); }
    }
});
await test('Thrown save errors are visible and restore the target control', async () => {
    const h = harness({ onSave: async () => { throw new Error('Controlled connection failure'); } });
    try { h.choose(); await flush(); assert.match(h.text, /Controlled connection failure/); assert.equal(h.alerts.length, 0); assert.equal(h.target().props.disabled, false); }
    finally { h.destroy(); }
});
await test('Loading an unseen journey gates target writes while retaining catalog browsing', async () => {
    const h = harness({ loading: true, journey: null });
    try { assert.match(h.text, /Controlled University/); assert.match(h.text, /Loading your university journey/); assert.equal(h.target().props.disabled, true); h.choose(); await flush(); assert.equal(h.saves.length, 0); assert.equal(h.alerts.length, 0); }
    finally { h.destroy(); }
});
await test('Journey read errors gate writes, keep the catalog, and provide a retry', async () => {
    const h = harness({ journey: null, dataErrors: [{ table: 'uni_journeys', message: 'Plan offline' }] });
    try { assert.match(h.text, /Controlled University/); assert.match(h.text, /Your university journey could not be loaded/); assert.equal(h.target().props.disabled, true); h.choose(); await flush(); assert.equal(h.saves.length, 0); h.click('Retry journey'); assert.equal(h.refreshes, 1); }
    finally { h.destroy(); }
});
await test('An unrelated table error does not prevent saving a loaded journey', async () => {
    const h = harness({ dataErrors: [{ table: 'messages', message: 'Message offline' }] });
    try { assert.equal(h.target().props.disabled, false); h.choose(); await flush(); assert.equal(h.saves.length, 1); assert.equal(h.alerts.length, 1); }
    finally { h.destroy(); }
});
await test('Immediate duplicate target actions produce one write', async () => {
    const pending = deferred(), h = harness({ onSave: () => pending.promise });
    try { const selector = h.target(); h.choose('Reach', selector); h.choose('Reach', selector); assert.equal(h.saves.length, 1); pending.resolve({ success: true }); await flush(); assert.equal(h.alerts.length, 1); }
    finally { h.destroy(); }
});
await test('A late response from an earlier account cannot confirm or show its failure', async () => {
    for (const result of [{ success: true }, { success: false, error: 'Previous-account failure' }]) {
        const pending = deferred(), h = harness({ onSave: () => pending.promise });
        try { h.choose(); h.update({ user: otherLearner, uniJourneys: [] }); pending.resolve(result); await flush(); assert.equal(h.alerts.length, 0); assert.doesNotMatch(h.text, /Previous-account failure/); assert.equal(h.target().props.disabled, false); }
        finally { h.destroy(); }
    }
});
await test('Returning to the first account does not revive an older pending confirmation', async () => {
    const pending = deferred(), h = harness({ onSave: () => pending.promise });
    try { h.choose(); h.update({ user: otherLearner, uniJourneys: [] }); h.update({ user: learner, uniJourneys: [savedJourney] }); pending.resolve({ success: true }); await flush(); assert.equal(h.alerts.length, 0); }
    finally { h.destroy(); }
});
await test('Unmounted Explorer ignores pending persistence responses', async () => {
    const pending = deferred(), h = harness({ onSave: () => pending.promise });
    h.choose(); h.destroy(); pending.resolve({ success: true }); await flush(); assert.equal(h.alerts.length, 0); assert.equal(h.writesAfterDestroy, 0);
});

console.log(`University Explorer: ${passed}/${passed} checks passed.`);
