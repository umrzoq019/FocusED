import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as controls from '../app/lib/classroom-controls.mjs';

const { classroomControlInput, classroomMemberRole, canManageClassroom } = controls;
const owner = { id: 'owner', role: 'teacher' }, learner = { id: 'learner', role: 'student' };
const classroom = { id: 'class-fixture', teacherId: owner.id, teacherName: 'Owner Teacher', name: 'Fixture classroom', subject: 'Mathematics', code: 'ABC123', teachers: [{ userId: 'colleague', name: 'Classroom Teacher' }], students: [{ userId: learner.id, name: 'Enrolled Learner' }] };

test('Classroom roles never grant permissions in another classroom or change a global account role', () => {
    assert.equal(classroomMemberRole(classroom, owner), 'owner');
    assert.equal(classroomMemberRole(classroom, learner), 'student');
    assert.equal(classroomMemberRole(classroom, { id: 'colleague', role: 'student' }), 'teacher');
    assert.equal(canManageClassroom({ ...classroom, teachers: [] }, { id: 'colleague', role: 'teacher' }), false);
    assert.equal(canManageClassroom(classroom, { id: 'colleague', role: 'student', disabledAt: '2026-10-16' }), false);
    assert.equal(canManageClassroom(classroom, { id: 'other-admin', role: 'admin', adminPermissions: {} }), false);
    assert.equal(canManageClassroom(classroom, { id: 'other-admin', role: 'admin', adminPermissions: { can_manage_classes: true } }), true);
});

test('Member requests require exact usernames and classroom roles, ignoring injected profile and global role changes', () => {
    assert.deepEqual(classroomControlInput({ classId: classroom.id, action: 'add_member', username: ' @student_name ', role: 'teacher', auth_user_id: 'forged', admin_permissions: null }), { classId: classroom.id, action: 'add_member', details: { username: 'student_name', role: 'teacher' } });
    for (const username of ['', 'aa', '%', 'a%b', 'a*b', 'a b', 'test@example.com', 'x'.repeat(21)]) assert.throws(() => classroomControlInput({ classId: classroom.id, action: 'add_member', username, role: 'student' }));
    assert.throws(() => classroomControlInput({ classId: classroom.id, action: 'add_member', username: 'learner', role: 'admin' }));
});

test('Deletion requires the explicit destructive confirmation; renames reject empty and oversized fields', () => {
    assert.throws(() => classroomControlInput({ classId: classroom.id, action: 'delete' }));
    assert.throws(() => classroomControlInput({ classId: classroom.id, action: 'delete', confirmation: 'delete' }));
    assert.deepEqual(classroomControlInput({ classId: classroom.id, action: 'delete', confirmation: 'DELETE' }).details, { confirmation: 'DELETE' });
    assert.deepEqual(classroomControlInput({ classId: classroom.id, action: 'rename', name: '  Saturday class ', subject: ' SAT ' }).details, { name: 'Saturday class', subject: 'SAT' });
    for (const name of ['', 'x'.repeat(101), 'bad\nname']) assert.throws(() => classroomControlInput({ classId: classroom.id, action: 'rename', name, subject: 'SAT' }));
    assert.throws(() => classroomControlInput({ classId: '../private', action: 'leave' }));
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const componentCode = await compile('app/components/ClassroomSettings.js');
const routeCode = await compile('app/api/classroom-controls/route.js');
const flush = async () => { for (let attempt = 0; attempt < 7; attempt++) await new Promise(done => setTimeout(done, 0)); };
const nodes = tree => !tree || typeof tree !== 'object' ? [] : Array.isArray(tree) ? tree.flatMap(nodes) : [tree, ...nodes(tree.props?.children)];
const text = tree => tree == null || typeof tree === 'boolean' ? '' : Array.isArray(tree) ? tree.map(text).join(' ') : typeof tree === 'object' ? text(tree.props?.children) : String(tree);
const deferred = () => { let resolve; const promise = new Promise(done => { resolve = done; }); return { promise, resolve }; };

function harness(initialUser = owner) {
    let user = initialUser, cursor = 0, queued = false, disposed = false, output;
    const hooks = [], effects = [], calls = [], navigation = [];
    let mutate = async (...args) => { calls.push(args); return { success: true, member: { name: 'Matched Account', role: args[2]?.role } }; };
    const schedule = () => { if (!queued && !disposed) { queued = true; queueMicrotask(() => { queued = false; render(); }); } };
    const react = {
        useState(initial) { const index = cursor++; hooks[index] ??= { value: initial }; return [hooks[index].value, value => { hooks[index].value = typeof value === 'function' ? value(hooks[index].value) : value; schedule(); }]; },
        useRef(initial) { const index = cursor++; return hooks[index] ??= { current: initial }; },
        useEffect(action, dependencies) { const index = cursor++, old = hooks[index]; if (!old || dependencies.some((value, item) => value !== old.dependencies[item])) { hooks[index] = { dependencies }; effects.push(() => { old?.cleanup?.(); hooks[index].cleanup = action(); }); } },
    };
    const module = { exports: {} };
    const jsx = (type, props) => ({ type, props });
    vm.runInNewContext(componentCode, { module, exports: module.exports, require(name) {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
        if (name === 'next/navigation') return { useRouter: () => ({ replace: value => navigation.push(value) }) };
        if (name.endsWith('/DataContext')) return { useData: () => ({ updateClassroom: (...args) => mutate(...args) }) };
        if (name.endsWith('/classroom-controls.mjs')) return controls;
        if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_target, key) => key }) };
        throw new Error(name);
    } });
    function render() { if (disposed) return; cursor = 0; output = module.exports.default({ classroom, user }); effects.splice(0).forEach(effect => effect()); }
    render();
    return { calls, navigation, get output() { return output; }, get text() { return text(output); }, button(label) { return nodes(output).find(node => node.type === 'button' && text(node).trim() === label); }, input(id) { return nodes(output).find(node => node.props?.id === id); }, setMutation(value) { mutate = value; }, switchUser(value) { user = value; render(); }, destroy() { disposed = true; hooks.forEach(hook => hook?.cleanup?.()); } };
}

test('Settings display only the class roster and an exact username field, with role selection for the owner', async () => {
    const screen = harness();
    try {
        await flush();
        assert.ok(screen.input('classroom-member-username'));
        assert.match(screen.text, /Owner Teacher|Enrolled Learner|Classroom Teacher/);
        assert.deepEqual(nodes(screen.output).filter(node => node.type === 'option').map(text), ['Student', 'Teacher']);
        assert.ok(screen.button('Delete classroom'));
        assert.equal(screen.button('Leave classroom'), undefined);
        assert.equal(nodes(screen.output).some(node => node.type === 'option' && /Enrolled Learner/.test(text(node))), false);
    } finally { screen.destroy(); }
});

test('A co-teacher can add students but cannot appoint teachers or delete another owner’s classroom', async () => {
    const screen = harness({ id: 'colleague', role: 'student' });
    try { await flush(); assert.ok(screen.button('Save classroom details')); assert.equal(screen.button('Delete classroom'), undefined); assert.ok(screen.button('Leave classroom')); assert.deepEqual(nodes(screen.output).filter(node => node.type === 'option').map(text), ['Student']); } finally { screen.destroy(); }
});

test('Learners see leave controls without class settings, private roster or deletion controls', async () => {
    const screen = harness(learner);
    try { await flush(); assert.ok(screen.button('Leave classroom')); assert.equal(screen.button('Delete classroom'), undefined); assert.equal(screen.input('classroom-member-username'), undefined); assert.doesNotMatch(screen.text, /Owner Teacher|Classroom Teacher/); screen.button('Leave classroom').props.onClick(); await flush(); await screen.button('Confirm leave').props.onClick(); await flush(); assert.deepEqual(JSON.parse(JSON.stringify(screen.calls)), [[classroom.id, 'leave', {}]]); assert.deepEqual(screen.navigation, ['/classes?notice=classroom-left']); } finally { screen.destroy(); }
});

test('Owner deletion warns about everyone, requires DELETE and blocks duplicate mutation while pending', async () => {
    const screen = harness(), request = deferred();
    try {
        await flush(); screen.button('Delete classroom').props.onClick(); await flush();
        assert.match(screen.text, /every teacher and student|Every member loses access/);
        assert.equal(screen.button('Delete for everyone').props.disabled, true);
        screen.input('classroom-delete-confirmation').props.onChange({ target: { value: 'DELETE' } }); await flush();
        screen.setMutation(async (...args) => { screen.calls.push(args); return request.promise; });
        const submit = screen.button('Delete for everyone').props.onClick, pending = submit(); await submit(); await flush();
        assert.equal(screen.calls.length, 1); assert.equal(screen.input('classroom-delete-confirmation').props.disabled, true); assert.equal(screen.button('Working…').props.disabled, true);
        request.resolve({ success: true }); await pending; await flush();
        assert.deepEqual(screen.navigation, ['/classes?notice=classroom-deleted']);
    } finally { screen.destroy(); }
});

test('Old-account settings responses cannot navigate or expose private success text in the next account', async () => {
    const screen = harness(), request = deferred();
    try {
        await flush(); screen.button('Delete classroom').props.onClick(); await flush(); screen.input('classroom-delete-confirmation').props.onChange({ target: { value: 'DELETE' } }); await flush();
        screen.setMutation(() => request.promise); const pending = screen.button('Delete for everyone').props.onClick();
        screen.switchUser(learner); await flush(); request.resolve({ success: true }); await pending; await flush();
        assert.equal(screen.navigation.length, 0); assert.equal(screen.button('Delete classroom'), undefined);
    } finally { screen.destroy(); }
});

test('The settings API delegates to the caller’s RLS-bound RPC and never uses the admin client', async () => {
    const calls = [], module = { exports: {} };
    class AuthError extends Error {}
    vm.runInNewContext(routeCode, { module, exports: module.exports, require(name) {
        if (name === 'next/server') return { NextResponse: { json: (body, options = {}) => ({ body, status: options.status || 200, headers: options.headers }) } };
        if (name.endsWith('/serverAuth')) return { AuthError, authErrorResponse: error => ({ status: 401, body: { error: error.message } }), requireFeature: async () => {}, requireAuth: async () => ({ profile: owner, admin: new Proxy({}, { get() { throw new Error('Privileged admin client must not be used'); } }), supabase: { rpc: async (...args) => { calls.push(args); return { data: { classId: classroom.id, left: true }, error: null }; } } }) };
        if (name.endsWith('/classroom-controls.mjs')) return controls;
        if (name.endsWith('/rate-limit')) return { createLimiter: () => () => ({ ok: true }) };
        throw new Error(name);
    } });
    const reply = await module.exports.POST({ json: async () => ({ classId: classroom.id, action: 'leave', userId: 'victim', role: 'admin' }) });
    assert.equal(reply.status, 200); assert.deepEqual(JSON.parse(JSON.stringify(calls)), [['manage_classroom', { target_class: classroom.id, requested_action: 'leave', details: {} }]]);
    const invalid = await module.exports.POST({ json: async () => ({ classId: classroom.id, action: 'delete' }) });
    assert.equal(invalid.status, 400); assert.equal(calls.length, 1);
});
