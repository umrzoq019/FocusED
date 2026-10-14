'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { safeAuthDestination } from '../../lib/provider-auth.mjs';

export default function AuthCallback() {
    const { user, loading, authError, refreshUser } = useAuth();
    const router = useRouter();
    const [error, setError] = useState(''), [elapsed, setElapsed] = useState(false), [retrying, setRetrying] = useState(false);
    useEffect(() => {
        const parameters = new URLSearchParams(window.location.search);
        const fragment = new URLSearchParams(window.location.hash.slice(1));
        const providerError = parameters.get('error_description') || fragment.get('error_description');
        if (providerError) setError(providerError.slice(0, 500));
        const timer = setTimeout(() => setElapsed(true), 15_000);
        return () => clearTimeout(timer);
    }, []);
    useEffect(() => { if (!loading && user) router.replace(safeAuthDestination(new URLSearchParams(window.location.search).get('next'))); }, [loading, user, router]);
    const retry = async () => { setRetrying(true); const result = await refreshUser(); if (!result.success) setError(result.error); else setError(''); setRetrying(false); };
    const failure = error || (!loading ? authError : '') || (elapsed && !user ? 'Sign-in could not be completed. Please return to sign-in or retry your profile.' : '');
    return <div className="container" style={{ maxWidth: 580, padding: '5rem 1.5rem' }}>
        <h1>{failure ? 'Complete your sign-in' : 'Opening your account'}</h1>
        {failure ? <><p role="alert" style={{ margin: '1rem 0' }}>{failure}</p><button type="button" className="btn btn-outline" onClick={retry} disabled={retrying}>{retrying ? 'Checking…' : 'Retry profile'}</button><Link className="btn btn-primary" href="/login" style={{ marginLeft: '.75rem' }}>Back to sign-in</Link></> : <p role="status">Verifying your session and loading your learning profile…</p>}
    </div>;
}
