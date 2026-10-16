import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync, unlinkSync } from 'node:fs';

dotenv.config({ path: '.env.local', quiet: true });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (!url || new URL(url).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) throw new Error('The guarded project connection is unavailable.');
const ledgerPath = '.codex-temp/messaging-course-qa-ledger.json';
const reportPath = '.codex-temp/messaging-course-native-results.json';
if (existsSync(ledgerPath)) throw new Error('An earlier messaging fixture ledger needs cleanup before another run.');
mkdirSync('.codex-temp', { recursive: true });
const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const suffix = Date.now().toString(36) + randomBytes(2).toString('hex');
const accounts = [], fixtureRows = { messageId: 'qa_msg_' + suffix, cardId: 'qa_card_' + suffix, filePath: null };
const results = [], cleanup = [];
const must = async (query, label) => { const result = await query; if (result.error) throw new Error(label + ' failed (' + (result.error.code || result.error.status || 'service error') + ').'); return result.data; };
const record = (label, passed) => { results.push({ label, passed: Boolean(passed) }); if (!passed) throw new Error(label + ' failed.'); };
const saveLedger = () => writeFileSync(ledgerPath, JSON.stringify({ kind: 'focused-messaging-course-native', project: 'ibizdudgcrimzqmhzpui', suffix, accounts: accounts.map(({ client, ...account }) => account), fixtureRows }, null, 2), { mode: 0o600 });
const fingerprint = rows => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const originalProfiles = async () => {
    const rows = await must(admin.from('users').select('id,auth_user_id,username,email,role,admin_permissions,disabled_at').order('id'), 'Original profile snapshot');
    return rows.filter(row => !/^focused\.qa\./i.test(row.email || ''));
};
const originalBefore = fingerprint(await originalProfiles());
let failed = null;
try {
    const mapped = await must(admin.from('course_prep_subjects').select('course_id,subject_id').eq('course_id', '555ab8da-f8fd-8fcc-8372-78d899aa537d').single(), 'Mapped SAT course');
    const unrelated = await must(admin.from('course_prep_subjects').select('subject_id').neq('subject_id', mapped.subject_id).limit(1), 'Unrelated course map');
    const unrelatedCards = unrelated.length ? await must(admin.from('prep_flashcards').select('id').is('user_id', null).eq('subject_id', unrelated[0].subject_id).limit(1), 'Unrelated shared card') : [];
    record('A real mapped course and unrelated published card are present', Boolean(mapped && unrelatedCards.length));
    for (const name of ['sender', 'recipient', 'outsider']) {
        const email = 'focused.qa.student.msg' + suffix + '.' + name + '@example.com';
        const password = 'FocusQA9!' + randomBytes(24).toString('base64url');
        const token = randomUUID();
        const account = { name, email, token, authUserId: null, profileId: null };
        accounts.push(account); saveLedger();
        await must(admin.from('auth_account_links').insert({ token, email, approved_role: 'student' }), 'Fixture role handoff');
        const created = await must(admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { first_name: 'FocusED', surname: 'Messaging QA', username: 'qm_' + suffix.slice(-12) + '_' + name[0], account_link_token: token } }), 'Confirmed disposable account');
        account.authUserId = created.user.id; saveLedger();
        const profile = await must(admin.from('users').select('id,auth_user_id,email,role').eq('auth_user_id', created.user.id).single(), 'Fixture profile');
        if (profile.email !== email || profile.role !== 'student' || profile.auth_user_id !== account.authUserId) throw new Error('Fixture identity guard failed.');
        account.profileId = profile.id; saveLedger();
        account.client = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
        const session = await must(account.client.auth.signInWithPassword({ email, password }), 'Fixture sign-in');
        if (session.user.id !== account.authUserId) throw new Error('Fixture native session guard failed.');
    }
    const [sender, recipient, outsider] = accounts;
    const beforeCards = await must(sender.client.from('prep_flashcards').select('id').is('user_id', null), 'Unenrolled shared cards');
    record('Unenrolled member cannot read any shared cards', beforeCards.length === 0);
    await must(sender.client.from('prep_flashcards').insert({ id: fixtureRows.cardId, user_id: sender.profileId, unit_id: null, subject_id: null, front: 'Disposable personal prompt', back: 'Disposable personal answer' }), 'Personal fixture card');
    const personal = await must(sender.client.from('prep_flashcards').select('id').eq('id', fixtureRows.cardId), 'Personal card read');
    const otherPersonal = await must(recipient.client.from('prep_flashcards').select('id').eq('id', fixtureRows.cardId), 'Other member personal card read');
    record('Personal cards stay available only to their owner', personal.length === 1 && otherPersonal.length === 0);
    await must(sender.client.from('user_courses').insert({ user_id: sender.profileId, course_id: mapped.course_id }), 'Own course enrollment');
    const enrolled = await must(sender.client.from('prep_flashcards').select('id,subject_id').is('user_id', null), 'Enrolled shared cards');
    record('Enrollment unlocks only the mapped course subject', enrolled.length > 0 && enrolled.every(card => card.subject_id === mapped.subject_id));
    const unrelatedRead = await must(sender.client.from('prep_flashcards').select('id').eq('id', unrelatedCards[0].id), 'Foreign course card read');
    record('A forged card identifier cannot reveal another course deck', unrelatedRead.length === 0);
    await must(sender.client.from('flashcard_progress').upsert({ user_id: sender.profileId, flashcard_id: enrolled[0].id, status: 'good' }, { onConflict: 'user_id,flashcard_id' }), 'Enrolled card rating');
    await must(sender.client.from('user_courses').delete().eq('user_id', sender.profileId).eq('course_id', mapped.course_id), 'Own course unenrollment');
    const left = await must(sender.client.from('prep_flashcards').select('id').eq('id', enrolled[0].id), 'Former course card read');
    record('Leaving the course immediately revokes shared deck access', left.length === 0);
    const invalidRating = await sender.client.from('flashcard_progress').upsert({ user_id: sender.profileId, flashcard_id: enrolled[0].id, status: 'mastered' }, { onConflict: 'user_id,flashcard_id' });
    record('A former enrollee cannot keep rating protected cards', Boolean(invalidRating.error));
    const directory = await must(sender.client.rpc('user_directory'), 'Scoped native member directory');
    record('Native ordinary-member directory exposes only the caller', directory.length === 1 && directory[0].id === sender.profileId && !('email' in directory[0]));
    await must(sender.client.from('conversation_preferences').upsert({ user_id: sender.profileId, conversation_id: recipient.profileId, hidden_through: new Date().toISOString() }), 'Own conversation removal preference');
    const hidden = await must(sender.client.from('conversation_preferences').select('conversation_id'), 'Own preferences read');
    const foreignHidden = await must(recipient.client.from('conversation_preferences').select('conversation_id').eq('user_id', sender.profileId), 'Other preferences read');
    const spoofHidden = await recipient.client.from('conversation_preferences').upsert({ user_id: sender.profileId, conversation_id: outsider.profileId, hidden_through: new Date().toISOString() });
    record('Conversation removal preferences are private and owner-writable', hidden.length === 1 && foreignHidden.length === 0 && Boolean(spoofHidden.error));
    fixtureRows.filePath = sender.profileId + '/messages/qa_' + suffix + '.pdf'; saveLedger();
    const document = Buffer.from('%PDF-1.4\nFocusED disposable messaging QA\n%%EOF\n');
    await must(sender.client.storage.from('attachments').upload(fixtureRows.filePath, document, { contentType: 'application/pdf', upsert: false }), 'Private message file upload');
    const recipientBefore = await recipient.client.storage.from('attachments').createSignedUrl(fixtureRows.filePath, 60);
    record('A future recipient cannot open an unshared private upload', Boolean(recipientBefore.error));
    const attachment = { bucket: 'attachments', path: fixtureRows.filePath, name: 'Disposable-QA.pdf', size: document.length, type: 'application/pdf' };
    await must(sender.client.from('messages').insert({ id: fixtureRows.messageId, from_id: sender.profileId, to_id: recipient.profileId, from_name: 'FocusED Messaging QA', from_avatar: '', text: 'Disposable attachment verification', is_group: false, timestamp: new Date().toISOString(), attachments: [attachment] }), 'Native direct message with attachment');
    const recipientMessages = await must(recipient.client.from('messages').select('id,attachments').eq('id', fixtureRows.messageId), 'Recipient message read');
    const outsiderMessages = await must(outsider.client.from('messages').select('id').eq('id', fixtureRows.messageId), 'Outsider message read');
    record('Direct message metadata is visible only to its participants', recipientMessages.length === 1 && recipientMessages[0].attachments[0].path === fixtureRows.filePath && outsiderMessages.length === 0);
    const senderFile = await sender.client.storage.from('attachments').createSignedUrl(fixtureRows.filePath, 60);
    const recipientFile = await recipient.client.storage.from('attachments').createSignedUrl(fixtureRows.filePath, 60);
    const outsiderFile = await outsider.client.storage.from('attachments').createSignedUrl(fixtureRows.filePath, 60);
    record('Sender and recipient can open the file; an outsider cannot', Boolean(senderFile.data?.signedUrl && recipientFile.data?.signedUrl && outsiderFile.error));
    const spoofReference = await outsider.client.from('messages').insert({ id: 'qa_spoof_' + suffix, from_id: outsider.profileId, to_id: recipient.profileId, from_name: 'QA', text: 'Invalid foreign reference', is_group: false, attachments: [attachment] });
    record('An outsider cannot republish someone else’s attachment path', Boolean(spoofReference.error));
    const edited = await must(sender.client.from('messages').update({ text: 'Disposable edited attachment verification', edited: true }).eq('id', fixtureRows.messageId).select('id'), 'Author edit');
    const recipientEdit = await recipient.client.from('messages').update({ text: 'Forbidden recipient edit' }).eq('id', fixtureRows.messageId).select('id');
    record('Author can edit; recipient cannot alter the author’s message', edited.length === 1 && Boolean(recipientEdit.error || !recipientEdit.data?.length));
    await must(sender.client.from('conversation_preferences').delete().eq('user_id', sender.profileId), 'Own conversation restore');
    const retained = await must(recipient.client.from('messages').select('id').eq('id', fixtureRows.messageId), 'Recipient history retained');
    record('Removing or restoring a chat never erases the recipient’s message history', retained.length === 1);
    const removed = await must(sender.client.from('messages').delete().eq('id', fixtureRows.messageId).select('id'), 'Author message delete');
    record('Author can delete their own message', removed.length === 1);
} catch (error) {
    failed = error.message;
} finally {
    for (const account of accounts) {
        try {
            if (!/^focused\.qa\.student\.msg[a-z0-9]+\.(sender|recipient|outsider)@example\.com$/.test(account.email)) throw new Error('Fixture email guard rejected cleanup.');
            if (account.client) await account.client.auth.signOut({ scope: 'local' });
            if (account.authUserId) {
                const profile = await must(admin.from('users').select('id,email,auth_user_id').eq('auth_user_id', account.authUserId).maybeSingle(), 'Cleanup identity read');
                if (!profile || profile.id !== account.profileId || profile.email !== account.email || profile.auth_user_id !== account.authUserId) throw new Error('Fixture identity guard rejected cleanup.');
                const related = await must(admin.from('messages').select('id,from_id,to_id,is_group').or('from_id.eq.' + profile.id + ',to_id.eq.' + profile.id), 'Cleanup message guard');
                const trackedIds = new Set(accounts.map(item => item.profileId).filter(Boolean));
                if (related.some(message => message.is_group || !trackedIds.has(message.from_id) || !trackedIds.has(message.to_id))) throw new Error('Unexpected non-fixture participant prevents cleanup.');
                for (const message of related) await must(admin.from('messages').delete().eq('id', message.id), 'Tracked message cleanup');
                if (account.name === 'sender' && fixtureRows.filePath) await must(admin.storage.from('attachments').remove([fixtureRows.filePath]), 'Tracked file cleanup');
                for (const table of ['conversation_preferences', 'flashcard_progress', 'user_courses', 'user_credits']) await must(admin.from(table).delete().eq('user_id', profile.id), 'Owned ' + table + ' cleanup');
                await must(admin.from('prep_flashcards').delete().eq('user_id', profile.id), 'Owned personal-card cleanup');
                await must(admin.from('users').delete().eq('id', profile.id).eq('auth_user_id', account.authUserId), 'Fixture profile cleanup');
                await must(admin.auth.admin.deleteUser(account.authUserId), 'Fixture Auth cleanup');
            }
            await must(admin.from('auth_account_links').delete().eq('token', account.token).eq('email', account.email), 'Fixture handoff cleanup');
            cleanup.push({ name: account.name, passed: true });
        } catch (error) { cleanup.push({ name: account.name, passed: false, error: error.message }); }
    }
    const originalAfter = fingerprint(await originalProfiles());
    const originalsPreserved = originalBefore === originalAfter;
    const cleanupComplete = cleanup.length === accounts.length && cleanup.every(item => item.passed);
    if (cleanupComplete && existsSync(ledgerPath)) unlinkSync(ledgerPath);
    const report = { at: new Date().toISOString(), project: 'ibizdudgcrimzqmhzpui', passed: !failed && originalsPreserved && cleanupComplete, results, cleanup, originalsPreserved, failure: failed };
    writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ passed: report.passed, checks: results.length, passedChecks: results.filter(item => item.passed).length, originalsPreserved, cleanupComplete, reportPath, failure: failed }));
    if (!report.passed) process.exitCode = 1;
}
