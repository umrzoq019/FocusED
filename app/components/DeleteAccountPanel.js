'use client';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function DeleteAccountPanel() {
    const { user, deleteAccount } = useAuth(), router = useRouter();
    const [open, setOpen] = useState(false), [password, setPassword] = useState(''), [confirmation, setConfirmation] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
    const owner = user?.id, active = useRef(owner); active.current = owner;
    useEffect(() => { setOpen(false); setPassword(''); setConfirmation(''); setError(''); }, [owner]);
    async function submit(event) {
        event.preventDefault(); if (busy || active.current !== owner) return;
        setBusy(true); setError('');
        const result = await deleteAccount(password, confirmation);
        if (active.current !== owner) return;
        setPassword(''); setBusy(false);
        if (result.success) router.replace('/register'); else setError(result.error || 'The account could not be deleted. Please retry.');
    }
    return <section className="card" style={{ marginTop: 24, borderColor: 'var(--border-subtle)' }}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: 8 }}>Delete your account</h2>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>Delete your sign-in, profile details, private notes, university records, saved contact links and files in your personal folders. Your email can be used for a new account after deletion finishes.</p>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: 8 }}>Shared classes, published contributions, messages and submitted classwork may remain under “Deleted user”. Shared classroom files outside your personal folders stay with the class. This action cannot be undone.</p>
        {!open ? <button type="button" className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => setOpen(true)}>Delete account…</button> : <form onSubmit={submit} style={{ display: 'grid', gap: 14, marginTop: 18 }}>
            <label>Current password<input className="form-input" type="password" autoComplete="current-password" value={password} maxLength={128} required disabled={busy} onChange={event => setPassword(event.target.value)} /></label>
            <label>Type DELETE to confirm<input className="form-input" autoComplete="off" value={confirmation} required disabled={busy} onChange={event => setConfirmation(event.target.value)} /></label>
            {error && <p role="alert" style={{ color: 'var(--text-error, #e46666)' }}>{error}</p>}
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><button className="btn btn-primary" type="submit" disabled={busy || confirmation !== 'DELETE' || !password}>{busy ? 'Deleting account…' : 'Permanently delete my account'}</button><button type="button" className="btn btn-outline" disabled={busy} onClick={() => { setOpen(false); setPassword(''); setConfirmation(''); setError(''); }}>Keep my account</button></div>
        </form>}
    </section>;
}
