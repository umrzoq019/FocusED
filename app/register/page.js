'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import ProviderSignIn from '../components/ProviderSignIn';
import AppearanceControls from '../components/AppearanceControls';
import AuthShell from '../components/AuthShell';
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

  const roles = [['student', 'graduation'], ['teacher', 'book'], ['parent', 'users']];
  return (
    <AuthShell title={ui.auth.signUp} subtitle={step === 1 ? copy.choose : ui.auth.title} footer={<AppearanceControls showLabels />}>
        {step === 1 && (
          <div className="role-selection">
            <div className="role-list" role="radiogroup" aria-label={copy.choose}>
              {roles.map(([value, icon]) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={role === value}
                  className={`role-option ${role === value ? 'selected' : ''}`}
                  onClick={() => setRole(value)}
                >
                  <span className="role-icon"><ProductIcon name={icon} size={22} /></span>
                  <span className="role-text">
                    <span className="role-label">{copy[value]}</span>
                    <span className="role-desc">{copy[value + 'Help']}</span>
                  </span>
                  <span className="role-dot" aria-hidden="true" />
                </button>
              ))}
            </div>
            <button
              className="btn btn-primary btn-lg w-full"
              disabled={!role}
              onClick={() => setStep(2)}
            >
              {copy.continue}
            </button>
            <p className="auth-switch">
              {ui.auth.haveAccount} <Link href={loginHref}>{ui.auth.signIn}</Link>
            </p>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="auth-form">
            <button type="button" className="selected-role" onClick={() => setStep(1)}>
              <ProductIcon name={role === 'student' ? 'graduation' : role === 'teacher' ? 'book' : 'users'} size={20} />
              <span>{copy[role]}</span>
              <span className="change-link">{copy.change}</span>
            </button>

            {globalError && <div className="form-error auth-alert" role="alert"><ProductIcon name="warning" size={16} /> {globalError}</div>}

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
      <style jsx>{`
        .role-selection { display: flex; flex-direction: column; gap: 20px; }
        .role-list { display: grid; gap: 10px; }
        .role-option {
          display: grid; grid-template-columns: 40px minmax(0, 1fr) 20px; align-items: center; gap: 14px;
          width: 100%; padding: 14px 16px; text-align: left; cursor: pointer;
          font: inherit; color: var(--text-primary);
          background: var(--bg-card); border: 1px solid var(--border-light); border-radius: 14px;
          transition: border-color .15s ease, background-color .15s ease;
        }
        .role-option:hover { border-color: var(--border-default); }
        .role-option.selected { border-color: var(--brand-primary); background: var(--brand-primary-bg); }
        .role-icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 12px; background: var(--bg-muted, var(--bg-secondary)); color: var(--brand-primary); }
        .role-option.selected .role-icon { background: var(--brand-primary); color: var(--text-on-brand, #fff); }
        .role-text { display: grid; gap: 2px; min-width: 0; }
        .role-label { font-weight: 650; font-size: 1rem; }
        .role-desc { font-size: 0.875rem; line-height: 1.4; color: var(--text-secondary); }
        .role-dot { width: 20px; height: 20px; border-radius: 999px; border: 1.5px solid var(--border-default); }
        .role-option.selected .role-dot { border: 6px solid var(--brand-primary); }
        .auth-form { display: flex; flex-direction: column; gap: 18px; }
        .form-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
        .form-group, .form-input { min-width: 0; }
        .selected-role {
          display: flex; align-items: center; gap: 10px; width: 100%;
          padding: 10px 14px; font: inherit; font-weight: 600; color: var(--text-primary); cursor: pointer;
          background: var(--brand-primary-bg); border: 1px solid transparent; border-radius: 12px;
        }
        .selected-role :global(svg) { color: var(--brand-primary); }
        .change-link { margin-left: auto; font-size: 0.875rem; color: var(--brand-primary); font-weight: 550; }
        .auth-alert { padding: 12px 14px; border-radius: 12px; background: color-mix(in srgb, var(--error) 9%, transparent); }
        .auth-switch { margin: 4px 0 0; text-align: center; font-size: 0.925rem; color: var(--text-secondary); }
        .auth-switch :global(a) { color: var(--brand-primary); font-weight: 650; }
        @media (max-width: 520px) { .form-row { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
    </AuthShell>
  );
}
