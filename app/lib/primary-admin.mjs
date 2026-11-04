// Authorization callers pass verified native database profiles. Camel-case
// support is for the administrator UI only; never pass request/JWT metadata.
const value = (profile, column, clientName) => profile && Object.hasOwn(profile, column) ? profile[column] : profile?.[clientName];
export function isPrimaryAdmin(profile) {
    return profile?.role === 'admin' && !value(profile, 'disabled_at', 'disabledAt') && value(profile, 'is_primary_admin', 'isPrimaryAdmin') === true;
}
export function isUnrestrictedAdmin(profile) {
    return profile?.role === 'admin' && (isPrimaryAdmin(profile) || value(profile, 'admin_permissions', 'adminPermissions') == null);
}
export const canManageAdministratorAccounts = isPrimaryAdmin;
export function primaryTargetError(actor, target, { operation = 'update' } = {}) {
    if (!isPrimaryAdmin(target)) return '';
    if (['delete','disable'].includes(operation)) return 'The primary administrator cannot be disabled or deleted.';
    if (!isPrimaryAdmin(actor) || actor.id !== target.id) return 'Only the primary administrator can change this protected account.';
    return '';
}
