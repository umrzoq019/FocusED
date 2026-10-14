import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { canJoinClassSession } from '../app/lib/classroom-sessions.mjs';

dotenv.config({ path: '.env.local', quiet: true });
const accounts = JSON.parse(readFileSync('.codex-temp/qa-accounts.json', 'utf8'));
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const clients = [], results = [];
const reportPath = '.codex-temp/classroom-sessions-native-results.json';
const check = (name, pass) => { results.push({ name, pass: Boolean(pass) }); writeFileSync(reportPath, JSON.stringify({ passed: results.filter(row => row.pass).length, total: results.length, results }, null, 2)); console.log(`${pass ? 'PASS' : 'FAIL'} ${name}`); };
async function must(query, label) { const { data, error } = await query; if (error) throw new Error(`${label} failed (${error.code || 'database'}).`); return data; }
async function guardedAccount(role) {
    const account = accounts[role];
    if (!account || !account.email?.startsWith(`focused.qa.${role}.`) || !account.email.endsWith('@example.com') || !account.profileId || !account.authUserId) throw new Error('Disposable account tracking guard failed.');
    const profile = await must(service.from('users').select('id,auth_user_id,email,role,admin_permissions').eq('id', account.profileId).single(), 'Tracked profile lookup');
    const { data, error } = await service.auth.admin.getUserById(account.authUserId);
    if (error || !data.user || data.user.id !== profile.auth_user_id || profile.auth_user_id !== account.authUserId || profile.email !== account.email || data.user.email !== account.email || profile.role !== role) throw new Error('Disposable native identity guard failed.');
    return profile;
}
const original = {};
for (const role of ['teacher', 'student', 'admin']) original[role] = await guardedAccount(role);
async function signIn(role) {
    const client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
    const { error } = await client.auth.signInWithPassword({ email: accounts[role].email, password: accounts[role].password });
    if (error) throw new Error('Disposable native sign-in failed.'); clients.push(client); return client;
}
const teacher = await signIn('teacher'), student = await signIn('student'), admin = await signIn('admin');
const anonymous = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const classId = `qa_sessions_${randomUUID()}`, otherClassId = `qa_sessions_other_${randomUUID()}`, sessionId = `qa_session_${randomUUID()}`, otherSessionId = `qa_session_other_${randomUUID()}`;
const row = { id: sessionId, class_id: classId, title: 'Disposable scheduled lesson', description: 'Private classroom meeting fixture.', meeting_url: 'https://meet.google.com/abc-defg-hij', starts_at: '2030-10-12T09:00:00Z', ends_at: '2030-10-12T10:00:00Z', status: 'scheduled' };
let adminChanged = false, studentChanged = false;
try {
    await must(service.from('classes').insert([{ id: classId, name: 'Disposable session verification', subject: 'Math', teacher_id: accounts.teacher.profileId, teacher_name: 'QA teacher', code: 'QA' + randomUUID().replaceAll('-', '').slice(0, 12) }, { id: otherClassId, name: 'Disposable unrelated session verification', subject: 'Math', teacher_id: accounts.admin.profileId, teacher_name: 'QA admin', code: 'QB' + randomUUID().replaceAll('-', '').slice(0, 12) }]), 'Class fixtures');
    await must(teacher.from('class_students').insert({ class_id: classId, user_id: accounts.student.profileId, name: 'QA student' }), 'Registered membership fixture');
    await must(service.from('class_sessions').insert({ ...row, id: otherSessionId, class_id: otherClassId }), 'Unrelated session fixture');
    const created = await must(teacher.from('class_sessions').insert(row).select('*').single(), 'Owner teacher create');
    check('Owner teacher creates and reads a scheduled meeting', created.id === sessionId && created.meeting_url === row.meeting_url);
    const visible = await must(student.from('class_sessions').select('*').eq('id', sessionId), 'Enrolled schedule read');
    check('Enrolled student reads the private classroom link', visible.length === 1 && visible[0].class_id === classId && canJoinClassSession(visible[0], Date.parse(row.starts_at)));
    const hidden = await must(teacher.from('class_sessions').select('id,meeting_url').eq('class_id', otherClassId), 'Unrelated classroom privacy');
    check('Unrelated classroom sessions and links are hidden', hidden.length === 0);
    const anon = await anonymous.from('class_sessions').select('id,meeting_url').eq('id', sessionId);
    check('Anonymous clients cannot read session links', Boolean(anon.error) && !anon.data?.length);
    const updated = await must(teacher.from('class_sessions').update({ title: 'Updated disposable lesson', status: 'cancelled' }).eq('id', sessionId).select('*').single(), 'Owner teacher update');
    check('Owner teacher updates the actual meeting record', updated.title === 'Updated disposable lesson' && updated.status === 'cancelled');
    const studentInsert = await student.from('class_sessions').insert({ ...row, id: `qa_denied_${randomUUID()}` });
    check('Enrolled student cannot create a meeting', studentInsert.error?.code === '42501');
    const studentUpdate = await student.from('class_sessions').update({ title: 'Denied student edit' }).eq('id', sessionId).select('id');
    const studentDelete = await student.from('class_sessions').delete().eq('id', sessionId).select('id');
    const unchanged = await must(teacher.from('class_sessions').select('title').eq('id', sessionId).single(), 'Unchanged meeting verification');
    check('Student update and delete do not change the meeting', !studentUpdate.data?.length && !studentDelete.data?.length && unchanged.title === updated.title);
    const outsiderInsert = await teacher.from('class_sessions').insert({ ...row, id: `qa_denied_${randomUUID()}`, class_id: otherClassId });
    const outsiderUpdate = await teacher.from('class_sessions').update({ title: 'Denied owner mismatch' }).eq('id', otherSessionId).select('id');
    check('Teacher cannot manage another owner classroom schedule', outsiderInsert.error?.code === '42501' && !outsiderUpdate.data?.length);
    await must(service.from('users').update({ role: 'parent' }).eq('id', accounts.student.profileId).eq('auth_user_id', accounts.student.authUserId), 'Disposable parent role switch'); studentChanged = true;
    const parentRead = await must(student.from('class_sessions').select('id,meeting_url').eq('id', sessionId), 'Parent meeting privacy');
    check('Parent role receives no session link despite stale enrollment', parentRead.length === 0);
    await must(service.from('users').update({ role: original.student.role }).eq('id', accounts.student.profileId).eq('auth_user_id', accounts.student.authUserId), 'Student role restoration'); studentChanged = false;
    await must(service.from('users').update({ admin_permissions: {} }).eq('id', accounts.admin.profileId).eq('auth_user_id', accounts.admin.authUserId), 'Disposable admin restriction'); adminChanged = true;
    const limitedRead = await must(admin.from('class_sessions').select('id').eq('id', sessionId), 'Restricted admin privacy');
    const limitedCreate = await admin.from('class_sessions').insert({ ...row, id: `qa_denied_${randomUUID()}` });
    const limitedUpdate = await admin.from('class_sessions').update({ status: 'scheduled' }).eq('id', sessionId).select('id');
    check('Admin without the class grant cannot read or manage this meeting', limitedRead.length === 0 && limitedCreate.error?.code === '42501' && !limitedUpdate.data?.length);
    await must(service.from('users').update({ admin_permissions: original.admin.admin_permissions }).eq('id', accounts.admin.profileId).eq('auth_user_id', accounts.admin.authUserId), 'Admin grants restoration'); adminChanged = false;
    const adminUpdate = await must(admin.from('class_sessions').update({ status: 'scheduled' }).eq('id', sessionId).select('id,status').single(), 'Permitted admin update');
    check('Restored permitted admin can manage the meeting', adminUpdate.id === sessionId && adminUpdate.status === 'scheduled');
    for (const invalid of [{ meeting_url: 'javascript:alert(1)' }, { meeting_url: 'http://meet.google.com/room' }, { meeting_url: 'https://user:pass@meet.google.com/room' }, { meeting_url: 'https://127.0.0.1/room' }, { meeting_url: 'https://localhost/room' }, { ends_at: row.starts_at }, { ends_at: '2030-10-13T11:00:00Z' }, { status: 'completed' }, { title: 'x'.repeat(161) }]) {
        const rejected = await teacher.from('class_sessions').insert({ ...row, ...invalid, id: `qa_constraint_${randomUUID()}` });
        if (rejected.error?.code !== '23514') throw new Error('Native session constraint did not reject invalid data.');
    }
    check('Native constraints reject unsafe links, invalid windows and invalid field values', true);
    const deleted = await must(teacher.from('class_sessions').delete().eq('id', sessionId).select('id').single(), 'Owner teacher deletion');
    check('Owner teacher deletes a meeting with confirmed affected ID', deleted.id === sessionId);
    await must(teacher.from('class_sessions').insert(row), 'Revocation meeting fixture');
    await must(teacher.from('class_students').delete().eq('class_id', classId).eq('user_id', accounts.student.profileId), 'Class membership removal');
    const revoked = await must(student.from('class_sessions').select('id,meeting_url').eq('id', sessionId), 'Removed member privacy');
    check('Removing enrollment revokes session reads and links immediately', revoked.length === 0);
    await must(teacher.from('classes').delete().eq('id', classId).eq('teacher_id', accounts.teacher.profileId), 'Class deletion cascade');
    const cascade = await must(service.from('class_sessions').select('id').eq('class_id', classId), 'Session cascade verification');
    check('Deleting the classroom cascades its session records', cascade.length === 0);
} catch (error) { check('Native session verification completed without unexpected failure', false); console.error(error.message); }
finally {
    const cleanupErrors = [];
    if (studentChanged) try { await must(service.from('users').update({ role: original.student.role }).eq('id', accounts.student.profileId).eq('auth_user_id', accounts.student.authUserId), 'Student role restoration'); } catch (error) { cleanupErrors.push(error.message); }
    if (adminChanged) try { await must(service.from('users').update({ admin_permissions: original.admin.admin_permissions }).eq('id', accounts.admin.profileId).eq('auth_user_id', accounts.admin.authUserId), 'Admin grants restoration'); } catch (error) { cleanupErrors.push(error.message); }
    for (const [id, owner] of [[classId, accounts.teacher.profileId], [otherClassId, accounts.admin.profileId]]) try { await must(service.from('classes').delete().eq('id', id).eq('teacher_id', owner), 'Exact classroom fixture cleanup'); } catch (error) { cleanupErrors.push(error.message); }
    const finalStudent = await must(service.from('users').select('role').eq('id', accounts.student.profileId).single(), 'Final student role');
    const finalAdmin = await must(service.from('users').select('admin_permissions').eq('id', accounts.admin.profileId).single(), 'Final admin grants');
    const remaining = await must(service.from('class_sessions').select('id').in('class_id', [classId, otherClassId]), 'Exact session fixture cleanup verification');
    check('Disposable roles, grants and fixtures restored after verification', cleanupErrors.length === 0 && finalStudent.role === original.student.role && JSON.stringify(finalAdmin.admin_permissions) === JSON.stringify(original.admin.admin_permissions) && remaining.length === 0);
    cleanupErrors.forEach(error => console.error(error));
    for (const client of clients) await client.auth.signOut({ scope: 'local' });
}
if (results.some(row => !row.pass)) process.exitCode = 1;
