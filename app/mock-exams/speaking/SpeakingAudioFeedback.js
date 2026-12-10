'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import AICost from '../../components/AICost';
import { useAuth } from '../../contexts/AuthContext';
import { authFetch } from '../../lib/api-client';
import styles from './speaking.module.css';

export default function SpeakingAudioFeedback({ recordings, testId }) {
    const { user, loading } = useAuth();
    const [selection, setSelection] = useState('');
    const [results, setResults] = useState({});
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const request = useRef(false);
    const recording = recordings.find(item => item.url === selection) || recordings[0];
    const result = results[recording.url];
    const returnPath = '/mock-exams/speaking/' + testId;

    async function review(event) {
        event.preventDefault();
        if (request.current || result || !user) return;
        request.current = true;
        setBusy(true);
        setError('');
        try {
            const { speakingAudioBase64 } = await import('../../lib/ielts-speaking-audio.mjs');
            const audio = await speakingAudioBase64(recording.blob);
            const response = await authFetch('/api/ielts-speaking-feedback', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ testId, prompt: recording.prompt, audio }),
            });
            const data = await response.json();
            if (!response.ok || data.criteria?.length !== 4) throw Error(data.error || 'Speaking feedback could not be completed.');
            setResults(previous => ({ ...previous, [recording.url]: data }));
        } catch (error) {
            setError(error.message || 'Speaking feedback could not be completed.');
        } finally {
            request.current = false;
            setBusy(false);
        }
    }

    return <section className={styles.panel} aria-labelledby="audio-feedback-title">
        <h2 id="audio-feedback-title">Get feedback on one answer</h2>
        <p className={styles.small}>Choose a recording to get AI coaching on the four Speaking criteria. This gives you observations and a retry exercise.</p>
        {loading ? <p role="status">Checking account access…</p> : !user ? (
            <p><Link href={'/login?next=' + encodeURIComponent(returnPath)}>Sign in for audio feedback</Link> before recording a new attempt. Your current recording stays in this tab.</p>
        ) : <form onSubmit={review} className={styles.audioReviewForm}>
            <label>Answer to review<select className="form-input" disabled={busy} value={recording.url} onChange={event => { setSelection(event.target.value); setError(''); }}>
                {recordings.map(item => <option key={item.url} value={item.url}>{item.label}</option>)}
            </select></label>
            <p className={styles.small}>Requesting feedback sends this selected clip to the configured AI provider. Use a recording between 3 seconds and 2 minutes. A completed review uses one checker allowance and the token cost shown below.</p>
            <AICost feature="speaking" />
            {!result && <button type="submit" disabled={busy} className={styles.primary}>{busy ? 'Reviewing your recording…' : 'Send selected recording for feedback'}</button>}
            {error && <p role="alert" className={styles.notice}>{error}</p>}
        </form>}
        {result && <div className={styles.audioResult} aria-live="polite">
            {result.warning && <p>{result.warning}</p>}
            {result.criteria.map(item => <section key={item.id}>
                <h3>{item.label}</h3><p>{item.observation}</p><p><strong>Try this</strong> {item.action}</p>
            </section>)}
            <p><strong>Answer again</strong> {result.retry}</p>
        </div>}
    </section>;
}
