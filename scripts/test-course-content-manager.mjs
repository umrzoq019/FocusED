import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { CMS, canManage } from '../app/admin/model.mjs';
import * as management from '../app/lib/course-content-management.mjs';
import { PREP_EXAM_TYPES } from '../app/lib/prep-navigation.mjs';

const admin = { id: 'admin', role: 'admin', adminPermissions: null };
const course = { id: 'course-one', title: 'Local mathematics', code: 'LOCAL-MATH', description: 'Complete course', metadata: { preserve: true } };
const catalog = { courses: [course, { id: 'course-two' }], courseSubtopics: [{ id: 'topic-one', courseId: course.id, title: 'Algebra' }, { id: 'topic-two', courseId: 'course-two' }], prepSubjects: [{ id: 'subject-one', examType: 'SAT', name: 'Local mathematics' }, { id: 'subject-two', examType: 'SAT', name: 'Local mathematics' }], coursePrepSubjects: [{ courseId: course.id, subjectId: 'subject-one' }], prepUnits: [{ id: 'unit-one', subjectId: 'subject-one', name: 'Algebra' }, { id: 'unit-two', subjectId: 'subject-two', name: 'Algebra' }] };
const options = (table, defaults, overrides = {}) => ({ actor: admin, courseId: course.id, table, draft: management.courseContentDraft(table, {}, defaults), collections: catalog, ...overrides });

// Execute the actual provider actions rather than duplicating the insert/update
// implementation. The authenticated database transport is the only substitute.
function nativeActions(actor = admin) {
    const source = readFileSync('app/contexts/DataContext.js', 'utf8');
    const start = source.indexOf('    const adminUpdate = async');
    const end = source.indexOf('    // ─── EXAMS', start);
    assert.ok(start > 0 && end > start);
    const writes = []; let refreshes = 0, failure = null;
    const supabase = { from(table) {
        const request = { table, filters: [] };
        const query = { insert(payload) { request.operation = 'insert'; request.payload = payload; return this; }, update(payload) { request.operation = 'update'; request.payload = payload; return this; }, delete() { request.operation = 'delete'; return this; }, eq(key, value) { request.filters.push([key, value]); return this; }, select() { return this; }, then(resolve, reject) { writes.push(request); return Promise.resolve({ data: request.operation === 'insert' ? request.payload : [{ id: request.filters[0]?.[1], ...request.payload }], error: failure }).then(resolve, reject); } };
        return query;
    } };
    const context = { user: actor, supabase, crypto: { randomUUID: () => 'new-topic-uuid' }, uid: prefix => `${prefix}-new`, generateCode: () => 'GENERATED', checked: async query => { const result = await query; if (result.error) throw new Error(result.error.message); return result.data; }, loadAll: async () => { refreshes++; } };
    const actions = vm.runInNewContext(`(() => { ${source.slice(start, end)}; return { adminCreate, adminUpdate }; })()`, context);
    return { ...actions, writes, get refreshes() { return refreshes; }, fail(message) { failure = message ? { message } : null; } };
}

test('Course form saves native content and parent IDs through the existing authenticated CMS actions', async () => {
    const actions = nativeActions();
    const saved = await management.saveCourseContent(options('course_lectures', { subtopic_id: 'topic-one', title: 'Linear equations', content: '# Complete notes\n\nKeep every paragraph.', video_url: '', ord: 2 }), actions);
    assert.equal(saved.id, 'new-topic-uuid');
    assert.deepEqual(JSON.parse(JSON.stringify(actions.writes[0])), { table: 'course_lectures', operation: 'insert', filters: [], payload: [{ id: 'new-topic-uuid', subtopic_id: 'topic-one', title: 'Linear equations', video_url: '', content: '# Complete notes\n\nKeep every paragraph.', ord: 2 }] });
    assert.equal(actions.refreshes, 1);
    const draft = management.courseContentDraft('courses', course); draft.name = 'Updated mathematics';
    await management.saveCourseContent(options('courses', {}, { row: course, draft }), actions);
    assert.deepEqual(JSON.parse(JSON.stringify(actions.writes[1].payload.metadata)), { preserve: true });
    assert.equal(actions.writes[1].payload.code, 'LOCAL-MATH');
    assert.deepEqual(JSON.parse(JSON.stringify(actions.writes[1].filters)), [['id', course.id]]);
    assert.equal(actions.refreshes, 2);
});

test('Practice question edits and leaf deletion use the chosen linked unit and native row ID', async () => {
    const actions = nativeActions(), row = { id: 'question-one', unit_id: 'unit-one', question: 'Find x.', answer: '2' };
    const draft = management.courseContentDraft('prep_questions', row); draft.answer = 'x = 2; subtract 3 first.';
    await management.saveCourseContent(options('prep_questions', {}, { row, draft }), actions);
    assert.equal(actions.writes[0].payload.unit_id, 'unit-one');
    assert.equal(actions.writes[0].payload.answer, draft.answer);
    await management.saveCourseContent(options('prep_questions', {}, { row, remove: true }), actions);
    assert.equal(actions.writes[1].operation, 'delete');
    assert.deepEqual(JSON.parse(JSON.stringify(actions.writes[1].filters)), [['id', row.id]]);
});

test('Nonadministrators and restricted administrators cannot write to the wrong content area', async () => {
    for (const actor of [null, { role: 'student', adminPermissions: null }, { role: 'teacher' }, { role: 'admin', adminPermissions: { can_manage_content: true } }, { role: 'admin', adminPermissions: { can_manage_courses: true } }]) {
        const actions = nativeActions(actor);
        await assert.rejects(management.saveCourseContent(options('prep_questions', { unit_id: 'unit-one', question: 'Q', answer: 'A' }, { actor }), actions), /administrator account/);
        assert.equal(actions.writes.length, 0);
    }
    const prepAdmin = { role: 'admin', adminPermissions: { can_manage_prep: true } };
    assert.equal(management.validateCourseContent(options('prep_questions', { unit_id: 'unit-one', question: 'Q', answer: 'A' }, { actor: prepAdmin })).unit_id, 'unit-one');
    assert.throws(() => management.validateCourseContent(options('course_subtopics', { course_id: course.id, title: 'Topic', ord: 1 }, { actor: prepAdmin })), /administrator account/);
    await assert.rejects(nativeActions({ role: 'student' }).adminCreate('prep_questions', {}), /Administrator access/);
});

test('Relationships use exact IDs, reject cross-course edits and do not infer connections from names', () => {
    assert.deepEqual(management.courseContentSubjects(course.id, catalog.prepSubjects, catalog.coursePrepSubjects).map(row => row.id), ['subject-one']);
    assert.equal(management.courseContentSubjects('unlinked', catalog.prepSubjects, []).length, 0);
    assert.throws(() => management.validateCourseContent(options('course_lectures', { subtopic_id: 'topic-two', title: 'Wrong course', content: 'text', ord: 0 })), /subtopic in this course/);
    assert.throws(() => management.validateCourseContent(options('prep_questions', { unit_id: 'unit-two', question: 'Q', answer: 'A' })), /practice unit connected/);
    const row = { id: 'question', unit_id: 'unit-two' };
    assert.throws(() => management.validateCourseContent(options('prep_questions', {}, { row, remove: true })), /practice unit connected/);
    assert.throws(() => management.validateCourseContent(options('course_subtopics', {}, { row: catalog.courseSubtopics[0], remove: true })), /lesson, material or question/);
    assert.equal(new URL(management.courseSubjectHref(catalog.prepSubjects[0]), 'https://example.com').searchParams.get('subject'), 'subject-one');
});

test('Validation rejects empty content, invalid order, unsafe video links and unsupported preparation types before writing', async () => {
    const actions = nativeActions();
    for (const input of [options('prep_questions', { unit_id: 'unit-one', question: 'Q', answer: ' ' }), options('prep_materials', { unit_id: 'unit-one', title: 'Material', type: 'Text', url: '' }), options('course_lectures', { subtopic_id: 'topic-one', title: 'Lesson', ord: -1 }), options('course_lectures', { subtopic_id: 'topic-one', title: 'Lesson', ord: 0, video_url: 'javascript:alert(1)' }), options('prep_subjects', { exam_type: 'Other', name: 'Unsupported' })]) await assert.rejects(management.saveCourseContent(input, actions));
    assert.equal(actions.writes.length, 0);
});

test('Scoped material/question reads page all rows within only the selected unit and surface database failures', async () => {
    const calls = [];
    const client = { from(table) { const call = { table, filters: [] }; calls.push(call); return { select() { return this; }, eq(...args) { call.filters.push(args); return this; }, order() { return this; }, range(start, end) { call.range = [start, end]; return this; }, abortSignal() { return this; }, then(resolve) { return Promise.resolve({ data: call.range[0] === 0 ? Array.from({ length: 500 }, (_, id) => ({ id })) : [{ id: 500 }], error: null }).then(resolve); } }; } };
    const rows = await management.readCourseContentRows(client, 'prep_questions', 'unit_id', 'unit-one');
    assert.equal(rows.length, 501);
    assert.deepEqual(calls.map(row => row.filters), [[['unit_id', 'unit-one']], [['unit_id', 'unit-one']]]);
    assert.deepEqual(calls[1].range, [500, 999]);
    await assert.rejects(management.readCourseContentRows(client, 'courses', 'unit_id', 'unit-one'), /valid practice unit/);
    const failing = { from() { return { select() { return this; }, eq() { return this; }, order() { return this; }, range() { return Promise.resolve({ error: { message: 'Permission denied' } }); } }; } };
    await assert.rejects(management.readCourseContentRows(failing, 'prep_materials', 'unit_id', 'unit-one'), /Permission denied/);
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compiled = await swc.transform(readFileSync('app/components/CourseContentManager.js', 'utf8') + '\nexport { ContentForm, ManagerWorkspace };', { filename: 'CourseContentManager.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
const nodes = node => Array.isArray(node) ? node.flatMap(nodes) : node && typeof node === 'object' ? [node, ...nodes(node.props?.children)] : [];
const text = node => Array.isArray(node) ? node.map(text).join(' ') : node && typeof node === 'object' ? text(node.props?.children) : node == null ? '' : String(node);
function formHarness(table, defaults, actions, row) {
    const hooks = []; let cursor = 0, tree, busy = false; const saved = [];
    const react = { useState(initial) { const i = cursor++; hooks[i] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[i].value, next => { hooks[i].value = typeof next === 'function' ? next(hooks[i].value) : next; }]; }, useEffect() {}, useRef(initial) { return { current: initial }; } };
    const module = { exports: {} }, runtime = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
    vm.runInNewContext(compiled.code, { module, exports: module.exports, console, require: name => name === 'react' ? react : name === 'react/jsx-runtime' ? runtime : name === 'next/link' ? { __esModule: true, default: 'link' } : name.endsWith('/model.mjs') ? { CMS, canManage } : name.endsWith('/course-content-management.mjs') ? management : name.endsWith('/prep-navigation.mjs') ? { PREP_EXAM_TYPES } : name.endsWith('/AuthContext') ? { useAuth: () => ({ user: admin }) } : name.endsWith('/DataContext') ? { useData: () => ({ ...catalog, ...actions }) } : name.endsWith('/api-client') ? {} : name.endsWith('/supabase') ? {} : name.endsWith('.module.css') ? { __esModule: true, default: {} } : (() => { throw Error(name); })() });
    const render = () => { cursor = 0; tree = module.exports.ContentForm({ editor: { table, defaults, row }, actor: admin, course, data: { ...catalog, ...actions }, onSaved: result => saved.push(result), onCancel() {}, busy, setBusy: value => { busy = value; }, live: () => true }); };
    render();
    return { get tree() { return tree; }, saved, change(key, value) { nodes(tree).find(node => node.props?.id === `course-edit-${key}`).props.onChange({ target: { value } }); render(); }, value(key) { return nodes(tree).find(node => node.props?.id === `course-edit-${key}`).props.value; }, async submit() { await tree.props.onSubmit({ preventDefault() {} }); render(); } };
}

test('The real course form retains the complete question draft after a failed native save and retries it unchanged', async () => {
    const actions = nativeActions(); actions.fail('Database connection interrupted');
    const form = formHarness('prep_questions', { unit_id: 'unit-one' }, actions);
    const question = 'Long question\n\n' + 'Keep every paragraph. '.repeat(100);
    form.change('question', question); form.change('answer', 'Detailed marking guidance.');
    await form.submit();
    assert.ok(text(form.tree).includes('Database connection interrupted'));
    assert.equal(form.value('question'), question); assert.equal(form.saved.length, 0);
    actions.fail(null); await form.submit();
    assert.equal(form.saved.length, 1); assert.equal(actions.writes[1].payload[0].question, question.trim());
    assert.equal(actions.writes[1].payload[0].unit_id, 'unit-one'); assert.equal(actions.refreshes, 1);
});

test('The real lesson form preserves loaded text, video and order while editing its title', async () => {
    const actions = nativeActions(), row = { id: 'lesson-one', subtopic_id: 'topic-one', title: 'Old title', content: '# Full text\n\nDo not drop this body.', video_url: 'https://example.com/video', ord: 5 };
    const form = formHarness('course_lectures', {}, actions, row);
    form.change('title', 'New lesson title'); await form.submit();
    assert.equal(actions.writes[0].payload.content, row.content);
    assert.equal(actions.writes[0].payload.video_url, row.video_url);
    assert.equal(actions.writes[0].payload.ord, 5);
    assert.equal(actions.writes[0].payload.subtopic_id, 'topic-one');
});
