import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { universityJourneyPayload, roadmapChecklist, toggleRoadmapTask } from '../app/lib/university-journey.mjs';

// Requires tracked disposable identities from setup-qa-accounts.mjs. Never
// exercises an original member's profile or university application record.
dotenv.config({ path: '.env.local', quiet: true });
const accounts = JSON.parse(readFileSync('.codex-temp/qa-accounts.json', 'utf8'));
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
assert.equal(new URL(url).hostname, 'ibizdudgcrimzqmhzpui.supabase.co');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const ownerClient = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const otherClient = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const guest = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const report = [];
let fixtureOwner;
async function must(query) { const result = await query; if (result.error) throw new Error(`Cloud query failed (${result.error.code}).`); return result.data; }
async function test(name, action) { await action(); report.push({ name, pass: true }); console.log('PASS ' + name); }
const camel = row => Object.fromEntries(Object.entries(row).map(([key, value]) => [key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
try {
    for (const [client, role] of [[ownerClient, 'student'], [otherClient, 'teacher']]) {
        const account = accounts[role];
        assert.match(account.email, /^focused\.qa\.(student|teacher)\.[a-z0-9]+@example\.com$/);
        const profile = await must(service.from('users').select('id,email,auth_user_id,role').eq('id', account.profileId).single());
        assert.equal(profile.email, account.email);
        assert.equal(profile.auth_user_id, account.authUserId);
        assert.equal(profile.role, role);
        const { error } = await client.auth.signInWithPassword({ email: account.email, password: account.password });
        if (error) throw new Error('Disposable native sign-in failed.');
    }
    const owner = accounts.student.profileId;
    // Refuse to replace another developer's existing fixture.
    const prior = await must(ownerClient.from('uni_journeys').select('user_id').eq('user_id', owner));
    assert.equal(prior.length, 0, 'This disposable identity already has a journey.');
    fixtureOwner = owner;
    const draft = { majors: ['QA engineering'], testScores: [{ test: 'SAT', score: '1510', date: '2026-09' }, { test: 'IELTS', score: '7.5', date: '2026-08' }], safetyUnis: [{ name: 'Disposable target', status: 'Planned' }], aiRecommendations: 'QA roadmap\n- [ ] Review requirements\n- Prepare a draft application' };
    let saved;
    await test('Native learner upsert confirms both test scores and their dates', async () => {
        saved = await must(ownerClient.from('uni_journeys').upsert(universityJourneyPayload(draft, owner), { onConflict: 'user_id' }).select().single());
        assert.deepEqual(saved.test_scores, draft.testScores);
        assert.equal(saved.user_id, owner);
    });
    await test('Separate cloud read retains scores and target status', async () => {
        const reloaded = await must(ownerClient.from('uni_journeys').select().eq('user_id', owner).single());
        assert.deepEqual(reloaded.test_scores, draft.testScores);
        assert.deepEqual(reloaded.safety_unis, draft.safetyUnis);
    });
    await test('Completed roadmap tasks persist in the existing text field', async () => {
        const updated = { ...camel(saved), aiRecommendations: toggleRoadmapTask(saved.ai_recommendations, 1) };
        saved = await must(ownerClient.from('uni_journeys').upsert(universityJourneyPayload(updated, owner), { onConflict: 'user_id' }).select().single());
        const reloaded = await must(ownerClient.from('uni_journeys').select().eq('user_id', owner).single());
        assert.equal(roadmapChecklist(reloaded.ai_recommendations)[0].done, true);
        assert.deepEqual(reloaded.test_scores, draft.testScores);
    });
    await test('Unrelated native teacher cannot read the learner plan', async () => {
        const hidden = await must(otherClient.from('uni_journeys').select().eq('user_id', owner));
        assert.equal(hidden.length, 0);
    });
    await test('Forged ownership is rejected and the learner plan stays intact', async () => {
        const forged = await otherClient.from('uni_journeys').upsert(universityJourneyPayload({ majors: ['Forged'] }, owner), { onConflict: 'user_id' }).select().single();
        assert.ok(forged.error);
        const retained = await must(ownerClient.from('uni_journeys').select().eq('user_id', owner).single());
        assert.deepEqual(retained.test_scores, draft.testScores);
        assert.deepEqual(retained.majors, draft.majors);
    });
    await test('Anonymous client cannot read private plans', async () => {
        const anonymous = await guest.from('uni_journeys').select().eq('user_id', owner);
        assert.ok(anonymous.error || anonymous.data?.length === 0);
    });
    await test('Removing a score retains the other score and checklist completion', async () => {
        const updated = { ...camel(saved), testScores: [draft.testScores[1]] };
        const result = await must(ownerClient.from('uni_journeys').upsert(universityJourneyPayload(updated, owner), { onConflict: 'user_id' }).select().single());
        assert.deepEqual(result.test_scores, [draft.testScores[1]]);
        assert.equal(roadmapChecklist(result.ai_recommendations)[0].done, true);
    });
} catch (error) {
    report.push({ name: 'Native university plan verification completed', pass: false, error: error.message });
} finally {
    if (fixtureOwner) {
        try {
            await must(service.from('uni_journeys').delete().eq('user_id', fixtureOwner));
            const remaining = await must(service.from('uni_journeys').select('user_id').eq('user_id', fixtureOwner));
            assert.equal(remaining.length, 0);
            report.push({ name: 'Exact disposable journey removed', pass: true });
        } catch (error) { report.push({ name: 'Exact disposable journey removed', pass: false, error: error.message }); }
    }
    await Promise.all([ownerClient.auth.signOut(), otherClient.auth.signOut()]);
    writeFileSync('.codex-temp/university-journey-native-results.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: report.filter(item => item.pass).length, total: report.length, failures: report.filter(item => !item.pass) }, null, 2));
    if (report.some(item => !item.pass)) process.exitCode = 1;
}
