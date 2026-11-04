// Guarded cloud verification: one disposable student, no original-user writes.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { furtherMathMapping } from './release-further-math-flashcard-mapping.mjs';

const mode = process.argv[2];
if (!['--run', '--cleanup'].includes(mode) || process.argv.length !== 3) {
  console.log('Use --run to create one guarded student or --cleanup to recover its ledger.'); process.exit(0);
}
dotenv.config({ path: '.env.local', quiet: true });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const opts = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, opts);
const student = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, opts);
const mapping = furtherMathMapping();
const ledgerPath = '.codex-temp/further-math-flashcard-qa-ledger.json';
const resultPath = '.codex-temp/further-math-flashcard-qa-results.json';
mkdirSync('.codex-temp', { recursive: true });
const result = { checks: [], fixtureCleaned: false, originalProfilesPreserved: false, originalEnrollmentsPreserved: false };
let fixture;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(k => [k, canonical(value[k])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const save = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, description) { const r = await query; if (r.error) throw new Error(`${description}: ${r.error.message}`); return r.data; }
async function enrollments() {
  const rows = [];
  for (let offset = 0; offset < 20000; offset += 500) {
    const page = await checked(admin.from('user_courses').select('*').order('user_id').order('course_id').range(offset, offset + 499), 'Enrollment snapshot');
    rows.push(...page); if (page.length < 500) return { count: rows.length, sha256: digest(rows) };
  }
  throw new Error('Enrollment snapshot exceeds the reviewed boundary.');
}
async function check(name, fn) { await fn(); result.checks.push(name); console.log(`PASS ${name}`); }
async function validate() {
  assert.equal(fixture.kind, 'focused-further-math-flashcard-qa');
  assert.match(fixture.suffix, /^[a-f0-9]{12}$/); assert.equal(fixture.email, `focused.qa.furthermath.${fixture.suffix}@example.com`);
  assert.equal(fixture.username, `qa_fm_${fixture.suffix}`); assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
  assert.ok(Array.isArray(fixture.originalProfiles) && fixture.originalEnrollments && /^[a-f0-9]{64}$/.test(fixture.originalEnrollments.sha256));
  if (!fixture.authId) { assert.ok(!fixture.nativeCreateAttempted, 'Auth creation lacks recorded identity; retain ledger for manual review.'); return {}; }
  assert.match(fixture.authId, /^[a-f0-9-]{36}$/);
  assert.ok(!fixture.originalProfiles.some(p => p.id === fixture.authId || p.auth_user_id === fixture.authId));
  const profile = await checked(admin.from('users').select('id,email,username,auth_user_id,role').eq('id', fixture.authId).maybeSingle(), 'Fixture profile lookup');
  if (profile) assert.ok(profile.email === fixture.email && profile.username === fixture.username && profile.auth_user_id === fixture.authId && profile.role === 'student', 'Fixture ownership changed.');
  const native = await admin.auth.admin.getUserById(fixture.authId);
  if (native.error && native.error.status !== 404) throw new Error('Fixture Auth lookup failed.');
  if (native.data?.user) assert.ok(native.data.user.email === fixture.email && native.data.user.user_metadata?.focused_qa_nonce === fixture.nonce, 'Fixture native ownership changed.');
  return { profile, native: native.data?.user };
}
async function cleanup() {
  const { profile, native } = await validate();
  if (profile) {
    const rows = await checked(admin.from('user_courses').select('user_id,course_id').eq('user_id', fixture.authId), 'Fixture enrollment lookup');
    assert.ok(rows.every(row => row.course_id === mapping.courseId), 'Unexpected fixture enrollment; cleanup refused.');
    await checked(admin.from('user_courses').delete().eq('user_id', fixture.authId).eq('course_id', mapping.courseId), 'Fixture enrollment cleanup');
    for (const [table, column] of [['exams','user_id'],['class_students','user_id'],['class_teachers','user_id'],['classes','teacher_id'],['courses','teacher_id'],['community_messages','author_id'],['community_spaces','creator_id'],['community_groups','owner_id'],['bin','owner_id']]) {
      const r = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, fixture.authId);
      assert.ok(!r.error && r.count === 0, `Unexpected fixture-owned ${table}; cleanup refused.`);
    }
    const signed = await student.auth.signInWithPassword({ email: fixture.email, password: fixture.password });
    if (native) assert.ok(signed.data?.session?.access_token, 'Fixture session unavailable for revocation.');
    if (signed.data?.session?.access_token) { const r = await admin.auth.admin.signOut(signed.data.session.access_token, 'global'); assert.ok(!r.error || r.error.status === 404); }
    await checked(admin.from('user_credits').delete().eq('user_id', fixture.authId), 'Fixture credits cleanup');
    await checked(admin.from('users').delete().eq('id', fixture.authId).eq('email', fixture.email).eq('auth_user_id', fixture.authId), 'Fixture profile cleanup');
  }
  if (native) { const r = await admin.auth.admin.deleteUser(fixture.authId); assert.ok(!r.error || r.error.status === 404, 'Fixture Auth cleanup failed.'); }
  await checked(admin.from('auth_account_links').delete().eq('token', fixture.nonce).eq('email', fixture.email), 'Fixture handoff cleanup');
  if (fixture.authId) {
    for (const [table, key] of [['users','id'],['user_courses','user_id'],['user_credits','user_id']]) assert.deepEqual(await checked(admin.from(table).select(key).eq(key, fixture.authId), 'Verify fixture cleanup'), []);
    const r = await admin.auth.admin.getUserById(fixture.authId); assert.ok(!r.data?.user && r.error?.status === 404);
  }
  assert.deepEqual(await checked(admin.from('auth_account_links').select('token').eq('token', fixture.nonce).eq('email', fixture.email), 'Verify handoff cleanup'), []);
  const profiles = await checked(admin.from('users').select('id,auth_user_id,email,username,role,admin_permissions,disabled_at').in('id', fixture.originalProfiles.map(p => p.id)).order('id'), 'Original profile verification');
  assert.deepEqual(profiles, fixture.originalProfiles, 'Original user identities or access changed.'); result.originalProfilesPreserved = true;
  assert.deepEqual(await enrollments(), fixture.originalEnrollments, 'Original enrollments changed.'); result.originalEnrollmentsPreserved = true;
  unlinkSync(ledgerPath); result.fixtureCleaned = true;
}
try {
  if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledgerPath, 'utf8')); await cleanup(); }
  else {
    assert.ok(!existsSync(ledgerPath), 'Existing QA ledger requires cleanup before a new run.');
    const links = await checked(admin.from('course_prep_subjects').select('course_id,subject_id').eq('course_id', mapping.courseId), 'Native mapping lookup');
    assert.deepEqual(links, [{ course_id: mapping.courseId, subject_id: mapping.subjectId }]);
    const cards = await checked(admin.from('prep_flashcards').select('id').eq('subject_id', mapping.subjectId).is('user_id', null).order('id'), 'Native card lookup');
    assert.ok(cards.length > 0, 'No published Further Mathematics flashcards exist.'); result.publishedCards = cards.length;
    const snapshot = await admin.from('users').select('id,auth_user_id,email,username,role,admin_permissions,disabled_at', { count: 'exact' }).order('id').limit(2000);
    assert.ok(!snapshot.error && snapshot.count === snapshot.data.length, 'Original identity snapshot incomplete.');
    const suffix = randomBytes(6).toString('hex');
    fixture = { kind: 'focused-further-math-flashcard-qa', suffix, nonce: randomUUID(), email: `focused.qa.furthermath.${suffix}@example.com`, username: `qa_fm_${suffix}`, password: `FocusQA9!${randomBytes(24).toString('base64url')}`, originalProfiles: snapshot.data, originalEnrollments: await enrollments() };
    result.originalProfileCount = snapshot.count; result.originalEnrollmentCount = fixture.originalEnrollments.count; save();
    await checked(admin.from('auth_account_links').insert({ token: fixture.nonce, email: fixture.email, approved_role: 'student' }), 'Fixture handoff creation');
    fixture.nativeCreateAttempted = true; save();
    const created = await admin.auth.admin.createUser({ email: fixture.email, password: fixture.password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Further Math QA', username: fixture.username, account_link_token: fixture.nonce, focused_qa_nonce: fixture.nonce } });
    assert.ok(!created.error && created.data?.user?.id, 'Fixture Auth creation failed.'); fixture.authId = created.data.user.id; save();
    const verified = await validate(); assert.ok(verified.profile && verified.native, 'Fixture account did not link.');
    const signed = await student.auth.signInWithPassword({ email: fixture.email, password: fixture.password }); assert.ok(!signed.error && signed.data?.session, 'Fixture sign-in failed.');
    const readCards = () => checked(student.from('prep_flashcards').select('id').eq('subject_id', mapping.subjectId).is('user_id', null).order('id'), 'Student card read');
    await check('Unenrolled student cannot read Further Mathematics shared cards', async () => assert.deepEqual(await readCards(), []));
    await check('Student enrolls in the mapped course through native RLS', async () => { await checked(student.from('user_courses').insert({ user_id: fixture.authId, course_id: mapping.courseId }), 'Native enrollment'); });
    await check('Enrolled student can read the published Further Mathematics cards', async () => assert.deepEqual(await readCards(), cards));
    await check('Other subjects remain inaccessible', async () => {
      const all = await checked(student.from('prep_flashcards').select('id,subject_id').is('user_id', null), 'All shared card read');
      assert.equal(all.length, cards.length); assert.ok(all.every(row => row.subject_id === mapping.subjectId));
    });
    await check('Unenrollment immediately revokes Further Mathematics shared cards', async () => {
      await checked(student.from('user_courses').delete().eq('user_id', fixture.authId).eq('course_id', mapping.courseId), 'Native unenrollment');
      assert.deepEqual(await readCards(), []);
    });
  }
} catch (error) { result.error = error.message; process.exitCode = 1; }
finally {
  if (fixture && !result.fixtureCleaned) try { await cleanup(); } catch (error) { result.cleanupError = error.message; process.exitCode = 1; }
  writeFileSync(resultPath, JSON.stringify(result, null, 2)); console.log(JSON.stringify(result, null, 2));
}
