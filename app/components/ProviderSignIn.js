'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { normalizePhone, safeAuthDestination } from '../lib/provider-auth.mjs';
import styles from './provider-sign-in.module.css';
import { useLanguage } from '../contexts/LanguageContext';
import { authCopy } from '../locales/auth.mjs';
import { normalizeSchoolName, teacherSchoolCopy, validSchoolName } from '../lib/teacher-school.mjs';

export default function ProviderSignIn({ mode = 'login', role = 'student', schoolName = '' }) {
    const { refreshUser } = useAuth();
    const router = useRouter();
    const { language, ui } = useLanguage();
    const copy = authCopy[language] || authCopy.en;
    const [settings, setSettings] = useState(null), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false);
    const [error, setError] = useState(''), [notice, setNotice] = useState(''), [phone, setPhone] = useState(''), [code, setCode] = useState(''), [sentPhone, setSentPhone] = useState('');
    const [retry, setRetry] = useState(0), [resendAt, setResendAt] = useState(0), [clock, setClock] = useState(Date.now());
    const generation = useRef(0);
    useEffect(() => {
        generation.current++;
        setSentPhone(''); setCode(''); setNotice(''); setError(''); setBusy(false);
    }, [mode, role, schoolName]);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        fetch('/api/auth/providers', { signal: controller.signal }).then(async response => {
            const result = await response.json();
            if (!response.ok || !result.success) throw new Error(result.error || 'Sign-in options could not be checked.');
            if (!controller.signal.aborted) setSettings(result);
        }).catch(failure => { if (!controller.signal.aborted) setError(failure.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
        return () => controller.abort();
    }, [retry]);
    useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 1000); return () => { clearInterval(timer); generation.current++; }; }, []);
    const oauth = async provider => {
        if (busy || !settings?.providers?.[provider]) return;
        setBusy(true); setError(''); setNotice('');
        try {
            const next = safeAuthDestination(new URLSearchParams(window.location.search).get('next'));
            const { error: failure } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
            if (failure) throw failure;
        } catch (failure) { setError(failure.message || 'This provider could not open. Please try again.'); setBusy(false); }
    };
    const sendCode = async event => {
        event.preventDefault();
        if (busy || !settings?.phone || clock < resendAt) return;
        const expected = generation.current;
        setBusy(true); setError(''); setNotice('');
        try {
            const normalized = normalizePhone(phone);
            if (mode === 'signup' && role === 'teacher' && !validSchoolName(schoolName)) throw new Error((teacherSchoolCopy[language] || teacherSchoolCopy.en).error);
            const { error: failure } = await supabase.auth.signInWithOtp({ phone: normalized, options: { shouldCreateUser: mode === 'signup', data: { requested_role: ['student', 'teacher', 'parent'].includes(role) ? role : 'student', ...(mode === 'signup' && role === 'teacher' ? { school_name: normalizeSchoolName(schoolName) } : {}) } } });
            if (expected !== generation.current) return;
            if (failure) throw failure;
            setSentPhone(normalized); setResendAt(Date.now() + 60_000); setNotice('Verification code requested. Enter the SMS code below.');
        } catch (failure) { if (expected === generation.current) setError(failure.message); }
        finally { if (expected === generation.current) setBusy(false); }
    };
    const verifyCode = async event => {
        event.preventDefault();
        if (busy || !sentPhone) return;
        const expected = generation.current;
        setBusy(true); setError(''); setNotice('');
        try {
            if (!/^\d{6}$/.test(code.trim())) throw new Error('Enter the six-digit verification code.');
            const { error: failure } = await supabase.auth.verifyOtp({ phone: sentPhone, token: code.trim(), type: 'sms' });
            if (expected !== generation.current) return;
            if (failure) throw failure;
            // The callback waits for the same native session/profile refresh as OAuth.
            await refreshUser();
            router.replace('/auth/callback?next=' + encodeURIComponent(mode === 'signup' ? '/profile' : safeAuthDestination(new URLSearchParams(window.location.search).get('next'))));
        } catch (failure) { if (expected === generation.current) setError(failure.message || 'Verification failed. Request another code if it expired.'); }
        finally { if (expected === generation.current) setBusy(false); }
    };
    // Only offer sign-in methods that work today: a disabled button reads as an unfinished product.
    const enabled = ['google', 'github', 'apple'].filter(provider => settings?.providers?.[provider]);
    if (!loading && settings && !enabled.length && !settings.phone) return null;
    if (!loading && !settings && !error) return null;
    const label = { google: 'Google', github: 'GitHub', apple: 'Apple' };
    return <section className={styles.panel} aria-label={copy.options}>
        <div className={styles.divider}>{copy.options}</div>
        {loading ? <p role="status">{copy.checking}</p> : settings && <>
            {enabled.length > 0 && <div className={styles.providers}>
                {enabled.map(provider => <button key={provider} type="button" className="btn btn-outline" disabled={busy || mode === 'signup' && role !== 'student'} onClick={() => oauth(provider)}>{provider === 'google' && <span className={styles.google}>G</span>} {label[provider]}</button>)}
            </div>}
            {enabled.length > 0 && mode === 'signup' && role !== 'student' && <small>Use email registration for a teacher or parent account. Google registration creates a student profile.</small>}
            {settings.phone && <details className={styles.phone}>
                <summary>{ui.auth.usePhone}</summary>
                <form onSubmit={sendCode} className={styles.form}>
                        <label htmlFor="auth-phone">Phone number with country code</label>
                        <input id="auth-phone" className="input" type="tel" autoComplete="tel" placeholder="+998 90 123 45 67" maxLength={30} value={phone} onChange={event => { setPhone(event.target.value); setSentPhone(''); setCode(''); }} disabled={busy} required />
                        <button className="btn btn-outline" disabled={busy || clock < resendAt}>{busy ? 'Working…' : clock < resendAt ? `Request again in ${Math.ceil((resendAt - clock) / 1000)}s` : sentPhone ? 'Request another code' : 'Request SMS code'}</button>
                    </form>
                    {sentPhone && <form onSubmit={verifyCode} className={styles.form}>
                        <label htmlFor="auth-sms-code">SMS code sent to {sentPhone}</label>
                        <input id="auth-sms-code" className="input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={event => setCode(event.target.value)} disabled={busy} required />
                        <button className="btn btn-primary" disabled={busy}>Verify and {mode === 'signup' ? 'create account' : 'sign in'}</button>
                    </form>}
            </details>}
        </>}
        {notice && <p className={styles.notice} role="status">{notice}</p>}
        {error && <p className={styles.error} role="alert">{error}{!settings && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setError(''); setRetry(value => value + 1); }}>Retry</button>}</p>}
    </section>;
}
