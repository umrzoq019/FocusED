import { AuthError } from './serverAuth';
import { canManageAdministratorAccounts, primaryTargetError } from './primary-admin.mjs';

const failure = message => new AuthError(`${message} The account remains restricted. Retry permanent deletion to continue the same request; some data may already have been removed.`, 503);
const nativeMissing = result => result?.error?.status === 404 || result?.error?.code === 'user_not_found';
const validFile = file => file && typeof file.bucket === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(file.bucket)
    && typeof file.path === 'string' && file.path.length <= 2000 && !file.path.startsWith('/') && !file.path.split('/').some(part => !part || part === '.' || part === '..' || part.includes('\\'));
/** Service-only, resumable orchestration. Never records passwords or private payloads. */
export async function permanentlyDeleteAccount(auth, target, confirmation, confirmedUsername) {
    if (confirmation !== 'DELETE' || typeof confirmedUsername !== 'string' || confirmedUsername !== target.username) throw new AuthError('Type DELETE and the current exact username to confirm permanent deletion.', 400);
    const protectedError = primaryTargetError(auth.profile, target, { operation: 'delete' });
    if (protectedError) throw new AuthError(protectedError, 403);
    if (target.id === auth.profile.id) throw new AuthError('You cannot permanently delete your own account from administrator controls.', 400);
    if (target.role === 'admin' && !canManageAdministratorAccounts(auth.profile)) throw new AuthError('Only the primary administrator can permanently delete administrator accounts.', 403);
    const reservation = await auth.admin.rpc('begin_admin_account_deletion', { p_actor_id: auth.profile.id, p_profile_id: target.id, p_username: confirmedUsername });
    if (reservation.error?.message === 'Shared teaching files must be transferred before this account can be permanently deleted') throw new AuthError('This account owns shared teaching files. Transfer those files before permanently deleting the account.', 409);
    if (reservation.error || !reservation.data?.requestId) throw new AuthError('Permanent deletion could not be started. Refresh the directory and check your permissions before retrying.', 409);
    const request = reservation.data;
    if (request.profileId !== target.id || !Array.isArray(request.files) || !request.files.every(validFile) || !Array.isArray(request.sharedFiles) || !request.sharedFiles.every(validFile)) throw failure('The account-file inventory could not be safely verified.');
    if (request.sharedFiles.length) throw failure('This account owns shared teaching files. Transfer those files before permanently deleting the account.');
    const groups = new Map();
    for (const file of request.files) groups.set(file.bucket, [...(groups.get(file.bucket) || []), file]);
    for (const [bucket, files] of groups) for (let offset = 0; offset < files.length; offset += 100) {
        const result = await auth.admin.storage.from(bucket).remove(files.slice(offset, offset + 100).map(file => file.path));
        if (result.error) throw failure('Private file removal could not finish.');
    }
    if (request.authUserId && request.state === 'reserved') {
        // Disable before Auth removal. Native deletion removes refresh sessions;
        // the database profile restriction rejects any still-valid access token.
        const existing = await auth.admin.auth.admin.getUserById(request.authUserId);
        if (existing.error && !nativeMissing(existing)) throw failure('The sign-in account could not be checked.');
        if (!nativeMissing(existing)) {
            const banned = await auth.admin.auth.admin.updateUserById(request.authUserId, { ban_duration: '876000h' });
            if (banned.error) throw failure('The sign-in restriction could not be confirmed.');
            const removed = await auth.admin.auth.admin.deleteUser(request.authUserId, false);
            if (removed.error) {
                const checked = await auth.admin.auth.admin.getUserById(request.authUserId);
                if (!nativeMissing(checked)) throw failure('Permanent native sign-in removal could not be confirmed.');
            }
        }
    }
    const marked = await auth.admin.rpc('mark_admin_account_auth_removed', { p_request_id: request.requestId, p_actor_id: auth.profile.id });
    if (marked.error) throw failure('Sign-in removal or private-file cleanup could not be confirmed.');
    const finished = await auth.admin.rpc('finish_admin_account_deletion', { p_request_id: request.requestId, p_actor_id: auth.profile.id });
    if (finished.error || !finished.data?.success) throw failure('Private account-data cleanup could not finish.');
    return { success: true, accountDeleted: true, transferredClasses: finished.data.transferredClasses || 0, transferredGroups: finished.data.transferredGroups || 0,
        message: 'Account permanently deleted, including sign-in, private files, learning records and AI history. Shared classrooms and other members’ contributions were preserved.' };
}
