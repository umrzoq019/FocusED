import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as boardTools from '../app/lib/lesson-board.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';

const { initialLessonBoard, lessonBoardScope, lessonTimer, timerMilliseconds, restoreLessonBoard, saveLessonBoard, eligibleLessonStudents, pickLessonStudent, LESSON_BOARD_MAX_AGE } = boardTools;
const at = 1_000_000, scope = lessonBoardScope('class-a', 'teacher-a');
const roster = [{ userId: 'a', name: 'Aisha' }, { userId: 'b', name: 'Bobur' }, { userId: 'c', name: 'Clara' }];

test('Focus timer uses an absolute deadline across delayed ticks, pause, resume and expiry', () => {
    let timer = lessonTimer(initialLessonBoard().timer, 'start', { now: at, minutes: 5 });
    assert.equal(timer.deadline, at + 300_000);
    assert.equal(timerMilliseconds(timer, at + 92_000), 208_000);
    timer = lessonTimer(timer, 'pause', { now: at + 92_000, minutes: 5 });
    assert.equal(timer.status, 'paused'); assert.equal(timerMilliseconds(timer, at + 10_000_000), 208_000);
    timer = lessonTimer(timer, 'start', { now: at + 400_000, minutes: 5 });
    assert.equal(timer.deadline, at + 608_000);
    assert.equal(lessonTimer(timer, 'start', { now: at + 500_000, minutes: 5 }).deadline, timer.deadline, 'double start never extends a running timer');
    timer = lessonTimer(timer, 'tick', { now: at + 700_000, minutes: 5 });
    assert.deepEqual(timer, { status: 'finished', remaining: 0, deadline: null });
    assert.deepEqual(lessonTimer(timer, 'reset', { minutes: 3 }), { status: 'ready', remaining: 180_000, deadline: null });
});

test('Refresh restores full teaching and the same running deadline, then expires elapsed timers', () => {
    const board = { ...initialLessonBoard(), goal: 'Explain rates of change.', task: '1. Estimate the slope.\n2. Explain its units.', success: 'Show working.', reflection: 'What did the gradient mean?' };
    board.timer = lessonTimer(board.timer, 'start', { now: at, minutes: 5 });
    const raw = saveLessonBoard(board, scope, at);
    const restored = restoreLessonBoard(raw, scope, at + 60_000);
    assert.equal(restored.task, board.task); assert.equal(restored.timer.deadline, at + 300_000);
    assert.equal(timerMilliseconds(restored.timer, at + 60_000), 240_000);
    assert.equal(restoreLessonBoard(raw, scope, at + 301_000).timer.status, 'finished');
});

test('Drafts are isolated by teacher and class, bounded, versioned and contain no roster or grades', () => {
    const board = { ...initialLessonBoard(), students: roster, picked: ['a'], grades: [10], token: 'not-saved' };
    const raw = saveLessonBoard(board, scope, at);
    assert.equal(restoreLessonBoard(raw, lessonBoardScope('class-b', 'teacher-a'), at), null);
    assert.equal(restoreLessonBoard(raw, lessonBoardScope('class-a', 'teacher-b'), at), null);
    assert.equal(restoreLessonBoard(raw, scope, at + LESSON_BOARD_MAX_AGE + 1), null);
    assert.equal(restoreLessonBoard(raw, scope, at - 61_000), null);
    for (const key of ['students', 'picked', 'grades', 'token', 'Aisha']) assert.equal(raw.includes(key), false);
    const wrongVersion = JSON.parse(raw); wrongVersion.version = 2;
    assert.equal(restoreLessonBoard(JSON.stringify(wrongVersion), scope, at), null);
    assert.equal(restoreLessonBoard('x'.repeat(20_001), scope, at), null);
    assert.equal(restoreLessonBoard('{broken', scope, at), null);
    assert.equal(restoreLessonBoard(raw, '', at), null);
});

test('Invalid saved text and timer values cannot rehydrate an unbounded or broken board', () => {
    for (const changes of [{ goal: 'x'.repeat(241) }, { task: null }, { minutes: 0 }, { minutes: 121 }, { timer: { status: 'running', remaining: 300_000, deadline: at + 300_001 } }, { timer: { status: 'paused', remaining: Infinity, deadline: null } }]) {
        assert.throws(() => saveLessonBoard({ ...initialLessonBoard(), ...changes }, scope, at));
    }
});

test('Student picker excludes absent and previously picked pupils without duplicate identities or phantom names', () => {
    const students = [...roster, { userId: 'a', name: 'Aisha duplicate' }, { userId: 'blank', name: ' ' }, { name: 'No identity' }];
    assert.deepEqual(eligibleLessonStudents(students, ['b'], ['a']).map(student => student.userId), ['c']);
    assert.equal(pickLessonStudent(students, [], [], () => 0).userId, 'a');
    assert.equal(pickLessonStudent(students, [], [], () => .99).userId, 'c');
    assert.equal(pickLessonStudent(students, [], [], () => 1).userId, 'c');
    assert.equal(pickLessonStudent(students, ['b'], ['a', 'c']), null);
    const picked = []; while (picked.length < 3) picked.push(pickLessonStudent(students, [], picked, () => .5).userId);
    assert.equal(new Set(picked).size, 3); assert.equal(pickLessonStudent(students, [], picked), null);
    assert.equal(pickLessonStudent(students, ['a', 'b', 'c'], []), null);
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const code = (await swc.transform(readFileSync('app/components/ClassroomLessonBoard.js', 'utf8'), { filename: 'app/components/ClassroomLessonBoard.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const nodes = tree => !tree || typeof tree !== 'object' ? [] : Array.isArray(tree) ? tree.flatMap(nodes) : [tree, ...nodes(tree.props?.children)];
const text = tree => tree == null || typeof tree === 'boolean' ? '' : Array.isArray(tree) ? tree.map(text).join(' ') : typeof tree === 'object' ? text(tree.props?.children) : String(tree);
const flush = async () => { for (let n = 0; n < 8; n++) await new Promise(done => setTimeout(done, 0)); };
const teacher = { id: 'teacher-a', role: 'teacher' }, classroom = { id: 'class-a', name: 'Rates of change', teacherId: teacher.id, students: roster };

function harness({ user = teacher, cls = classroom, storage = new Map(), storageBlocked = false, startTime = at } = {}) {
    let props = { user, classroom: cls, onAssessments: () => assessments++ }, cursor = 0, queued = false, disposed = false, output, now = startTime, assessments = 0;
    const hooks = [], effects = [], savedWrites = [], events = new Map(), intervals = new Map(); let intervalId = 0;
    const schedule = () => { if (!queued && !disposed) { queued = true; queueMicrotask(() => { queued = false; render(); }); } };
    const react = {
        useState(initial) { const index = cursor++; hooks[index] ??= { value: initial }; return [hooks[index].value, value => { hooks[index].value = typeof value === 'function' ? value(hooks[index].value) : value; schedule(); }]; },
        useRef(initial) { const index = cursor++; return hooks[index] ??= { current: initial }; },
        useEffect(action, dependencies) { const index = cursor++, previous = hooks[index]; if (!previous || dependencies.some((value, at) => value !== previous.dependencies[at])) { hooks[index] = { dependencies }; effects.push(() => { previous?.cleanup?.(); hooks[index].cleanup = action(); }); } },
    };
    const platform = { addEventListener: (name, fn) => events.set(name, fn), removeEventListener: (name, fn) => { if (events.get(name) === fn) events.delete(name); }, setInterval: fn => { const id = ++intervalId; intervals.set(id, fn); return id; }, clearInterval: id => intervals.delete(id) };
    const module = { exports: {} }, jsx = (type, props) => ({ type, props });
    vm.runInNewContext(code, { module, exports: module.exports, Date: { now: () => now }, localStorage: { getItem(key) { if (storageBlocked) throw Error('Blocked'); return storage.get(key) || null; }, setItem(key, value) { if (storageBlocked) throw Error('Blocked'); storage.set(key, value); savedWrites.push({ key, value }); } }, window: platform, document: { ...platform, fullscreenElement: null }, require(name) {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
        if (name.endsWith('classroom-controls.mjs')) return classroomControls;
        if (name.endsWith('lesson-board.mjs')) return { ...boardTools, pickLessonStudent: (students, excluded, picked) => pickLessonStudent(students, excluded, picked, () => 0) };
        if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_target, name) => name }) };
        return require(name);
    } });
    function render() { if (disposed) return; cursor = 0; output = module.exports.default(props); for (const effect of effects.splice(0)) effect(); }
    render();
    return {
        get output() { return output; }, get writes() { return savedWrites; }, get assessments() { return assessments; }, get time() { return now; }, storage,
        button(label) { const button = nodes(output).find(node => node.type === 'button' && text(node) === label); assert.ok(button, `Missing button: ${label}`); return button; },
        field(label) { const field = nodes(output).find(node => node.type === 'label' && text(node).startsWith(label)); return nodes(field).find(node => ['input', 'textarea'].includes(node.type)); },
        changeProps(changes) { props = { ...props, ...changes }; render(); },
        advance(time) { now += time; for (const fn of intervals.values()) fn(); },
        destroy() { disposed = true; hooks.forEach(hook => hook?.cleanup?.()); },
    };
}

test('Teacher board saves edits without roster data and routes explicitly to persisted class assessments', async () => {
    const h = harness(); try {
        await flush(); assert.match(text(h.output), /Student devices do not update automatically/);
        h.field('Learning goal').props.onChange({ target: { value: 'Explain a gradient.' } }); await flush();
        h.field('Current task').props.onChange({ target: { value: 'Calculate the slope and units.' } }); await flush();
        assert.match(text(h.output), /Explain a gradient/); assert.match(text(h.output), /Calculate the slope/);
        const saved = JSON.parse(h.writes.at(-1).value); assert.equal(saved.board.goal, 'Explain a gradient.'); assert.equal(saved.scope, scope); assert.equal(JSON.stringify(saved).includes('Aisha'), false);
        h.button('Open class assessments →').props.onClick(); assert.equal(h.assessments, 1);
    } finally { h.destroy(); }
});

test('The board hides immediately on membership loss and clears another teacher or classroom draft before rendering', async () => {
    const h = harness(); try {
        await flush(); h.field('Learning goal').props.onChange({ target: { value: 'Private lesson plan' } }); await flush();
        h.changeProps({ classroom: { ...classroom, id: 'class-b' } }); assert.equal(text(h.output).includes('Private lesson plan'), false); await flush();
        h.changeProps({ user: { id: 'b', role: 'student' } }); assert.equal(h.output, null); await flush(); assert.equal(h.output, null);
        h.changeProps({ user: { id: 'other', role: 'teacher' } }); await flush(); assert.equal(h.output, null);
    } finally { h.destroy(); }
});

test('Timer controls preserve elapsed time, require reset confirmation and recover after refresh', async () => {
    const h = harness(); let next; try {
        await flush(); h.button('Start timer').props.onClick(); await flush();
        h.advance(75_000); await flush(); assert.match(text(h.output), /03:45/);
        h.button('Reset timer').props.onClick(); await flush(); assert.match(text(h.output), /Reset the timer to\s+5\s+minutes/);
        h.button('Keep timer').props.onClick(); await flush(); assert.match(text(h.output), /03:45/);
        h.button('Pause timer').props.onClick(); await flush(); h.advance(30_000); await flush(); assert.match(text(h.output), /03:45/);
        h.button('Resume timer').props.onClick(); await flush();
        next = harness({ storage: h.storage, startTime: h.time }); await flush();
        assert.match(text(next.output), /Time to focus/); next.advance(400_000); await flush(); assert.match(text(next.output), /Time is up/); assert.match(text(next.output), /00:00/);
    } finally { h.destroy(); next?.destroy(); }
});

test('Roster picker does not repeat a pupil and local-storage failure leaves the tool usable', async () => {
    const h = harness({ storageBlocked: true }); try {
        await flush(); assert.match(text(h.output), /Browser storage is unavailable/);
        for (const name of ['Aisha', 'Bobur', 'Clara']) { h.button('Pick a student').props.onClick(); await flush(); const chosen = nodes(h.output).find(node => node.props?.['aria-live'] === 'polite'); assert.equal(text(chosen), name); }
        assert.equal(h.button('Pick a student').props.disabled, true);
        h.button('Start a new round').props.onClick(); await flush(); assert.equal(h.button('Pick a student').props.disabled, false);
        h.button('Start timer').props.onClick(); await flush(); assert.match(text(h.output), /Time to focus/);
        h.button('Present board').props.onClick(); await flush(); assert.equal(nodes(h.output).some(node => node.type === 'form'), false); assert.ok(h.button('Exit presentation'));
    } finally { h.destroy(); }
});
