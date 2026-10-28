import { createClient } from '@supabase/supabase-js';
import { AuthError } from './serverAuth';
const BUCKETS = ['avatars','papers','essays','course_materials','prep_materials','prep','attachments','mark_schemes','applicant_records'];

export async function removeAccountStorage(admin, ownerIds) {
    for (const owner of new Set(ownerIds)) {
        if (!/^[a-zA-Z0-9_-]{1,200}$/.test(owner)) throw new AuthError('The account storage identity is invalid.', 503);
        for (const bucket of BUCKETS) {
            const files = [];
            async function collect(folder, depth = 0) {
                if (depth > 20) throw new AuthError('Account files need administrator cleanup.', 503);
                for (let offset = 0; ; offset += 1000) {
                    const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } });
                    if (error) throw new AuthError('Account files could not be checked. Please retry.', 503);
                    for (const item of data || []) {
                        if (!item.name || /[/\\]/.test(item.name) || ['.', '..'].includes(item.name)) throw new AuthError('An account file path could not be safely verified.', 503);
                        const path = folder + '/' + item.name;
                        if (!path.startsWith(owner + '/')) throw new AuthError('Account file ownership could not be verified.', 503);
                        if (item.id) files.push(path); else await collect(path, depth + 1);
                    }
                    if ((data || []).length < 1000) break;
                }
            }
            await collect(owner);
            for (let offset = 0; offset < files.length; offset += 100) {
                const { error } = await admin.storage.from(bucket).remove(files.slice(offset, offset + 100));
                if (error) throw new AuthError('Private file removal could not finish. Please retry account deletion.', 503);
            }
        }
    }
}

export async function deleteOwnAccount(auth, password, confirmation, createAuthClient = createClient) {
    if (auth.profile.is_primary_admin === true) throw new AuthError('The primary administrator account cannot be deleted.', 403);
    if (confirmation !== 'DELETE' || typeof password !== 'string' || !password || password.length > 128) throw new AuthError('Enter your current password and type DELETE to confirm.', 400);
    const client = createAuthClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const verified = await client.auth.signInWithPassword({ email: auth.profile.email, password });
    if (verified.error || verified.data?.user?.id !== auth.user.id) throw new AuthError('Your current password could not be verified. The account was not deleted.', 403);
    // Revoke only the temporary reauthentication session, not another device's
    // session. Profile restrictions below prevent access during cleanup.
    if (verified.data.session?.access_token) await auth.admin.auth.admin.signOut(verified.data.session.access_token, 'local');
    const reservation = await auth.admin.rpc('begin_account_deletion', { p_profile_id: auth.profile.id, p_auth_user_id: auth.user.id });
    if (reservation.error || !reservation.data?.requestId) throw new AuthError(reservation.error?.message?.includes('unrestricted administrator') ? 'Create another unrestricted administrator before deleting this administrator account.' : 'Account deletion could not be started. Please retry.', 409);
    const requestId = reservation.data.requestId;
    let nativeAttempted = false;
    try {
        await removeAccountStorage(auth.admin, [auth.profile.id, auth.user.id]);
        // Supabase soft deletion is irreversible and hashes the old identity.
        // It also preserves ownership references for shared classroom assets.
        nativeAttempted = true;
        const removed = await auth.admin.auth.admin.deleteUser(auth.user.id, true);
        if (removed.error) throw new AuthError('Sign-in removal could not finish.', 503);
    } catch {
        const state = nativeAttempted ? await auth.admin.auth.admin.getUserById(auth.user.id) : null;
        if (state?.data?.user?.deleted_at || state?.error?.status === 404) {
            // A response can be lost after Auth has completed the deletion.
            // Continue cleanup rather than claiming sign-in remains available.
        } else if (!nativeAttempted || state?.data?.user && !state.error) {
            const rollback = await auth.admin.rpc('cancel_account_deletion', { p_request_id: requestId });
            throw new AuthError(rollback.error ? 'Account deletion needs administrator attention. Contact support; some private files may already have been removed.' : 'Account deletion could not finish. Sign-in remains available; some private files may have been removed. Please retry.', 503);
        } else throw new AuthError('The deletion status could not be confirmed. Contact support; the account remains restricted while it is checked.', 503);
    }
    const marked = await auth.admin.from('account_deletion_requests').update({ state: 'auth_removed' }).eq('id', requestId).eq('state', 'reserved').select('id').single();
    if (marked.error) throw new AuthError('Sign-in was removed, but private-data cleanup needs administrator attention. Contact support before registering again.', 503);
    const finished = await auth.admin.rpc('finish_account_deletion', { p_request_id: requestId });
    if (finished.error) throw new AuthError('Sign-in was removed, but private-data cleanup needs administrator attention. Contact support before registering again.', 503);
    return { success: true, emailReusable: true };
}
