'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { authFetch } from '../lib/api-client';
import { FOCUSED_SOCIAL_LINKS } from '../lib/social-links.mjs';
import styles from './admin.module.css';

const endpoint = '/api/admin/telegram-daily';
const channel = FOCUSED_SOCIAL_LINKS.find(link => link.id === 'channel');
const notices = {
    ready: 'The FocusED bot can post to the channel.',
    missing_token: 'Configure TELEGRAM_BOT_TOKEN on Vercel.',
    wrong_bot: 'TELEGRAM_BOT_TOKEN must belong to @focused_edu_bot.',
    missing_permission: 'Give @focused_edu_bot permission to post as a channel administrator.',
    telegram_rejected: 'Check the bot token and channel administrator permissions.',
    unavailable: 'Telegram could not be reached. Refresh to check again.',
    posted: 'Today’s quiz is in the channel.',
    pending: 'Delivery is in progress or could not be confirmed. Check the channel before trying again.',
    rejected: 'Telegram rejected the post. Check the channel permissions and image preview, then retry.',
};

export default function TelegramDaily() {
    const [data, setData] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const loadStatus = useCallback(async (signal) => {
        setBusy(true);
        setError('');
        try {
            const response = await authFetch(endpoint, { signal });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Telegram status could not be loaded.');
            if (!signal?.aborted) setData(result);
        } catch (error) {
            if (!signal?.aborted) setError(error.message);
        } finally {
            if (!signal?.aborted) setBusy(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        loadStatus(controller.signal);
        return () => controller.abort();
    }, [loadStatus]);

    async function publish(track) {
        setBusy(true);
        setError('');
        try {
            const params = new URLSearchParams({ date: data.date, track });
            const response = await authFetch(endpoint + '?' + params, { method: 'POST' });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'The quiz could not be published.');
            setData(current => ({ ...current,
                quizzes: current.quizzes.map(quiz => quiz.track === track ? { ...quiz, delivery: result.delivery } : quiz),
            }));
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return <section className={styles.panel} aria-labelledby="telegram-daily-title">
        <h3 id="telegram-daily-title">Daily Telegram quizzes</h3>
        <p>The FocusED bot posts to <a href={channel.href}>@focused019</a> daily around 13:00 for SAT Math and 18:00 for SAT Reading and Writing (Tashkent time).</p>
        <p><Link href="/telegram">Open the Mini App</Link>{' · '}<Link href="/api/telegram">Check webhook status</Link></p>
        {data && <>
            <p>{notices[data.bot]}</p>
            <p><strong>{data.date}</strong></p>
            {data.quizzes.map(({ track, title, prompt, imagePath, delivery }) => <section key={track} aria-labelledby={'telegram-quiz-' + track}>
                <h4 id={'telegram-quiz-' + track}>{title}</h4>
                <p>{prompt}{' · '}<a href={imagePath}>Preview image</a></p>
                <p role="status">{notices[delivery.state] || 'Today’s quiz is ready to preview.'}{delivery.postUrl && <> <a href={delivery.postUrl}>View post</a></>}</p>
                {data.bot === 'ready' && ['unposted', 'rejected'].includes(delivery.state) &&
                    <button className={styles.button} disabled={busy} onClick={() => publish(track)}>Publish {title}</button>}
            </section>)}
        </>}
        {error && <p role="alert">{error}</p>}
        <button className={styles.textButton} disabled={busy} onClick={() => loadStatus()}>{busy ? 'Working…' : 'Refresh Telegram status'}</button>
    </section>;
}
