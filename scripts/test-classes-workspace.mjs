import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { classesCopy, classroomOverview, filterClassrooms } from '../app/lib/classes-copy.mjs';

// Execute the actual screen and dialog. Only React/Next/context/DOM boundaries
// are controlled. These checks never sign in, contact Supabase or mutate records.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const code = (await swc.transform(readFileSync('app/classes/page.js', 'utf8'), {
    filename: 'app/classes/page.js',
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
})).code + '\nmodule.exports.ControlledDialog = ClassDialog;';
const copyModule = { classesCopy, classroomOverview, filterClassrooms };
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const flush = async () => { for (let i = 0; i < 6; i++) await new Promise(done => setTimeout(done, 0)); };
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { resolve, promise }; };
const student = { id: 'student', role: 'student' }, teacher = { id: 'teacher', role: 'teacher' };
const now = Date.parse('2026-10-13T12:00:00Z');
const jsx = { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'fragment' };

function nodes(tree, predicate, result = []) {
    if (Array.isArray(tree)) { tree.forEach(child => nodes(child, predicate, result)); return result; }
    if (!tree || typeof tree !== 'object') return result;
    if (predicate(tree)) result.push(tree);
    nodes(tree.props?.children, predicate, result);
    return result;
}
function text(tree) {
    if (Array.isArray(tree)) return tree.map(text).join(' ');
    if (tree == null || typeof tree === 'boolean') return '';
    return typeof tree === 'object' ? text(tree.props?.children) : String(tree);
}

function loadComponent(react, dependency, extra = {}) {
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module, exports: module.exports, Date, Intl, URLSearchParams, setTimeout, clearTimeout, ...extra,
        require(name) {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return jsx;
            if (name === 'next/link') return { __esModule: true, default: 'a' };
            if (name.endsWith('/classes-copy.mjs')) return copyModule;
            if (name.endsWith('/AppIcons')) return { IconClasses: 'icon', ArrowRight: 'arrow' };
            if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_object, key) => String(key) }) };
            return dependency(name);
        },
    });
    return module.exports;
}

function harness(user = student) {
    let actor = user, language = 'en', output, index = 0, queued = false, dead = false;
    const hooks = [], effects = [], calls = [], navigation = [];
    const rows = [
        { id: 'sat', name: 'Weekend SAT', subject: 'SAT Math', teacherId: 'teacher', teacherName: 'Tutor Anna', code: 'ABC123', students: [{ userId: 'student' }], summatives: [] },
        { id: 'ielts', name: 'IELTS speaking', subject: 'IELTS', teacherId: 'teacher', teacherName: 'Tutor Anna', code: 'DEF123', students: [], summatives: [] },
    ];
    const data = {
        loading: false, dataReady: true, dataErrors: [], rolePermissions: [],
        getMyClasses: () => rows.filter(row => row.teacherId === actor.id || row.students.some(item => item.userId === actor.id)),
        createClass: async (name, subject) => { calls.push(['create', name, subject]); return { id: 'created' }; },
        joinClass: async value => { calls.push(['join', value]); return { success: true, classId: 'joined' }; },
        refreshData: async () => { calls.push(['refresh']); },
    };
    const schedule = () => { if (!dead && !queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); } };
    const react = {
        useState(initial) {
            const at = index++;
            hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial };
            return [hooks[at].value, next => { hooks[at].value = typeof next === 'function' ? next(hooks[at].value) : next; schedule(); }];
        },
        useRef(initial) { const at = index++; hooks[at] ??= { current: initial }; return hooks[at]; },
        useEffect(fn, deps) {
            const at = index++;
            if (!hooks[at] || !same(hooks[at].deps, deps)) { const old = hooks[at]; hooks[at] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); }); }
        },
    };
    const router = { push: value => navigation.push(value), replace: value => navigation.push(value) };
    const component = loadComponent(react, name => {
        if (name === 'next/navigation') return { useRouter: () => router };
        if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: actor, loading: false, isAuthenticated: !!actor }) };
        if (name.endsWith('/DataContext')) return { useData: () => data };
        if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language }) };
        if(name.endsWith('/AICost'))return{__esModule:true,default:'ai-cost'};
        if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
        throw new Error('Unexpected dependency: ' + name);
    }, { navigator: { clipboard: { writeText: async value => calls.push(['copy', value]) } } });
    function render() { if (dead) return; index = 0; output = component.default(); effects.splice(0).forEach(effect => effect()); }
    render();
    return {
        data, calls, navigation, get output() { return output; }, update: render,
        switchActor(value) { actor = value; render(); }, switchLanguage(value) { language = value; render(); },
        destroy() { dead = true; hooks.forEach(hook => hook?.cleanup?.()); },
    };
}

const button = (h, label) => nodes(h.output, node => node.type === 'button' && text(node).replace(/^＋\s*/, '').trim() === label)[0];
const input = (h, id) => nodes(h.output, node => node.type === 'input' && node.props.id === id)[0];
const form = h => nodes(h.output, node => node.type === 'form')[0];
const withHarness = async (user, action) => { const h = harness(user); try { await flush(); await action(h); } finally { h.destroy(); } };
let passed = 0;
async function test(name, action) { await action(); passed++; console.log('PASS ' + name); }

await test('Real assignment overview excludes submitted/closed work and distinguishes future work', () => {
    const cls = { teacherId: teacher.id, students: [{ userId: student.id }], code: 'ABC123', summatives: [
        { id: 'ready', availableUntil: '2026-10-14T00:00:00Z' },
        { id: 'done', studentPapers: { [student.id]: { is_submitted: true } } },
        { id: 'future', availableFrom: '2026-10-15T00:00:00Z' },
        { id: 'closed', availableUntil: '2026-10-12T00:00:00Z' },
    ] };
    const learner = classroomOverview(cls, student, now), owner = classroomOverview(cls, teacher, now);
    assert.equal(learner.memberCount, 1); assert.equal(learner.assignmentCount, 4);
    assert.equal(learner.readyCount, 1); assert.equal(learner.upcomingCount, 1);
    assert.equal(learner.nextDue, Date.parse('2026-10-14T00:00:00Z'));
    assert.equal(owner.readyCount, 2);
    assert.equal(classroomOverview({}, student, now).memberCount, 0);
});
await test('Invitation codes display only for owning teaching accounts or permitted admins', () => {
    const cls = { teacherId: teacher.id, code: 'ABC123' };
    assert.equal(classroomOverview(cls, student, now).canSeeCode, false);
    assert.equal(classroomOverview(cls, teacher, now).canSeeCode, true);
    assert.equal(classroomOverview(cls, { id: 'other', role: 'teacher' }, now).canSeeCode, false);
    assert.equal(classroomOverview(cls, { id: 'admin', role: 'admin', adminPermissions: { can_manage_classes: false } }, now).canSeeCode, false);
    assert.equal(classroomOverview(cls, { id: 'admin', role: 'admin', adminPermissions: null }, now).canSeeCode, true);
});
await test('Learner sees only enrolled classrooms and no create or invitation-code controls', () => withHarness(student, h => {
    assert.match(text(h.output), /Weekend SAT/); assert.doesNotMatch(text(h.output), /IELTS speaking|ABC123/);
    assert.equal(button(h, classesCopy.en.create), undefined);
}));
await test('Live search filters real subjects and clear filters restores every classroom', () => withHarness(teacher, async h => {
    assert.equal(nodes(h.output, node => node.type === 'article').length, 2);
    input(h, 'class-search').props.onChange({ target: { value: 'IELTS' } }); await flush();
    assert.equal(nodes(h.output, node => node.type === 'article').length, 1); assert.match(text(h.output), /IELTS speaking/);
    input(h, 'class-search').props.onChange({ target: { value: 'no-match' } }); await flush(); assert.match(text(h.output), /No matching classes/);
    button(h, classesCopy.en.clear).props.onClick(); await flush(); assert.equal(nodes(h.output, node => node.type === 'article').length, 2);
    assert.equal(filterClassrooms([classroomOverview({ name: 'SAT', subject: 'Math', teacherName: 'Anna', teacherId: 'other' }, student)], { search: 'anna', view: 'joined' }).length, 1);
}));
await test('Teacher feature permission hides create and private loading hides stale class records', () => withHarness(teacher, h => {
    h.data.rolePermissions = [{ role: 'teacher', feature_key: 'can_create_class', enabled: false }]; h.update();
    assert.equal(button(h, classesCopy.en.create), undefined);
    h.data.dataReady = false; h.update(); assert.doesNotMatch(text(h.output), /Weekend SAT|ABC123/); assert.match(text(h.output), /Loading your classrooms/);
}));
await test('Join normalizes the actual native code and opens the returned classroom', () => withHarness(student, async h => {
    button(h, classesCopy.en.join).props.onClick(); await flush(); input(h, 'class-join-code').props.onChange({ target: { value: 'abc123' } }); await flush();
    await form(h).props.onSubmit({ preventDefault() {} }); await flush();
    assert.deepEqual(h.calls, [['join', 'ABC123']]); assert.deepEqual(h.navigation, ['/classroom/joined']);
}));
await test('Create preserves entered names/subjects and uses the native classroom destination', () => withHarness(teacher, async h => {
    button(h, classesCopy.en.create).props.onClick(); await flush();
    input(h, 'class-name').props.onChange({ target: { value: '  Saturday SAT  ' } }); input(h, 'class-new-subject').props.onChange({ target: { value: '  SAT Math  ' } }); await flush();
    await form(h).props.onSubmit({ preventDefault() {} }); await flush();
    assert.deepEqual(h.calls, [['create', 'Saturday SAT', 'SAT Math']]); assert.deepEqual(h.navigation, ['/classroom/created']);
}));
await test('Busy mutation prevents duplicate joins, survives refresh and suppresses old-actor navigation', () => withHarness(student, async h => {
    const request = deferred(); h.data.joinClass = async value => { h.calls.push(['join', value]); return request.promise; };
    button(h, classesCopy.en.join).props.onClick(); await flush(); input(h, 'class-join-code').props.onChange({ target: { value: 'abc123' } }); await flush();
    const submit = form(h).props.onSubmit, pending = submit({ preventDefault() {} }); await submit({ preventDefault() {} }); await flush();
    assert.equal(h.calls.length, 1); assert.equal(nodes(h.output, node => node.type === 'fieldset')[0].props.disabled, true);
    h.data.loading = true; h.update(); assert.equal(nodes(h.output, node => node.type === 'form').length, 1);
    h.switchActor(teacher); await flush(); request.resolve({ success: true, classId: 'old-actor-class' }); await pending; await flush();
    assert.equal(h.navigation.length, 0); assert.equal(nodes(h.output, node => node.type === 'form').length, 0);
}));
await test('Native errors retain the code with enabled retry and no false success navigation', () => withHarness(student, async h => {
    h.data.joinClass = async () => ({ success: false, error: 'Class code was not found' });
    button(h, classesCopy.en.join).props.onClick(); await flush(); input(h, 'class-join-code').props.onChange({ target: { value: 'abc123' } }); await flush();
    await form(h).props.onSubmit({ preventDefault() {} }); await flush();
    assert.equal(input(h, 'class-join-code').props.value, 'ABC123'); assert.match(text(h.output), /Class code was not found/);
    assert.equal(button(h, classesCopy.en.joinSubmit).props.disabled, false); assert.equal(h.navigation.length, 0);
}));
await test('All five dictionaries are complete and titles/actions render in the selected language', () => withHarness(student, async h => {
    for (const [language, copy] of Object.entries(classesCopy)) {
        assert.deepEqual(Object.keys(copy).sort(), Object.keys(classesCopy.en).sort(), language);
        assert.ok(Object.values(copy).every(value => typeof value === 'string' && value.trim()));
        h.switchLanguage(language); await flush(); assert.equal(text(nodes(h.output, node => node.type === 'h1')[0]), copy.title);
        assert.ok(button(h, copy.join));
    }
}));
await test('Native classroom fetch errors present a refresh action without replacing saved records', () => withHarness(student, async h => {
    h.data.dataErrors = [{ table: 'classroom', message: 'Network timeout' }]; h.update();
    assert.match(text(h.output), /Weekend SAT|Some classroom information could not be loaded/);
    button(h, classesCopy.en.retry).props.onClick(); await flush(); assert.deepEqual(h.calls, [['refresh']]);
}));
await test('Dialog focuses inputs, traps Tab, honors Escape/busy state and restores opener/scroll', () => {
    let index = 0, blocked = false, closeCount = 0;
    const hooks = [], effects = [], listeners = new Map();
    const document = { activeElement: null, body: { style: { overflow: 'auto' } }, addEventListener: (event, fn) => listeners.set(event, fn), removeEventListener: event => listeners.delete(event) };
    const element = name => ({ name, isConnected: true, offsetParent: {}, focus() { document.activeElement = this; } });
    const prior = element('opener'), first = element('input'), last = element('submit'); document.activeElement = prior;
    const root = { querySelector: () => first, querySelectorAll: () => blocked ? [] : [first, last], contains: value => value === first || value === last, focus() { document.activeElement = root; } };
    const react = {
        useRef(value) { const at = index++; hooks[at] ??= { current: value }; return hooks[at]; },
        useEffect(fn) { const at = index++; if (!hooks[at]) { hooks[at] = {}; effects.push(() => { hooks[at].cleanup = fn(); }); } },
    };
    const component = loadComponent(react, () => ({}), { document });
    const render = () => { index = 0; return component.ControlledDialog({ kind: 'join', copy: classesCopy.en, busy: blocked, onClose: () => closeCount++, children: null }); };
    const tree = render(); hooks[0].current = root; effects.splice(0).forEach(effect => effect());
    const section = nodes(tree, node => node.type === 'section')[0];
    assert.equal(section.props.role, 'dialog'); assert.equal(section.props['aria-modal'], 'true'); assert.equal(document.activeElement, first); assert.equal(document.body.style.overflow, 'hidden');
    const event = (key, shiftKey = false) => ({ key, shiftKey, prevented: false, preventDefault() { this.prevented = true; } });
    document.activeElement = last; const tab = event('Tab'); listeners.get('keydown')(tab); assert.equal(document.activeElement, first); assert.equal(tab.prevented, true);
    const back = event('Tab', true); listeners.get('keydown')(back); assert.equal(document.activeElement, last);
    blocked = true; render(); listeners.get('keydown')(event('Escape')); assert.equal(closeCount, 0);
    const pendingTab = event('Tab'); listeners.get('keydown')(pendingTab); assert.equal(document.activeElement, root); assert.equal(pendingTab.prevented, true);
    blocked = false; render(); listeners.get('keydown')(event('Escape')); assert.equal(closeCount, 1);
    hooks.forEach(hook => hook?.cleanup?.()); assert.equal(document.activeElement, prior); assert.equal(document.body.style.overflow, 'auto'); assert.equal(listeners.size, 0);
});

// Exercise the actual DataProvider mutation against its RPC/cache boundary.
// The previous implementation awaited a complete workspace fetch after the
// membership transaction, so a successful join could stall on unrelated data.
const providerSource = readFileSync('app/contexts/DataContext.js', 'utf8');
const joinSource = providerSource.slice(providerSource.indexOf('    const joinClass = async'), providerSource.indexOf('    const addClass_student = async'));
function joinHarness(reply, user = student) {
    const calls = [], invalidated = [], generation = { current: 1 };
    const join = vm.runInNewContext(joinSource + '\njoinClass;', {
        user, actorGeneration: generation,
        supabase: { rpc: async (...args) => { calls.push(args); return typeof reply === 'function' ? reply() : reply; } },
        cache: { current: { invalidate: tables => invalidated.push([...tables]) } },
        loadAll: () => { throw new Error('Joining must not wait for a full workspace reload.'); },
    });
    return { join, calls, invalidated, generation };
}
await test('Committed joins normalize native object, legacy string and single-row RPC responses without reloading the workspace', async () => {
    for (const row of [{ id: 'joined-class' }, { class_id: 'joined-class' }, [{ id: 'joined-class' }], 'joined-class']) {
        const h = joinHarness({ data: row, error: null });
        const result = await h.join(' abc123 ');
        assert.equal(result.success, true); assert.equal(result.classId, 'joined-class');
        assert.deepEqual(JSON.parse(JSON.stringify(h.calls)), [['join_class_by_code', { class_code: 'ABC123' }]]);
        assert.deepEqual(h.invalidated, [['classes', 'class_students', 'class_teachers', 'community_groups', 'community_group_members']]);
    }
});
await test('Malformed or failed native joins never produce a false destination or invalidate unrelated data', async () => {
    for (const data of [null, [], [{ id: 'a' }, { id: 'b' }], {}, { id: '../private' }]) {
        const h = joinHarness({ data, error: null });
        assert.equal((await h.join('ABC123')).success, false); assert.equal(h.invalidated.length, 0);
    }
    const h = joinHarness({ data: null, error: { message: 'Class code was not found.' } });
    assert.equal((await h.join('ABC123')).error, 'Class code was not found.'); assert.equal(h.invalidated.length, 0);
});
await test('A late join cannot invalidate or navigate using a different authenticated account', async () => {
    const pending = deferred(), h = joinHarness(() => pending.promise);
    const request = h.join('ABC123'); h.generation.current++;
    pending.resolve({ data: { id: 'private-former-class' }, error: null });
    assert.equal((await request).success, false); assert.equal(h.invalidated.length, 0);
    const guest = joinHarness({ data: { id: 'class' }, error: null }, null);
    assert.equal((await guest.join('ABC123')).success, false); assert.equal(guest.calls.length, 0);
});

console.log(`${passed} Classes workspace checks passed.`);

