'use client';
import { ProductIcon } from '../components/AppIcons';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ProviderSignIn from '../components/ProviderSignIn';
import AppearanceControls from '../components/AppearanceControls';
import AuthShell from '../components/AuthShell';
import { safeAuthDestination } from '../lib/provider-auth.mjs';
import { useLanguage } from '../contexts/LanguageContext';
import { authCopy } from '../locales/auth.mjs';

export default function LoginPage() {
  const { login, isAuthenticated, authError } = useAuth();
  const router = useRouter();
  const { ui, language } = useLanguage();
  const copy = authCopy[language] || authCopy.en;
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registerHref, setRegisterHref] = useState('/register');
  const redirecting = useRef(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('next');
    setRegisterHref(requested ? '/register?next=' + encodeURIComponent(safeAuthDestination(requested)) : '/register');
  }, []);

  useEffect(() => {
    if (isAuthenticated && !loading && !redirecting.current) {
      redirecting.current = true;
      router.replace(safeAuthDestination(new URLSearchParams(window.location.search).get('next')));
    }
  }, [isAuthenticated, loading, router]);

  if (isAuthenticated) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }
    setLoading(true);
    const destination = safeAuthDestination(new URLSearchParams(window.location.search).get('next'));
    const result = await login(identifier.trim(), password);
    if (result.success) {
      redirecting.current = true;
      router.replace(destination);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <AuthShell title={copy.welcome} subtitle={copy.signInLead} footer={<AppearanceControls showLabels />}>
      <form onSubmit={handleSubmit} className="auth-form">
        {(error || authError) && (
          <div className="form-error auth-alert" role="alert">
            <ProductIcon name="warning" size={16} /> {error || authError}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="login-identifier">{copy.identifier}</label>
          <input
            id="login-identifier"
            className="form-input"
            value={identifier}
            onChange={e => setIdentifier(e.target.value)}
            autoFocus
            autoComplete="username"
            required
          />
        </div>

        <div className="form-group">
          <div className="label-row">
            <label className="form-label" htmlFor="login-password">{ui.auth.password}</label>
            <Link href="/forgot-password" className="forgot">{ui.auth.forgot}</Link>
          </div>
          <input
            id="login-password"
            type="password"
            className="form-input"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
          {loading ? ui.auth.working : ui.auth.signIn}
        </button>
      </form>
      <ProviderSignIn />
      <p className="auth-switch">
        {ui.auth.newAccount} <Link href={registerHref}>{ui.auth.signUp}</Link>
      </p>

      <style jsx>{`
        .auth-form { display: flex; flex-direction: column; gap: 18px; }
        .label-row { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
        .label-row :global(.forgot) { font-size: 0.875rem; font-weight: 550; color: var(--brand-primary); }
        .auth-alert { padding: 12px 14px; border-radius: 12px; background: color-mix(in srgb, var(--error) 9%, transparent); }
        .auth-switch { margin: 24px 0 0; text-align: center; font-size: 0.925rem; color: var(--text-secondary); }
        .auth-switch :global(a) { color: var(--brand-primary); font-weight: 650; }
      `}</style>
    </AuthShell>
  );
}
