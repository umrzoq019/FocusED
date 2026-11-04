// Explicit, guarded native DATA-only QA. No Auth identity, provider call, payment
// or schema change is made. Interrupted runs retain an exact recovery ledger.
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

const args = process.argv.slice(2), mode = args[0];
if (args.length !== 1 || !['--run', '--cleanup'].includes(mode)) {
    console.log('Authorized native concurrency QA: node scripts/verify-premium-concurrency.mjs --run');
    console.log('Interrupted exact-fixture cleanup: node scripts/verify-premium-concurrency.mjs --cleanup');
    process.exit(0);
}
dotenv.config({ path: '.env.local', quiet: true });
const databaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(databaseURL).hostname, 'ibizdudgcrimzqmhzpui.supabase.co', 'Unexpected native QA database.');
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
assert.ok(key, 'The private service credential is unavailable.');
const admin = createClient(databaseURL, key, { auth: { persistSession: false, autoRefreshToken: false } });
const ledgerPath = '.codex-temp/premium-concurrency-ledger.json', reportPath = '.codex-temp/premium-concurrency-results.json';
mkdirSync('.codex-temp', { recursive: true });
const report = { project: 'ibizdudgcrimzqmhzpui', checkedAt: new Date().toISOString(), checks: [], fixtureCleaned: false, originalProfilesPreserved: false, providerCalls: 0, authIdentitiesCreated: 0 };
let fixture;
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');
const save = () => writeFileSync(ledgerPath, JSON.stringify(fixture, null, 2), { mode: 0o600 });
async function checked(query, message = 'A guarded premium native query failed.') { const result = await query; if (result.error) throw new Error(message + ' ' + (result.error.code || '')); return result.data; }
async function check(name, action) { await action(); report.checks.push({ name, passed: true }); console.log('PASS ' + name); }
async function snapshot() {
    const result = await admin.from('users').select('*', { count: 'exact' }).order('id').range(0, 1999);
    assert.ok(!result.error && result.count === result.data?.length, 'Original full-profile snapshot was incomplete.');
    return result.data;
}
function validateLedger() {
    assert.equal(fixture?.kind, 'focused-premium-concurrency-qa'); assert.equal(fixture.project, 'ibizdudgcrimzqmhzpui');
    assert.match(fixture.suffix, /^[a-f0-9]{12}$/); assert.match(fixture.nonce, /^[a-f0-9-]{36}$/);
    assert.ok(Number.isFinite(Date.parse(fixture.createdAt)) && Array.isArray(fixture.originalProfiles));
    assert.equal(digest(fixture.originalProfiles), fixture.originalDigest, 'Ledger original snapshot digest changed.');
    assert.equal(fixture.profiles.length, 2); assert.equal(new Set(fixture.profiles.map(row => row.id)).size, 2);
    for (const [index, row] of fixture.profiles.entries()) {
        const slot = index === 0 ? 'a' : 'b';
        assert.match(row.id, /^[a-f0-9-]{36}$/); assert.equal(row.email, `focused.qa.premium.race.${fixture.suffix}.${slot}@example.com`);
        assert.equal(row.username, `qa_pmr_${fixture.suffix}_${slot}`); assert.equal(row.bio, `focused-premium-race:${fixture.nonce}:${slot}`);
        assert.equal(row.first_name, 'FocusED'); assert.equal(row.surname, `Premium race QA ${fixture.nonce}`); assert.equal(row.role, 'student'); assert.equal(row.auth_user_id, null); assert.equal(row.is_premium, false);
        assert.ok(!fixture.originalProfiles.some(original => original.id === row.id || original.email === row.email || original.username === row.username), 'Fixture overlaps an original account.');
    }
    assert.equal(fixture.promo.code, `QARACE_${fixture.suffix.toUpperCase()}`); assert.equal(fixture.promo.kind, 'free_months');
    assert.equal(fixture.promo.amount, 1); assert.equal(fixture.promo.max_uses, 1); assert.equal(fixture.promo.plan_scope, 'both'); assert.equal(fixture.promo.enabled, true);
    assert.ok(Date.parse(fixture.promo.ends_at) > Date.parse(fixture.promo.starts_at));
}
async function validateFixtures() {
    validateLedger();
    for (const row of fixture.profiles) {
        const actual = await checked(admin.from('users').select('*').eq('id', row.id).maybeSingle());
        if (actual) { for (const [field, value] of Object.entries(row)) assert.deepEqual(actual[field], value, 'Exact fixture profile/nonce changed; cleanup refused.'); assert.equal(actual.disabled_at, null); }
    }
    const promo = await checked(admin.from('premium_promo_codes').select('*').eq('code', fixture.promo.code).maybeSingle());
    if (promo) for (const [field, value] of Object.entries(fixture.promo)) {
        if (field.endsWith('_at')) assert.equal(Date.parse(promo[field]), Date.parse(value), 'Exact fixture promotion dates changed.');
        else assert.equal(promo[field], value, 'Exact fixture promotion changed; cleanup refused.');
    }
    const ids = fixture.profiles.map(row => row.id);
    const orders = await checked(admin.from('premium_orders').select('*').in('user_id', ids));
    assert.ok(orders.every(row => row.promo_code === fixture.promo.code && row.note === `Premium race QA ${fixture.nonce}` && row.plan === 'monthly' && row.status === 'approved' && row.due_uzs === 0 && row.decided_by == null), 'Unexpected fixture order; cleanup refused.');
    const redemptions = await checked(admin.from('premium_redemptions').select('*').or(`code.eq.${fixture.promo.code},user_id.in.(${ids.join(',')})`));
    assert.ok(redemptions.every(row => ids.includes(row.user_id) && row.code === fixture.promo.code && orders.some(order => order.id === row.order_id && order.user_id === row.user_id)), 'Unexpected redemption shares a fixture identifier; cleanup refused.');
    const usage = await checked(admin.from('assessment_usage').select('*').in('user_id', ids));
    assert.ok(usage.every(row => row.feature === 'creator' && row.saved_exam_id == null && Date.parse(row.created_at) >= Date.parse(fixture.createdAt) - 5000), 'Unexpected fixture assessment usage; cleanup refused.');
    return { ids, orders, redemptions, usage };
}
async function preserveOriginals() {
    const after = await snapshot(), ids = new Set(fixture.profiles.map(row => row.id));
    const originals = after.filter(row => !ids.has(row.id));
    assert.equal(digest(originals), fixture.originalDigest, 'An original full profile changed or an unrelated account appeared.');
    report.originalProfileCount = originals.length; report.originalDigestBefore = fixture.originalDigest; report.originalDigestAfter = digest(originals); report.originalProfilesPreserved = true;
    const config = await checked(admin.from('premium_plan_config').select('*').eq('id', true).single());
    assert.deepEqual(config, fixture.originalConfig, 'Administrator plan configuration changed.');
}
async function guardNoOtherOwnedData(id) {
    const scopes = [['user_credits','user_id'], ['user_courses','user_id'], ['tutor_conversations','user_id'], ['exams','user_id'], ['account_deletion_requests','profile_id'], ['auth_account_links','profile_id'], ['classes','teacher_id'], ['class_students','user_id'], ['class_teachers','user_id'], ['student_papers','student_id'], ['courses','teacher_id'], ['user_notes','user_id'], ['uni_journeys','user_id'], ['mistake_logs','user_id'], ['study_sessions','user_id'], ['prep_flashcards','user_id'], ['flashcard_progress','user_id'], ['conversation_preferences','user_id'], ['bin','owner_id'], ['contact_requests','user_id'], ['community_requests','requester_id'], ['community_memberships','user_id'], ['community_group_members','user_id'], ['community_publishers','user_id'], ['community_profiles','user_id'], ['applicant_workspaces','user_id'], ['uni_posts','author_id'], ['post_comments','author_id'], ['community_messages','author_id'], ['community_notices','author_id'], ['community_spaces','creator_id'], ['community_groups','owner_id']];
    for (const [table, column] of scopes) {
        const result = await admin.from(table).select('*', { count: 'exact', head: true }).eq(column, id);
        assert.ok(!result.error && result.count === 0, `Unexpected ${table} fixture ownership; cleanup refused.`);
    }
    for (const [table, columns] of [['messages',['from_id','to_id']], ['parent_student_links',['parent_id','student_id']]]) {
        const result = await admin.from(table).select('*', { count: 'exact', head: true }).or(columns.map(column => `${column}.eq.${id}`).join(','));
        assert.ok(!result.error && result.count === 0, `Unexpected ${table} fixture relationship; cleanup refused.`);
    }
}
async function cleanup() {
    const { ids } = await validateFixtures();
    // Verify all exact ownership/nonce and unrelated-data guards before deleting.
    for (const id of ids) await guardNoOtherOwnedData(id);
    for (const row of fixture.profiles) {
        await checked(admin.from('premium_redemptions').delete().eq('user_id', row.id).eq('code', fixture.promo.code));
        await checked(admin.from('premium_orders').delete().eq('user_id', row.id).eq('promo_code', fixture.promo.code).eq('note', `Premium race QA ${fixture.nonce}`));
        await checked(admin.from('premium_memberships').delete().eq('user_id', row.id));
        await checked(admin.from('assessment_usage').delete().eq('user_id', row.id).eq('feature', 'creator'));
    }
    await checked(admin.from('premium_promo_codes').delete().eq('code', fixture.promo.code).eq('kind', 'free_months').eq('amount', 1).eq('max_uses', 1));
    for (const row of fixture.profiles) await checked(admin.from('users').delete().eq('id', row.id).eq('email', row.email).eq('username', row.username).eq('bio', row.bio).eq('role', 'student').is('auth_user_id', null).eq('is_premium', false));
    for (const [table, column] of [['users','id'], ['assessment_usage','user_id'], ['premium_memberships','user_id'], ['premium_orders','user_id'], ['premium_redemptions','user_id']]) assert.deepEqual(await checked(admin.from(table).select(column).in(column, ids)), [], `Residual ${table} fixture data.`);
    assert.deepEqual(await checked(admin.from('premium_promo_codes').select('code').eq('code', fixture.promo.code)), []);
    await preserveOriginals(); unlinkSync(ledgerPath); report.fixtureCleaned = true;
}
async function run() {
    assert.equal(existsSync(ledgerPath), false, 'A native premium concurrency ledger remains; use --cleanup first.');
    const originalProfiles = await snapshot(), originalConfig = await checked(admin.from('premium_plan_config').select('*').eq('id', true).single());
    assert.equal(originalConfig.settings.free_creator, 5, 'This contract check expects the configured five free creator slots; it will not edit settings.');
    const suffix = randomBytes(6).toString('hex'), nonce = randomUUID(), createdAt = new Date().toISOString();
    fixture = { kind: 'focused-premium-concurrency-qa', project: 'ibizdudgcrimzqmhzpui', suffix, nonce, createdAt, originalProfiles, originalDigest: digest(originalProfiles), originalConfig,
        profiles: ['a', 'b'].map(slot => ({ id: randomUUID(), first_name: 'FocusED', surname: `Premium race QA ${nonce}`, username: `qa_pmr_${suffix}_${slot}`, email: `focused.qa.premium.race.${suffix}.${slot}@example.com`, role: 'student', auth_user_id: null, is_premium: false, bio: `focused-premium-race:${nonce}:${slot}` })),
        promo: { code: `QARACE_${suffix.toUpperCase()}`, kind: 'free_months', amount: 1, max_uses: 1, plan_scope: 'both', enabled: true, starts_at: new Date(Date.now() - 60000).toISOString(), ends_at: new Date(Date.now() + 3600000).toISOString() }, receipts: [] };
    validateLedger(); save(); // Persist exact IDs, markers and originals before inserts.
    await checked(admin.from('users').insert(fixture.profiles), 'Disposable profile-only insertion failed.');
    await checked(admin.from('premium_promo_codes').insert(fixture.promo), 'Exact nonce promotion insertion failed.');
    await validateFixtures();
    const profile = fixture.profiles[0].id;
    await check('Eight simultaneous creator reservations allow exactly five and refuse three', async () => {
        const results = await Promise.all(Array.from({ length: 8 }, () => admin.rpc('focused_reserve_assessment', { profile_id: profile, feature_name: 'creator' })));
        assert.ok(results.every(result => !result.error), 'A reservation RPC failed instead of returning its quota result.');
        const granted = results.filter(result => result.data?.success), refused = results.filter(result => result.data?.success === false);
        assert.equal(granted.length, 5); assert.equal(refused.length, 3);
        fixture.receipts = granted.map(result => result.data.receipt); save(); report.reservationRace = { calls: 8, granted: 5, refused: 3 };
    });
    await check('Two simultaneous completions finalize one receipt exactly once', async () => {
        const results = await Promise.all(Array.from({ length: 2 }, () => admin.rpc('focused_finish_assessment', { profile_id: profile, receipt_id: fixture.receipts[0], succeeded: true })));
        assert.ok(results.every(result => !result.error)); assert.equal(results.filter(result => result.data?.success).length, 1); assert.equal(results.filter(result => result.data?.success === false).length, 1);
    });
    await check('Cancellation frees exactly one slot and a second replacement is refused', async () => {
        assert.equal((await checked(admin.rpc('focused_finish_assessment', { profile_id: profile, receipt_id: fixture.receipts[1], succeeded: false }))).success, true);
        const replacement = await checked(admin.rpc('focused_reserve_assessment', { profile_id: profile, feature_name: 'creator' })); assert.equal(replacement.success, true); fixture.receipts.push(replacement.receipt); save();
        assert.equal((await checked(admin.rpc('focused_reserve_assessment', { profile_id: profile, feature_name: 'creator' }))).success, false);
        assert.equal((await checked(admin.rpc('focused_finish_assessment', { profile_id: profile, receipt_id: replacement.receipt, succeeded: true }))).success, true);
        for (const receipt of fixture.receipts.slice(2, 5)) await checked(admin.rpc('focused_finish_assessment', { profile_id: profile, receipt_id: receipt, succeeded: false }));
        const status = await checked(admin.rpc('focused_membership_status', { profile_id: profile })); assert.equal(status.usage.creator, 2); assert.equal(status.usage.checker || 0, 0);
    });
    await check('Two accounts racing a one-user free code create one grant and one refusal', async () => {
        const results = await Promise.all(fixture.profiles.map(row => admin.rpc('focused_create_order', { profile_id: row.id, selected_plan: 'monthly', promo: fixture.promo.code, customer_note: `Premium race QA ${fixture.nonce}`, free_only: true })));
        assert.equal(results.filter(result => !result.error && result.data?.success && result.data.status === 'approved').length, 1);
        assert.equal(results.filter(result => result.error).length, 1);
        const owned = await validateFixtures(); assert.equal(owned.orders.length, 1); assert.equal(owned.redemptions.length, 1);
        const promo = await checked(admin.from('premium_promo_codes').select('used_count').eq('code', fixture.promo.code).single()); assert.equal(promo.used_count, 1);
        const memberships = await checked(admin.from('premium_memberships').select('*').in('user_id', owned.ids)); assert.equal(memberships.length, 1); assert.ok(Date.parse(memberships[0].expires_at) > Date.now());
        report.promotionRace = { calls: 2, grants: 1, refusals: 1 };
    });
    await check('All original full profiles and administrator plan configuration remain unchanged', preserveOriginals);
}
let failure;
try {
    if (mode === '--cleanup') { fixture = JSON.parse(readFileSync(ledgerPath, 'utf8')); await cleanup(); }
    else { try { await run(); } catch (error) { failure = error; } finally { if (fixture && existsSync(ledgerPath)) try { await cleanup(); } catch (error) { failure ||= error; report.cleanupError = error.message; } } }
} catch (error) { failure = error; }
if (failure) { report.failure = failure.message; process.exitCode = 1; }
report.ledgerRemains = existsSync(ledgerPath); writeFileSync(reportPath, JSON.stringify(report, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ passed: report.checks.length, originalProfiles: report.originalProfileCount, originalProfilesPreserved: report.originalProfilesPreserved, fixtureCleaned: report.fixtureCleaned, ledgerRemains: report.ledgerRemains, providerCalls: 0, authIdentitiesCreated: 0, report: reportPath, ...(report.failure ? { failure: report.failure } : {}), ...(report.cleanupError ? { cleanupError: report.cleanupError } : {}) }, null, 2));
