import { buildCourseContinuationTables } from './lib/course-continuation-import.mjs';
import { buildNationalFoundationTables } from './lib/national-course-import.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { flashcardDecks, availableFlashcards, filterFlashcards } from '../app/lib/flashcard-decks.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';
import { exactMessageUsername, visibleConversations, messageAttachmentName } from '../app/lib/message-conversations.mjs';
import { loginIdentifier } from '../app/lib/login-identifier.mjs';
import { furtherMathMapping, furtherMathMappingSql, planFurtherMathMapping } from './release-further-math-flashcard-mapping.mjs';
import { buildSeededAlevelCoursePrepRows } from './lib/seeded-alevel-prep-links.mjs';

test('A student without enrollment sees only personal cards; course and topic filters keep unrelated decks out', () => {
    const [courseA, courseB] = Object.entries(COURSE_PREP_LINKS).slice(0, 2);
    const courses = [{ id: courseA[0], title: 'Math' }, { id: courseB[0], title: 'Reading' }];
    const units = [{ id: 'math-unit', subjectId: courseA[1].subjectId }, { id: 'reading-unit', subjectId: courseB[1].subjectId }];
    const cards = [{ id: 'math', unitId: 'math-unit', subjectId: courseA[1].subjectId }, { id: 'reading', unitId: 'reading-unit' }, { id: 'own', userId: 'student' }, { id: 'other', userId: 'other' }, { id: 'orphan' }, { id: 'conflicting', unitId: 'reading-unit', subjectId: courseA[1].subjectId }];
    const noEnrollment = flashcardDecks(courses, [], units);
    assert.deepEqual(availableFlashcards(cards, { id: 'student', role: 'student' }, noEnrollment).map(card => card.id), ['own']);
    const decks = flashcardDecks(courses, [{ courseId: courseA[0] }], units, [{ courseId: courseA[0], subjectId: courseA[1].subjectId }, { courseId: courseB[0], subjectId: courseB[1].subjectId }]);
    const available = availableFlashcards(cards, { id: 'student', role: 'student' }, decks);
    assert.deepEqual(available.map(card => card.id), ['math', 'own']);
    assert.deepEqual(filterFlashcards(available, decks, courseA[0], 'math-unit').map(card => card.id), ['math']);
    assert.deepEqual(filterFlashcards(available, decks, 'personal', '').map(card => card.id), ['own']);
    assert.deepEqual(filterFlashcards(available, decks, courseB[0], '').map(card => card.id), []);
});

test('Explicit administrator course-to-subject links work without guessed names', () => {
    const decks = flashcardDecks([{ id: 'custom-course' }], [{ courseId: 'custom-course' }], [{ id: 'custom-unit', subjectId: 'custom-subject' }], [{ courseId: 'custom-course', subjectId: 'custom-subject' }]);
    assert.equal(availableFlashcards([{ id: 'custom', unitId: 'custom-unit' }], { id: 'student', role: 'student' }, decks).length, 1);
    assert.equal(availableFlashcards([{ id: 'secret', userId: 'other' }], { id: 'admin', role: 'admin' }, decks).length, 0);
    const removed = flashcardDecks([{ id: 'custom-course' }], [{ courseId: 'custom-course' }], [{ id: 'custom-unit', subjectId: 'custom-subject' }], []);
    assert.equal(availableFlashcards([{ id: 'custom', unitId: 'custom-unit' }], { id: 'student', role: 'student' }, removed).length, 0);
    const shared = flashcardDecks([{ id: 'one' }, { id: 'two' }], [{ courseId: 'one' }, { courseId: 'two' }], [], [{ courseId: 'one', subjectId: 'shared-subject' }, { courseId: 'two', subjectId: 'shared-subject' }]);
    for (const courseId of ['one', 'two']) assert.equal(filterFlashcards([{ id: 'shared', subjectId: 'shared-subject' }], shared, courseId, '').length, 1);
});

test('The historical enrollment SQL plus guarded Further Mathematics and continuation releases cover the current course mappings', () => {
    const sql = readFileSync('supabase/enrolled_flashcards_and_conversations.sql', 'utf8');
    const mappings = [...sql.matchAll(/\('([a-f0-9-]{36})','(focused-international-v1-subject-[^']+)'\)/g)].map(match => [match[1], match[2]]);
    const further = furtherMathMapping();
    assert.ok(mappings.every(([id, subjectId]) => COURSE_PREP_LINKS[id]?.subjectId === subjectId));
    assert.equal(new Set(mappings.map(([id]) => id)).size, mappings.length);
    assert.equal(mappings.some(([id]) => id === further.courseId), false);
    assert.deepEqual([...mappings, [further.courseId, further.subjectId], ...buildSeededAlevelCoursePrepRows().map(row=>[row.course_id,row.subject_id]), ...buildCourseContinuationTables().course_prep_subjects.map(row=>[row.course_id,row.subject_id]), ...buildNationalFoundationTables().course_prep_subjects.map(row=>[row.course_id,row.subject_id])].sort(), Object.entries(COURSE_PREP_LINKS).map(([id, link]) => [id, link.subjectId]).sort());
    assert.match(sql, /enrollment\.user_id=\(select private\.current_user_id\(\)\)/);
    assert.match(sql, /link\.course_id=enrollment\.course_id/);
    assert.match(sql, /split_part\(coalesce\(item->>'path',''\),'\/',1\) is distinct from owner_profile/);
});

test('The Further Mathematics mapping release refuses altered parents or competing administrator links', () => {
    const map = furtherMathMapping(), course = { id: map.courseId, code: map.courseCode }, subject = { id: map.subjectId, exam_type: map.examType };
    assert.equal(planFurtherMathMapping(map, course, subject, []), 'missing');
    assert.equal(planFurtherMathMapping(map, course, subject, [{ course_id: map.courseId, subject_id: map.subjectId }]), 'already-present');
    assert.throws(() => planFurtherMathMapping(map, course, subject, [{ course_id: map.courseId, subject_id: 'administrator-subject' }]), /administrator/);
    assert.throws(() => planFurtherMathMapping(map, null, subject, []), /missing or has changed/);
    assert.throws(() => planFurtherMathMapping(map, course, { ...subject, exam_type: 'other' }, []), /missing or has changed/);
    const release = furtherMathMappingSql(map);
    assert.match(release, /lock table public\.course_prep_subjects in share row exclusive mode/i);
    assert.match(release, /subject_id <>/);
    assert.match(release, /on conflict do nothing/i);
    assert.doesNotMatch(release, /\b(delete|update|truncate)\b/i);
});

test('Removing a conversation affects its private list and a newer incoming message makes it visible', () => {
    const conversations = [{ userId: 'old', lastMessage: { timestamp: '2026-10-16T01:00:00Z' } }, { userId: 'new', lastMessage: { timestamp: '2026-10-16T03:00:00Z' } }];
    const hidden = conversations.map(conversation => ({ conversation_id: conversation.userId, hidden_through: '2026-10-16T02:00:00Z' }));
    assert.deepEqual(visibleConversations(conversations, hidden).map(row => row.userId), ['new']);
    assert.deepEqual(visibleConversations(conversations, hidden, 'old').map(row => row.userId), ['old', 'new']);
    assert.equal(exactMessageUsername(' @student_name '), 'student_name');
    for (const value of ['', 'st', 'student%', 'a,b', 'student.name']) assert.throws(() => exactMessageUsername(value));
    assert.equal(messageAttachmentName({ name: 'Working.pdf', size: 10 }), 'Working.pdf');
    for (const file of [{ name: 'virus.exe', size: 10 }, { name: 'large.pdf', size: 10 * 1024 * 1024 + 1 }, { name: 'empty.txt', size: 0 }]) assert.throws(() => messageAttachmentName(file));
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { NextResponse } = require('next/server');
class AuthError extends Error { constructor(message, status = 401) { super(message); this.status = status; } }
async function route(file, auth) {
    const compiled = await swc.transform(readFileSync(file, 'utf8'), { filename: file, jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } });
    const module = { exports: {} };
    vm.runInNewContext(compiled.code, { exports: module.exports, module, URL, Date, Promise, require: name => name === 'next/server' ? { NextResponse } : name.endsWith('/serverAuth') ? { requireAuth: async () => { if (!auth) throw new AuthError('Sign in.'); return auth; }, hasAdminPermission: (profile, permission) => profile?.role === 'admin' && (profile.admin_permissions == null || profile.admin_permissions[permission] === true), AuthError, authErrorResponse: error => NextResponse.json({ error: error.message }, { status: error.status || 500 }) } : name.endsWith('/login-identifier.mjs') ? { loginIdentifier } : name.endsWith('/message-conversations.mjs') ? { exactMessageUsername } : (() => { throw new Error(name); })() });
    return module.exports;
}

function database() {
    const calls = [];
    const users = [{ id: 'actor', first_name: 'Self', username: 'self', role: 'student', disabled_at: null }, { id: 'student', first_name: 'Student', surname: 'One', username: 'student_name', role: 'student', disabled_at: null, email: 'private@example.com' }, { id: 'admin', first_name: 'Support', username: 'support_admin', role: 'admin', disabled_at: null }, { id: 'disabled', username: 'disabled', role: 'student', disabled_at: '2026-10-16' }];
    const db = { from(table) {
        const call = { table, filters: [], operation: 'read' }; calls.push(call);
        const conditions = [];
        return {
            select(columns) { call.columns = columns; return this; },
            eq(column, value) { call.filters.push([column, value]); conditions.push(row => row[column] === value); return this; },
            neq(column, value) { conditions.push(row => row[column] !== value); return this; },
            in(column, values) { conditions.push(row => values.includes(row[column])); return this; },
            is(column, value) { conditions.push(row => row[column] === value); return this; },
            ilike(column, pattern) { call.pattern = pattern; const literal = pattern.replace(/\\([\\%_])/g, '$1').toLowerCase(); conditions.push(row => String(row[column]).toLowerCase() === literal); return this; },
            limit(value) { call.limit = value; return this; }, order() { return this; }, or(value) { call.selector = value; return this; },
            upsert(value) { call.operation = 'upsert'; call.value = value; return this; }, delete() { call.operation = 'delete'; return this; },
            single() { call.single = true; return this; },
            then(resolve, reject) { const rows = table === 'users' ? users.filter(row => conditions.every(condition => condition(row))).slice(0, call.limit || 100) : table === 'messages' ? [{ id: 'owned-message', from_id: 'actor', to_id: 'student', is_group: false }] : []; return Promise.resolve({ data: call.single ? call.value || rows[0] : rows, error: null }).then(resolve, reject); },
        };
    } };
    return { db, calls };
}

test('The authenticated contact endpoint gives only one admin shortcut or one exact username and omits email', async () => {
    const { db, calls } = database();
    const api = await route('app/api/message-directory/route.js', { profile: { id: 'actor' }, admin: db });
    const shortcut = await api.GET(new Request('https://example.com/api/message-directory'));
    assert.equal(shortcut.status, 200); const body = await shortcut.json(); assert.deepEqual(body.contacts.map(person => person.id), ['admin']); assert.equal('email' in body.contacts[0], false);
    const found = await api.GET(new Request('https://example.com/api/message-directory?username=%40STUDENT_NAME'));
    assert.deepEqual((await found.json()).contacts.map(person => person.id), ['student']); assert.equal(calls.at(-1).pattern, 'student\\_name');
    const missing = await api.GET(new Request('https://example.com/api/message-directory?username=unknown'));
    assert.deepEqual((await missing.json()).contacts, []);
    const conversations = await route('app/api/message-directory/route.js', { profile: { id: 'actor' }, admin: db, supabase: db });
    const interlocutors = await conversations.GET(new Request('https://example.com/api/message-directory?view=conversations'));
    assert.deepEqual((await interlocutors.json()).contacts.map(person => person.id), ['student']);
    const before = calls.length;
    assert.equal((await api.GET(new Request('https://example.com/api/message-directory?username=student%25'))).status, 400);
    assert.equal(calls.length, before + 1);
    const guest = await route('app/api/message-directory/route.js', null);
    assert.equal((await guest.GET(new Request('https://example.com/api/message-directory'))).status, 401);
});

test('Conversation preference mutations always use the authenticated profile and never delete shared messages', async () => {
    const { db, calls } = database();
    const api = await route('app/api/conversations/route.js', { profile: { id: 'actor' }, supabase: db });
    const request = body => new Request('https://example.com/api/conversations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const hidden = await api.POST(request({ action: 'hide', conversationId: 'student', userId: 'someone-else' }));
    assert.equal(hidden.status, 200);
    const mutation = calls.find(call => call.operation === 'upsert');
    assert.equal(mutation.table, 'conversation_preferences'); assert.equal(mutation.value.user_id, 'actor'); assert.equal(mutation.value.conversation_id, 'student');
    assert.equal((await api.POST(request({ action: 'restore', conversationId: 'student', userId: 'someone-else' }))).status, 200);
    const deletion = calls.find(call => call.operation === 'delete'); assert.equal(deletion.table, 'conversation_preferences'); assert.deepEqual(deletion.filters, [['user_id', 'actor'], ['conversation_id', 'student']]);
    assert.equal(calls.some(call => call.table === 'messages' && call.operation !== 'read'), false);
    assert.equal((await api.POST(request({ action: 'hide', conversationId: 'student),from_id.eq.actor' }))).status, 400);
});

test('Only authorized administrators can connect or remove course flashcard subjects', async () => {
    const { db, calls } = database();
    const file = 'app/api/admin/course-decks/route.js';
    for (const profile of [{ id: 'student', role: 'student' }, { id: 'limited', role: 'admin', admin_permissions: {} }]) {
        const denied = await route(file, { profile, supabase: db });
        assert.equal((await denied.GET(new Request('https://example.com/api/admin/course-decks'))).status, 403);
    }
    assert.equal(calls.length, 0);
    const authorized = await route(file, { profile: { id: 'admin', role: 'admin', admin_permissions: { can_manage_courses: true } }, supabase: db });
    const courseId = '555ab8da-f8fd-8fcc-8372-78d899aa537d', subjectId = 'some-prep-subject';
    const request = body => new Request('https://example.com/api/admin/course-decks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal((await authorized.POST(request({ action: 'link', courseId, subjectId, userId: 'someone-else' }))).status, 200);
    assert.equal(calls.at(-1).value.course_id, courseId); assert.equal(calls.at(-1).value.subject_id, subjectId); assert.deepEqual(Object.keys(calls.at(-1).value).sort(), ['course_id', 'subject_id']);
    assert.equal((await authorized.POST(request({ action: 'unlink', courseId, subjectId }))).status, 200);
    assert.deepEqual(calls.at(-1).filters, [['course_id', courseId], ['subject_id', subjectId]]);
    const count = calls.length;
    assert.equal((await authorized.POST(request({ action: 'link', courseId: 'bad),id.eq.any', subjectId }))).status, 400);
    assert.equal(calls.length, count);
});
