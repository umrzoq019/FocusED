'use client';
import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { validateEmail } from '../lib/security';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const submit = async event => {
    event.preventDefault(); setError(''); setMessage('');
    if (!validateEmail(email.trim())) { setError('Enter your account email address.'); return; }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: `${window.location.origin}/reset-password` });
      if (error) setError(error.message);
      else setMessage('If this email has an account, a password reset link is on its way. Check your inbox and spam folder.');
    } catch { setError('Cannot connect. Please try again.'); }
    finally { setBusy(false); }
  };
  return <div className="container-sm" style={{ padding: '64px 24px', maxWidth: 480 }}><div className="glass-card-static" style={{ padding: 32 }}><h1>Reset your password</h1><p className="text-muted" style={{ margin: '16px 0' }}>Use your account email to receive a secure reset link.</p><form onSubmit={submit} style={{ display: 'grid', gap: 16 }}><label className="form-label" htmlFor="reset-email">Email address</label><input id="reset-email" type="email" autoComplete="email" className="form-input" value={email} onChange={e => setEmail(e.target.value)} required />{error && <p className="form-error" role="alert">{error}</p>}{message && <p role="status">{message}</p>}<button className="btn btn-primary" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button><Link href="/login">Back to sign in</Link></form></div></div>;
}
