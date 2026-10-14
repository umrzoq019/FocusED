import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
dotenv.config({ path: '.env.local', quiet: true });
const accounts = JSON.parse(readFileSync('.codex-temp/qa-accounts.json', 'utf8'));
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, options);
const first = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const second = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const anon = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
const report = [], cardIds = ['own', 'other', 'shared'].map(key => `qa_flash_${key}_${randomUUID()}`);
let sessionId;
const check = (name, pass) => report.push({ name, pass });
async function must(query, label) { const result = await query; if (result.error) throw new Error(`${label} failed (${result.error.code}).`); return result.data; }
try {
    for (const [client, key] of [[first, 'student'], [second, 'security']]) {
        const { error } = await client.auth.signInWithPassword({ email: accounts[key].email, password: accounts[key].password });
        if (error) throw new Error('Disposable native sign-in failed.');
    }
    const owner = accounts.student.profileId, other = accounts.security.profileId;
    await must(first.from('prep_flashcards').insert({ id: cardIds[0], user_id: owner, unit_id: null, subject_id: null, front: 'Disposable personal question', back: 'Personal answer' }), 'Personal card insert');
    await must(second.from('prep_flashcards').insert({ id: cardIds[1], user_id: other, front: 'Disposable other question', back: 'Other answer' }), 'Other private card fixture');
    await must(service.from('prep_flashcards').insert({ id: cardIds[2], user_id: null, front: 'Disposable shared question', back: 'Shared answer' }), 'Shared card fixture');
    const own = await must(first.from('prep_flashcards').select('id,unit_id,subject_id').eq('id', cardIds[0]).single(), 'Personal card reload');
    check('Personal card persists without fabricated curriculum IDs', own.unit_id === null && own.subject_id === null);
    const rating = { user_id: owner, flashcard_id: cardIds[2], status: 'mastered' };
    await must(first.from('flashcard_progress').upsert(rating, { onConflict: 'user_id,flashcard_id' }), 'Shared card rating');
    const reloaded = await must(first.from('flashcard_progress').select('status,updated_at').eq('user_id', owner).eq('flashcard_id', cardIds[2]).single(), 'Rating reload');
    check('Shared card rating persists privately with timestamp', reloaded.status === 'mastered' && Boolean(reloaded.updated_at));
    const hidden = await must(second.from('flashcard_progress').select('user_id').eq('user_id', owner), 'Other-user visibility');
    check('Other learner cannot read first learner ratings', hidden.length === 0);
    await must(second.from('flashcard_progress').insert({ user_id: other, flashcard_id: cardIds[2], status: 'good' }), 'Independent rating');
    await must(first.from('flashcard_progress').upsert({ ...rating, status: 'notSure', updated_at: new Date().toISOString() }, { onConflict: 'user_id,flashcard_id' }), 'Rating update');
    const updated = await must(first.from('flashcard_progress').select('status').eq('flashcard_id', cardIds[2]).single(), 'Updated rating reload');
    check('Native owner can change previously saved rating', updated.status === 'notSure');
    const otherRating = await must(second.from('flashcard_progress').select('status').eq('flashcard_id', cardIds[2]).single(), 'Independent reload');
    check('Shared-card ratings are independent per learner', otherRating.status === 'good');
    const forged = await first.from('flashcard_progress').insert({ user_id: other, flashcard_id: cardIds[0], status: 'mastered' });
    check('Forged progress owner is rejected', forged.error?.code === '42501');
    const inaccessible = await first.from('flashcard_progress').insert({ user_id: owner, flashcard_id: cardIds[1], status: 'mastered' });
    check('Progress cannot refer to another learner private card', inaccessible.error?.code === '42501');
    const badStatus = await first.from('flashcard_progress').upsert({ ...rating, status: 'perfect' }, { onConflict: 'user_id,flashcard_id' });
    check('Unknown mastery status is rejected', badStatus.error?.code === '23514');
    const anonymous = await anon.from('flashcard_progress').select('*');
    check('Anonymous client cannot access private ratings', Boolean(anonymous.error) || anonymous.data?.length === 0);
    await must(first.from('flashcard_progress').delete().eq('user_id', owner), 'Owner reset');
    const empty = await must(first.from('flashcard_progress').select('flashcard_id').eq('user_id', owner), 'Reset reload');
    const retained = await must(second.from('flashcard_progress').select('status').eq('flashcard_id', cardIds[2]).single(), 'Other reset isolation');
    check('Deck reset persists and preserves other learner ratings', empty.length === 0 && retained.status === 'good');
    const session = await must(first.from('study_sessions').insert({ user_id: owner, type: 'pomodoro', minutes: 25, questions_count: 0, notes: ['Disposable learner progress verification'] }).select('id,minutes').single(), 'Study session save');
    sessionId = session.id;
    const savedSession = await must(first.from('study_sessions').select('id,minutes').eq('id', sessionId).single(), 'Study session reload');
    check('Study session is confirmed by native cloud save and reload', savedSession.minutes === 25);
    await must(service.from('prep_flashcards').delete().eq('id', cardIds[2]), 'Shared card cascade');
    const cascaded = await must(second.from('flashcard_progress').select('flashcard_id').eq('flashcard_id', cardIds[2]), 'Cascade verification');
    check('Deleted flashcard cascades personal rating rows', cascaded.length === 0);
} catch (error) {
    report.push({ name: 'Native learner progress verification completed', pass: false, error: error.message });
} finally {
    if (sessionId) await service.from('study_sessions').delete().eq('id', sessionId);
    await service.from('prep_flashcards').delete().in('id', cardIds);
    writeFileSync('.codex-temp/learner-progress-results.json', JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: report.filter(item => item.pass).length, total: report.length, failures: report.filter(item => !item.pass) }, null, 2));
}
if (report.some(item => !item.pass)) process.exitCode = 1;
