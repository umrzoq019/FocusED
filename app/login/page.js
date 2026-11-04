'use client';
import { ProductIcon } from '../components/AppIcons';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ProviderSignIn from '../components/ProviderSignIn';
import AppearanceControls from '../components/AppearanceControls';
import Logo from '../components/Logo';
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
    <div className="auth-page">
      <div className="auth-container animate-scaleIn">
        <div className="auth-header">
          <Link href="/" aria-label="FocusED home"><Logo size={40} /></Link>
          <h1>{copy.welcome}</h1>
          <p>{ui.auth.signIn}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {(error || authError) && (
            <div className="form-error" style={{ padding: '12px', background: 'rgba(255,107,107,0.1)', borderRadius: 'var(--radius-md)' }}>
              <ProductIcon name="warning" size={16} /> {error || authError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-identifier">{copy.identifier}</label>
            <input
              id="login-identifier"
              className="form-input"
              placeholder={copy.identifier}
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              autoFocus
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">{ui.auth.password}</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder={ui.auth.password}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? ui.auth.working : ui.auth.signIn}
          </button>
          <Link href="/forgot-password" style={{ textAlign: 'right', fontSize: '0.9rem' }}>{ui.auth.forgot}</Link>

          <p className="auth-switch">
            {ui.auth.newAccount} <Link href={registerHref}>{ui.auth.signUp}</Link>
          </p>
        </form>
        <ProviderSignIn />
        <AppearanceControls showLabels />
      </div>

      <style jsx>{`
        .auth-page {
          min-height: calc(100vh - var(--navbar-height));
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-xl);
        }
        .auth-container {
          width: 100%;
          max-width: 440px;
          background: var(--bg-card);
          backdrop-filter: blur(20px);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: var(--space-2xl);
        }
        .auth-header {
          text-align: center;
          margin-bottom: var(--space-xl);
        }
        .auth-header h1 {
          font-size: 1.8rem;
          margin-bottom: var(--space-sm);
        }
        .auth-header p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }
        .auth-switch {
          text-align: center;
          font-size: 0.9rem;
          color: var(--text-secondary);
          margin-top: var(--space-sm);
        }
        .auth-switch a {
          color: var(--accent-blue);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
