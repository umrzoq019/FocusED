'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { validatePassword } from '../lib/security';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  useEffect(() => {
    const check = async () => { const { data } = await supabase.auth.getSession(); setReady(!!data.session); };
    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => { if (event === 'PASSWORD_RECOVERY' || session) setReady(!!session); });
    return () => subscription.unsubscribe();
  }, []);
  const submit = async event => {
    event.preventDefault(); setError('');
    if (!validatePassword(password)) { setError('Use 8–128 characters, one uppercase letter and one number.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try { const { error } = await supabase.auth.updateUser({ password }); if (error) setError(error.message); else { setSuccess(true); await supabase.auth.signOut(); } }
    catch { setError('Cannot save your password. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="container-sm" style={{ padding: '64px 24px', maxWidth: 480 }}><div className="glass-card-static" style={{ padding: 32 }}><h1>Choose a new password</h1>{success ? <p role="status" style={{ marginTop: 24 }}>Your password is updated. <Link href="/login">Sign in</Link> to continue.</p> : !ready ? <p style={{ marginTop: 24 }}>Open the reset link from your email. If it has expired, <Link href="/forgot-password">request another link</Link>.</p> : <form onSubmit={submit} style={{ display: 'grid', gap: 16, marginTop: 24 }}><label htmlFor="new-password">New password</label><input id="new-password" className="form-input" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={e => setPassword(e.target.value)} required /><label htmlFor="confirm-password">Confirm password</label><input id="confirm-password" className="form-input" type="password" autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} required />{error && <p className="form-error" role="alert">{error}</p>}<button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button></form>}</div></div>;
}
