'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ProviderSignIn from '../components/ProviderSignIn';
import AppearanceControls from '../components/AppearanceControls';
import Logo from '../components/Logo';
import { ProductIcon } from '../components/AppIcons';
import { useLanguage } from '../contexts/LanguageContext';
import { authCopy, signupEmailNotice } from '../locales/auth.mjs';
import { safeAuthDestination } from '../lib/provider-auth.mjs';
import { SCHOOL_NAME_MAX_LENGTH, teacherSchoolCopy, validSchoolName } from '../lib/teacher-school.mjs';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const router = useRouter();
  const { ui, language } = useLanguage();
  const copy = authCopy[language] || authCopy.en;
  const schoolCopy = teacherSchoolCopy[language] || teacherSchoolCopy.en;
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [form, setForm] = useState({ firstName: '', surname: '', username: '', email: '', password: '', confirmPassword: '', schoolName: '' });
  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loginHref, setLoginHref] = useState('/login');
  const redirecting = useRef(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('next');
    setLoginHref(requested ? '/login?next=' + encodeURIComponent(safeAuthDestination(requested)) : '/login');
  }, []);

  useEffect(() => {
    if (isAuthenticated && !busy && !redirecting.current) {
      redirecting.current = true;
      router.replace(safeAuthDestination(new URLSearchParams(window.location.search).get('next')));
    }
  }, [isAuthenticated, busy, router]);

  if (isAuthenticated) return null;

  const validateStep2 = () => {
    const errs = {};
    if (!form.firstName.trim() || !/\p{L}/u.test(form.firstName.trim())) errs.firstName = 'Enter a valid first name';
    if (!form.surname.trim() || !/\p{L}/u.test(form.surname.trim())) errs.surname = 'Enter a valid surname';
    if (!form.username.trim() || !/^[a-zA-Z0-9_]{3,20}$/.test(form.username.trim())) errs.username = 'Username must be 3-20 characters, letters, numbers, and underscores only';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!/^(?=.*[A-Z])(?=.*\d).{8,128}$/.test(form.password)) errs.password = 'Use 8–128 characters, one uppercase letter and one number';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (role === 'teacher' && !validSchoolName(form.schoolName)) errs.schoolName = schoolCopy.error;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || redirecting.current || !validateStep2()) return;
    setBusy(true);
    setGlobalError('');
    const requested = new URLSearchParams(window.location.search).get('next');
    const destination = requested ? safeAuthDestination(requested) : '/courses';
    const result = await register({ ...form, role });
    if (result.success) {
      redirecting.current = true;
      router.replace(destination);
    } else {
      setGlobalError(result.error);
    }
    setBusy(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-container animate-scaleIn">
        <div className="auth-header">
          <Link href="/" aria-label="FocusED home"><Logo size={40} /></Link>
          <h1>{ui.auth.signUp}</h1>
          <p>{ui.auth.title}</p>
        </div>

        {step === 1 && (
          <div className="role-selection animate-fadeInUp">
            <h2 style={{ marginBottom: 'var(--space-lg)', textAlign: 'center', fontSize: '1.25rem', fontWeight: 500 }}>{copy.choose}</h2>
            <div className="role-cards">
              <button
                className={`role-card glass-card ${role === 'student' ? 'selected' : ''}`}
                onClick={() => setRole('student')}
              >
                <span className="role-icon"><ProductIcon name="graduation" size={30} /></span>
                <span className="role-label">{copy.student}</span>
                <span className="role-desc">{copy.studentHelp}</span>
              </button>
              <button
                className={`role-card glass-card ${role === 'teacher' ? 'selected' : ''}`}
                onClick={() => setRole('teacher')}
              >
                <span className="role-icon"><ProductIcon name="book" size={30} /></span>
                <span className="role-label">{copy.teacher}</span>
                <span className="role-desc">{copy.teacherHelp}</span>
              </button>
              <button
                className={`role-card glass-card ${role === 'parent' ? 'selected' : ''}`}
                onClick={() => setRole('parent')}
              >
                <span className="role-icon"><ProductIcon name="users" size={30} /></span>
                <span className="role-label">{copy.parent}</span>
                <span className="role-desc">{copy.parentHelp}</span>
              </button>
            </div>
            <button
              className="btn btn-primary btn-lg w-full"
              disabled={!role}
              onClick={() => setStep(2)}
              style={{ marginTop: 'var(--space-xl)' }}
            >
              {copy.continue} →
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="auth-form animate-fadeInUp">
            <button type="button" className="selected-role" onClick={() => setStep(1)}>
              <ProductIcon name={role === 'student' ? 'graduation' : role === 'teacher' ? 'book' : 'users'} size={22} />
              <span>{copy[role]}</span>
              <span className="change-link">{copy.change}</span>
            </button>

            {globalError && <div className="form-error" style={{ padding: '12px', background: 'rgba(255,107,107,0.1)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)' }}><ProductIcon name="warning" size={16} /> {globalError}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="register-first-name">{ui.auth.firstName}</label>
                <input id="register-first-name" autoComplete="given-name" className={`form-input ${errors.firstName ? 'error' : ''}`} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                {errors.firstName && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.firstName}</span>}
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-surname">{ui.auth.surname}</label>
                <input id="register-surname" autoComplete="family-name" className={`form-input ${errors.surname ? 'error' : ''}`} value={form.surname} onChange={e => setForm({ ...form, surname: e.target.value })} />
                {errors.surname && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.surname}</span>}
              </div>
            </div>

            {role === 'teacher' && <div className="form-group">
              <label className="form-label" htmlFor="register-school-name">{schoolCopy.label} <span aria-hidden="true">*</span></label>
              <input id="register-school-name" name="schoolName" autoComplete="organization" className={`form-input ${errors.schoolName ? 'error' : ''}`} value={form.schoolName} maxLength={SCHOOL_NAME_MAX_LENGTH} required aria-invalid={errors.schoolName ? 'true' : undefined} aria-describedby={`register-school-help${errors.schoolName ? ' register-school-error' : ''}`} onChange={e => { setForm({ ...form, schoolName: e.target.value }); setErrors(previous => ({ ...previous, schoolName: '' })); }} />
              <small id="register-school-help" style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{schoolCopy.help}</small>
              {errors.schoolName && <span id="register-school-error" className="form-error" role="alert"><ProductIcon name="warning" size={14} /> {errors.schoolName}</span>}
            </div>}

            <div className="form-group">
              <label className="form-label" htmlFor="register-username">{ui.auth.username}</label>
              <input id="register-username" autoComplete="username" className={`form-input ${errors.username ? 'error' : ''}`} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
              {errors.username && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.username}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-email">{ui.auth.email}</label>
              <input id="register-email" type="email" autoComplete="email" className={`form-input ${errors.email ? 'error' : ''}`} placeholder="name@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              {errors.email && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-password">{ui.auth.password}</label>
              <input id="register-password" type="password" autoComplete="new-password" className={`form-input ${errors.password ? 'error' : ''}`} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
              {errors.password && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.password}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-confirm-password">{copy.confirm}</label>
              <input id="register-confirm-password" type="password" autoComplete="new-password" className={`form-input ${errors.confirmPassword ? 'error' : ''}`} value={form.confirmPassword} onChange={e => setForm({ ...form, confirmPassword: e.target.value })} />
              {errors.confirmPassword && <span className="form-error"><ProductIcon name="warning" size={14} /> {errors.confirmPassword}</span>}
            </div>

            <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{signupEmailNotice[language] || signupEmailNotice.en}</p>
            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={busy}>{busy ? ui.auth.working : ui.auth.signUp}</button>

            <p className="auth-switch">
              {ui.auth.haveAccount} <Link href={loginHref}>{ui.auth.signIn}</Link>
            </p>
          </form>
        )}
        {step === 2 && <ProviderSignIn mode="signup" role={role} schoolName={form.schoolName} />}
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
          max-width: 480px;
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
          font-size: 2rem;
          margin-bottom: var(--space-sm);
        }
        .auth-header p {
          color: var(--text-secondary);
          font-size: 0.95rem;
        }
        .role-cards {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: var(--space-md);
        }
        .role-card {
          padding: var(--space-xl) var(--space-md);
          text-align: center;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: var(--space-sm);
          border: 2px solid transparent;
          font-family: var(--font-body);
          color: var(--text-primary);
          transition: all var(--transition-base);
        }
        .role-card.selected {
          border-color: var(--accent-blue);
          background: rgba(79, 142, 247, 0.08);
          box-shadow: var(--shadow-glow-blue);
        }
        .role-icon { font-size: 2.5rem; }
        .role-label { font-weight: 700; font-size: 1.1rem; }
        .role-desc { font-size: 0.8rem; color: var(--text-tertiary); }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-md);
        }
        .form-row {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: var(--space-md);
        }
        .form-group, .form-input { min-width: 0; }
        .selected-role {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-sm) var(--space-md);
          background: var(--bg-glass-strong);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 600;
          margin-bottom: var(--space-sm);
        }
        .change-link {
          margin-left: auto;
          font-size: 0.8rem;
          color: var(--accent-blue);
          font-weight: 500;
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
        @media (max-width: 520px) {
          .auth-page { padding: var(--space-md); }
          .auth-container { padding: var(--space-lg); }
          .form-row { grid-template-columns: minmax(0, 1fr); }
        }
      `}</style>
    </div>
  );
}
