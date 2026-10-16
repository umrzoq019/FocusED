import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as sessionsModel from '../app/lib/classroom-sessions.mjs';

const { normalizeClassSession, validateMeetingUrl, sessionRecordId, classSessionState, canJoinClassSession, canManageClassSessions, CLASS_SESSION_COLUMNS } = sessionsModel;
let passed = 0;
async function test(name, action) { await action(); passed++; console.log(`PASS ${name}`); }
const details = { title: ' Mechanics discussion ', description: 'Bring your questions.', meetingUrl: 'https://meet.google.com/abc-defg-hij', startsAt: '2026-10-12T14:00:00+05:00', endsAt: '2026-10-12T15:00:00+05:00' };
const saved = { id: 'session-1', class_id: 'class-1', ...normalizeClassSession(details), created_at: '2026-10-10T00:00:00Z', updated_at: '2026-10-10T00:00:00Z' };

await test('Session details preserve meeting and timezone data in database columns', () => {
    const row = normalizeClassSession(details);
    assert.equal(row.title, 'Mechanics discussion'); assert.equal(row.starts_at, '2026-10-12T09:00:00.000Z'); assert.equal(row.ends_at, '2026-10-12T10:00:00.000Z'); assert.equal(row.meeting_url, details.meetingUrl); assert.equal(row.status, 'scheduled');
});
await test('Status-only edits preserve the existing classroom meeting details', () => {
    assert.deepEqual(normalizeClassSession({ status: 'cancelled' }, saved), { title: saved.title, description: saved.description, meeting_url: saved.meeting_url, starts_at: saved.starts_at, ends_at: saved.ends_at, status: 'cancelled' });
    assert.equal(normalizeClassSession({ description: null }, saved).description, '');
});
await test('Meeting URLs reject active schemes, credentials, local hosts and malformed domains', () => {
    for (const meetingUrl of ['http://meet.google.com/room', 'javascript:alert(1)', 'https://user:pass@meet.google.com/room', 'https://localhost/room', 'https://127.0.0.1/room', 'https://[::1]/room', 'https://a.local/room', 'https://a.test/room', 'https://a..com/room', 'https://a.-b.com/room', 'https://meet.google.com:444/room', 'https://meet.google.com\\room', 'https://meet.google.com/a b', 'https://meet.google.com/' + 'x'.repeat(2048)]) assert.throws(() => validateMeetingUrl(meetingUrl));
    assert.equal(validateMeetingUrl(' HTTPS://MEET.GOOGLE.COM/room '), 'https://meet.google.com/room');
});
await test('Invalid calendar dates, missing timezones and out-of-range UTC instants fail before writes', () => {
    for (const startsAt of ['2026-02-30T10:00:00Z', '2025-02-29T10:00:00Z', '2026-13-01T10:00:00Z', '2026-10-12T24:00:00Z', '2026-10-12T10:60:00Z', '2026-10-12T10:00:60Z', '2026-10-12T10:00', '1999-12-31T20:00:00Z', '2000-01-01T00:00:00+05:00', '2100-12-31T23:59:00-05:00']) assert.throws(() => normalizeClassSession({ ...details, startsAt }), /valid date|timezone/);
    assert.equal(normalizeClassSession({ ...details, startsAt: '2024-02-29T10:00:00Z', endsAt: '2024-02-29T11:00:00Z' }).starts_at, '2024-02-29T10:00:00.000Z');
});
await test('Session duration, text bounds and status are validated', () => {
    for (const change of [{ endsAt: details.startsAt }, { endsAt: '2026-10-13T15:00:00+05:00' }, { title: '' }, { title: 'x'.repeat(161) }, { description: 'x'.repeat(4001) }, { status: 'completed' }, { status: false }]) assert.throws(() => normalizeClassSession({ ...details, ...change }));
    assert.throws(() => normalizeClassSession([])); assert.throws(() => normalizeClassSession(null));
});
await test('IDs cannot add paths, whitespace or URL query selectors', () => {
    for (const value of [null, '', ' ', 'a/b', 'a\\b', 'a?b', 'a#b', 'a\nb', 'x'.repeat(201)]) assert.throws(() => sessionRecordId(value));
    assert.equal(sessionRecordId('class-text-id'), 'class-text-id');
});
await test('Only owning teachers and admins with the class grant can manage sessions', () => {
    const classroom = { id: 'class-1', teacher_id: 'teacher-1' };
    assert.equal(canManageClassSessions({ id: 'teacher-1', role: 'teacher' }, classroom), true);
    for (const profile of [{ id: 'teacher-2', role: 'teacher' }, { id: 'teacher-1', role: 'student' }, { role: 'parent' }, { role: 'admin', admin_permissions: {} }, { role: 'admin', disabled_at: '2026-10-12' }]) assert.equal(canManageClassSessions(profile, classroom), false);
    assert.equal(canManageClassSessions({ role: 'admin', admin_permissions: null }, classroom), true); assert.equal(canManageClassSessions({ role: 'admin', admin_permissions: { can_manage_classes: true } }, classroom), true);
});
await test('Meeting actions disappear for cancelled, finished, invalid or unsafe sessions', () => {
    const before = Date.parse(saved.starts_at) - 1, during = Date.parse(saved.starts_at), end = Date.parse(saved.ends_at);
    assert.equal(classSessionState(saved, before), 'upcoming'); assert.equal(classSessionState(saved, during), 'live'); assert.equal(classSessionState(saved, end), 'finished');
    assert.equal(canJoinClassSession(saved, before), true); assert.equal(canJoinClassSession(saved, during), true); assert.equal(canJoinClassSession(saved, end), false); assert.equal(canJoinClassSession({ ...saved, status: 'cancelled' }, during), false); assert.equal(canJoinClassSession({ ...saved, meeting_url: 'javascript:alert(1)' }, during), false); assert.equal(classSessionState({ ...saved, ends_at: 'invalid' }, during), 'unavailable');
});

// Run the actual route with controlled native Auth and Supabase query boundaries.
// These tests do not contact the cloud or change existing accounts or classrooms.
const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const routeCode = (await swc.transform(readFileSync('app/api/classroom-sessions/route.js', 'utf8'), { filename: 'classroom-sessions-route.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } })).code;
const { NextResponse } = require('next/server');
class AuthError extends Error { constructor(message, status = 401) { super(message); this.status = status; } }
const teacher = { id: 'teacher-1', role: 'teacher' }, student = { id: 'student-1', role: 'student' };
const classroom = { id: 'class-1', teacher_id: teacher.id };
function harness({ actor = teacher, enrolled = false, classFeature = true, createFeature = true, failure = null, failureTable = null, initial = [saved] } = {}) {
    let rows = initial.map(row => ({ ...row })); const calls = [];
    const visible = actor && (actor.role === 'teacher' && actor.id === classroom.teacher_id || actor.role === 'student' && enrolled || actor.role === 'admin' && (actor.admin_permissions == null || actor.admin_permissions.can_manage_classes === true));
    class Query {
        constructor(table) { this.table = table; this.filters = []; this.operation = 'read'; this.columns = null; this.orders = []; this.bounds = null; }
        select(columns, options) { this.columns = columns; this.counted = options?.count === 'exact'; return this; }
        eq(column, value) { this.filters.push(row => row[column] === value); calls.push({ kind: 'filter', table: this.table, column, value }); return this; }
        gte(column, value) { this.filters.push(row => row[column] >= value); return this; }
        lt(column, value) { this.filters.push(row => row[column] < value); return this; }
        order(column, options) { this.orders.push({ column, ascending: options?.ascending !== false }); return this; }
        range(start, end) { this.bounds = [start, end]; calls.push({ kind: 'range', start, end }); return this; }
        insert(payload) { this.operation = 'insert'; this.payload = payload; return this; }
        update(payload) { this.operation = 'update'; this.payload = payload; return this; }
        delete() { this.operation = 'delete'; return this; }
        async execute(single = false) {
            calls.push({ kind: this.operation, table: this.table, columns: this.columns, payload: this.payload });
            if (failure && (!failureTable || failureTable === this.table)) return { data: null, error: { message: 'Controlled database failure' }, count: null };
            let data = (this.table === 'classes' ? visible ? [classroom] : [] : rows).filter(row => this.filters.every(filter => filter(row)));
            if (this.operation === 'insert') { const row = { id: 'created-session', created_at: '2026-10-12T00:00:00Z', updated_at: '2026-10-12T00:00:00Z', ...this.payload }; rows.push(row); data = [row]; }
            if (this.operation === 'update') { data = data.map(row => ({ ...row, ...this.payload })); rows = rows.map(row => data.find(next => next.id === row.id) || row); }
            if (this.operation === 'delete') rows = rows.filter(row => !data.some(deleted => deleted.id === row.id));
            const count = data.length;
            data.sort((a, b) => { for (const { column, ascending } of this.orders) { if (a[column] !== b[column]) return (a[column] < b[column] ? -1 : 1) * (ascending ? 1 : -1); } return 0; });
            if (this.bounds) data = data.slice(this.bounds[0], this.bounds[1] + 1);
            if (this.columns) data = data.map(row => Object.fromEntries(this.columns.split(',').filter(key => Object.hasOwn(row, key)).map(key => [key, row[key]])));
            return { data: single ? data[0] || null : data, error: null, count: this.counted ? count : null };
        }
        maybeSingle() { return this.execute(true); } single() { return this.execute(true); } then(done, fail) { return this.execute().then(done, fail); }
    }
    const supabase = { from: table => new Query(table) };
    const authHelpers = {
        AuthError, authErrorResponse: error => NextResponse.json({ success: false, error: error.message }, { status: error.status }),
        requireAuth: async (req, options) => { calls.push({ kind: 'auth', roles: options.roles }); if (req.headers.get('authorization') !== 'Bearer controlled-verified-token') throw new AuthError('Please sign in.'); if (!actor || actor.disabled_at || !options.roles.includes(actor.role)) throw new AuthError('Role denied.', 403); return { profile: actor, supabase }; },
        requireFeature: async (_auth, feature) => { calls.push({ kind: 'feature', feature }); if (feature === 'access_classrooms' && !classFeature || feature === 'can_create_class' && !createFeature) throw new AuthError('Feature denied.', 403); },
    };
    const route = { exports: {} };
    vm.runInNewContext(routeCode, { module: route, exports: route.exports, Date, URL, require: name => name === 'next/server' ? { NextResponse } : name.includes('serverAuth') ? authHelpers : name.includes('classroom-access') ? { managesClassroom: async () => false } : name.includes('classroom-sessions') ? sessionsModel : (() => { throw new Error('Unexpected import: ' + name); })() });
    const invoke = async (method, body = {}, { token = true, params = {}, malformed = false } = {}) => {
        const url = new URL('http://localhost/api/classroom-sessions'); for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
        const req = new Request(url, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer controlled-verified-token' } : {}) }, ...(method === 'GET' ? {} : { body: malformed ? '{' : JSON.stringify(body) }) });
        const response = await route.exports[method](req); return { status: response.status, cache: response.headers.get('cache-control'), ...await response.json() };
    };
    return { invoke, calls, rows: () => rows, get: params => invoke('GET', {}, { params: { classId: classroom.id, scope: 'all', ...params } }) };
}
const writes = h => h.calls.filter(call => ['insert', 'update', 'delete'].includes(call.kind));
await test('Every endpoint requires authenticated student, teacher or admin role', async () => {
    for (const method of ['GET', 'POST', 'PATCH', 'DELETE']) { const h = harness(); assert.equal((await h.invoke(method, { classId: classroom.id, id: saved.id, ...details }, { token: false, params: { classId: classroom.id } })).status, 401); assert.equal(writes(h).length, 0); }
    for (const actor of [{ role: 'parent' }, { role: 'teacher', disabled_at: '2026-10-12' }, { role: 'anonymous' }]) { const h = harness({ actor }); assert.equal((await h.get()).status, 403); assert.equal(writes(h).length, 0); }
});
await test('Classroom visibility and the classroom feature gate prevent unrelated access', async () => {
    for (const options of [{ actor: { id: 'other-teacher', role: 'teacher' } }, { actor: student }, { actor: { role: 'admin', admin_permissions: {} } }]) { const h = harness(options); assert.equal((await h.get()).status, 404); assert.equal((await h.invoke('POST', { classId: classroom.id, ...details })).status, 404); assert.equal(writes(h).length, 0); }
    const disabled = harness({ classFeature: false }); assert.equal((await disabled.get()).status, 403); assert.equal(writes(disabled).length, 0);
});
await test('Enrolled students read scoped schedules but cannot manage or request all sessions', async () => {
    const h = harness({ actor: student, enrolled: true }); const result = await h.get({ scope: 'history' }); assert.equal(result.status, 200); assert.equal(result.canManage, false);
    assert.equal((await h.get({ scope: 'all' })).status, 400);
    for (const method of ['POST', 'PATCH', 'DELETE']) assert.equal((await h.invoke(method, { classId: classroom.id, id: saved.id, ...details })).status, 403);
    assert.equal(writes(h).length, 0);
});
await test('Teacher creation permission controls both manager metadata and mutations', async () => {
    const h = harness({ createFeature: false }); const result = await h.get({ scope: 'history' }); assert.equal(result.status, 200); assert.equal(result.canManage, false);
    assert.equal((await h.invoke('POST', { classId: classroom.id, ...details })).status, 403); assert.equal(writes(h).length, 0);
});
await test('Teacher creation ignores spoofed creator and class column fields', async () => {
    const h = harness(); const result = await h.invoke('POST', { classId: classroom.id, ...details, id: 'spoofed', class_id: 'other-class', created_by: 'student-1' }); assert.equal(result.status, 201); assert.equal(result.session.class_id, classroom.id); assert.equal(result.session.id, 'created-session');
    assert.equal(writes(h)[0].payload.created_by, undefined); assert.equal(writes(h)[0].payload.id, undefined); assert.equal(result.cache, 'private, no-store');
});
await test('Permitted admins can edit and delete a classroom session', async () => {
    const h = harness({ actor: { id: 'admin', role: 'admin', admin_permissions: { can_manage_classes: true } } }); assert.equal((await h.get()).canManage, true);
    const result = await h.invoke('PATCH', { classId: classroom.id, id: saved.id, status: 'cancelled' }); assert.equal(result.status, 200); assert.equal(result.session.status, 'cancelled'); assert.equal(result.session.meeting_url, saved.meeting_url); assert.equal(result.session.class_id, classroom.id);
    assert.equal((await h.invoke('DELETE', { classId: classroom.id, id: saved.id })).status, 200); assert.equal(h.rows().length, 0);
});
await test('Cross-class IDs and missing records cannot mutate sessions', async () => {
    const other = { ...saved, id: 'other-session', class_id: 'other-class' };
    for (const method of ['PATCH', 'DELETE']) { const h = harness({ initial: [other] }); assert.equal((await h.invoke(method, { classId: classroom.id, id: other.id, title: 'Changed' })).status, 404); assert.deepEqual(h.rows(), [other]); }
});
await test('Invalid bodies, session IDs and values fail without database writes', async () => {
    for (const body of [null, [], {}, { classId: 'bad/id', ...details }, { classId: classroom.id, ...details, meetingUrl: 'javascript:alert(1)' }, { classId: classroom.id, ...details, title: 'x'.repeat(161) }]) { const h = harness(); assert.equal((await h.invoke('POST', body)).status, 400); assert.equal(writes(h).length, 0); }
    const malformed = harness(); assert.equal((await malformed.invoke('POST', {}, { malformed: true })).status, 400); assert.equal(writes(malformed).length, 0);
});
await test('Lists use exact counts, deterministic ordering, 50-row pages and explicit DTO columns', async () => {
    const initial = Array.from({ length: 105 }, (_, index) => ({ ...saved, id: String(index).padStart(3, '0'), private_extra: 'excluded' }));
    const h = harness({ initial }); const second = await h.get({ page: '2' }); assert.equal(second.status, 200); assert.equal(second.total, 105); assert.equal(second.page, 2); assert.equal(second.hasMore, true); assert.equal(second.sessions.length, 50); assert.equal(second.sessions[0].id, '050'); assert.equal(second.sessions[49].id, '099'); assert.equal(second.sessions[0].private_extra, undefined);
    const last = await h.get({ page: '3' }); assert.equal(last.sessions.length, 5); assert.equal(last.hasMore, false); assert.deepEqual(h.calls.find(call => call.kind === 'range'), { kind: 'range', start: 50, end: 99 });
    assert.ok(h.calls.some(call => call.kind === 'read' && call.table === 'class_sessions' && call.columns === CLASS_SESSION_COLUMNS));
});
await test('Upcoming and history distinguish the session end time', async () => {
    const future = { ...saved, id: 'future', starts_at: '2099-01-01T09:00:00.000Z', ends_at: '2099-01-01T10:00:00.000Z' };
    const past = { ...saved, starts_at: '2001-01-01T09:00:00.000Z', ends_at: '2001-01-01T10:00:00.000Z' };
    const h = harness({ initial: [past, future] }); assert.deepEqual((await h.get({ scope: 'upcoming' })).sessions.map(row => row.id), ['future']); assert.deepEqual((await h.get({ scope: 'history' })).sessions.map(row => row.id), ['session-1']);
});
await test('Invalid list scopes and pages cannot fall through to unbounded queries', async () => {
    for (const params of [{ scope: 'unknown' }, { page: '0' }, { page: '-1' }, { page: '1.5' }, { page: '10001' }, { page: 'word' }]) { const h = harness(); assert.equal((await h.get(params)).status, 400); assert.equal(h.calls.some(call => call.table === 'class_sessions'), false); }
});
await test('Cloud failures return retryable errors rather than successful empty data', async () => {
    const h = harness({ failure: 'offline' }); assert.equal((await h.get()).status, 503); assert.equal((await h.invoke('POST', { classId: classroom.id, ...details })).status, 503); assert.equal(writes(h).length, 0);
    const writeFailure = harness({ failure: 'offline', failureTable: 'class_sessions' }); assert.equal((await writeFailure.get()).status, 503); assert.equal((await writeFailure.invoke('POST', { classId: classroom.id, ...details })).status, 503); assert.deepEqual(writeFailure.rows(), [saved]);
});
console.log(`\n${passed} classroom session checks passed. No live accounts or meetings were changed.`);
