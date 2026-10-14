'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResetPage() {
    const router = useRouter();
    const [status, setStatus] = useState('Idle');

    const handleReset = () => {
        setStatus('Clearing data...');
        try {
            localStorage.clear();
            setStatus('Data cleared. Reloading...');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } catch (e) {
            setStatus('Error: ' + e.message);
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '20px' }}>
            <h1>Reset Application</h1>
            <p>If the app is lagging or broken, click below to clear all data and restart.</p>
            <button
                onClick={handleReset}
                style={{ padding: '12px 24px', background: '#EF4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '1rem' }}
            >
                Clear All Data & Reset
            </button>
            <p style={{ color: '#666' }}>{status}</p>
        </div>
    );
}
