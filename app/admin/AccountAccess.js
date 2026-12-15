'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { useEffect, useRef, useState } from 'react';
import styles from './admin.module.css';
import { isPrimaryAdmin, canManageAdministratorAccounts } from '../lib/primary-admin.mjs';

/** onUpdate is AuthContext.adminUpdateUser; onRefresh reloads the directory even after partial failures. */
export default function AccountAccess({ target, currentUser, onUpdate, onRefresh, onSaved, onRequestDelete, disabled = false }) {
    const [busy, setBusy] = useState(false);
    const [confirmDisable, setConfirmDisable] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const operation = useRef(0);
    const disabledAt = target?.disabledAt ?? target?.disabled_at ?? null;
    const isDisabled = !!disabledAt;
    const isSelf = target?.id === currentUser?.id;
    const unrestricted = currentUser?.role === 'admin' && (isPrimaryAdmin(currentUser) || currentUser.adminPermissions == null);
    const hasPermission = currentUser?.role === 'admin' && (unrestricted || currentUser.adminPermissions?.can_manage_users === true);
    const canChange = hasPermission && !isPrimaryAdmin(target) && (target?.role !== 'admin' || canManageAdministratorAccounts(currentUser)) && !isSelf && typeof onUpdate === 'function';
    useEffect(() => {
        operation.current++;
        setBusy(false); setConfirmDisable(false); setError(''); setMessage('');
        return () => { operation.current++; };
    }, [target?.id]);
    const changeAccess = async status => {
        if (!canChange || busy || disabled) return;
        const sequence = ++operation.current;
        setBusy(true); setError(''); setMessage('');
        try {
            const result = await onUpdate(target.id, { accountStatus: status });
            // A failed native ban can leave the database restriction in place.
            // Refresh on either outcome so the displayed status remains factual.
            let refreshWarning = '';
            try {
                const refreshed = await onRefresh?.();
                if (refreshed?.success === false) refreshWarning = 'The member directory could not be refreshed. Reload to check the latest account status.';
            } catch { refreshWarning = 'The member directory could not be refreshed. Reload to check the latest account status.'; }
            if (operation.current !== sequence) return;
            if (!result?.success) { setError([result?.error || 'Account access could not be changed. Please try again.', refreshWarning].filter(Boolean).join(' ')); return; }
            setConfirmDisable(false);
            const warning = refreshWarning || result.warning;
            setMessage([result.message || (status === 'active' ? 'Account access restored.' : 'Account disabled. Learning records were preserved.'), warning].filter(Boolean).join(' '));
            onSaved?.(warning ? { ...result, warning } : result);
        } catch (failure) {
            if (operation.current === sequence) setError(failure?.message || 'Account access could not be checked. Reload the member directory.');
        } finally { if (operation.current === sequence) setBusy(false); }
    };
    if (!target?.id) return null;
    return <section className={styles.panel} aria-label="Account access">
        <h3>Account access: {isDisabled ? 'Disabled' : 'Active'}</h3>
        {isPrimaryAdmin(target) && <p className={styles.notice}>Primary administrator. This account keeps full platform authority and cannot be disabled, demoted or deleted.</p>}
        <p>{isDisabled ? 'This member cannot sign in or access their learning records. Restoring access keeps their courses, classroom work and progress.' : 'This member can sign in and use the features allowed for their account.'}</p>
        {disabledAt && <p>Disabled on {Number.isNaN(Date.parse(disabledAt)) ? 'an earlier date' : new Date(disabledAt).toLocaleDateString(uiLocale())}.</p>}
        <p className={styles.help}>To help a member regain password access, enter a new password in the account editor. A password change takes effect immediately. No recovery email is sent by this control.</p>
        {error && <div className={styles.error} role="alert">{error}</div>}
        {message && <div className={styles.notice} role="status">{message}</div>}
        {isSelf ? <p className={styles.help}>Administrator controls cannot disable or permanently delete your own account.</p> : !canChange ? <p className={styles.help}>Your administrator permissions do not allow changes to this account's access.</p> : <div className={styles.inlineActions}>
            {isDisabled ? <button type="button" className={styles.primaryButton} disabled={disabled || busy} onClick={() => changeAccess('active')}>{busy ? 'Restoring access…' : 'Restore access'}</button> : confirmDisable ? <>
                <button type="button" className={styles.button} disabled={disabled || busy} onClick={() => setConfirmDisable(false)}>Cancel</button>
                <button type="button" className={styles.dangerButton} disabled={disabled || busy} onClick={() => changeAccess('disabled')}>{busy ? 'Disabling access…' : 'Confirm disable access'}</button>
            </> : <button type="button" className={styles.dangerButton} disabled={disabled || busy} onClick={() => setConfirmDisable(true)}>Disable access</button>}
            {typeof onRequestDelete === 'function' && <button type="button" className={styles.dangerButton} disabled={disabled || busy} onClick={() => onRequestDelete(target)}>Delete account permanently…</button>}
        </div>}
        {confirmDisable && !isDisabled && <p className={styles.help}>Disable access for {target.firstName || target.username || 'this member'}? Their learning records will be kept.</p>}
    </section>;
}
