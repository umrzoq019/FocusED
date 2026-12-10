'use client';
import { useEffect, useState } from 'react';
import { authFetch } from '../lib/api-client';
import styles from './admin.module.css';

async function request(method, body) {
    const response = await authFetch('/api/admin/telegram-bot', { method, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
    const result = await response.json();
    if (!response.ok || result.success === false) throw new Error(result.error || 'The Telegram bot request failed.');
    return result;
}
const yes = value => (value ? 'Yes' : 'No');

/** Admin view of the Telegram study bot: is it set up, is Telegram pointed at it, and does the daily channel quiz have what it needs. */
export default function TelegramBot() {
    const [status, setStatus] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const load = async () => {
        setBusy(true); setError('');
        try { setStatus(await request('GET')); } catch (failure) { setError(failure.message); } finally { setBusy(false); }
    };
    useEffect(() => { load(); }, []);
    const act = async (action, confirmation, success) => {
        if (confirmation && !window.confirm(confirmation)) return;
        setBusy(true); setError(''); setNotice('');
        try {
            const result = await request('POST', { action });
            if (result.status) setStatus(result.status);
            setNotice(success(result));
        } catch (failure) { setError(failure.message); } finally { setBusy(false); }
    };
    const healthy = status?.matches && !status.lastError;
    return <section className={styles.panel} aria-labelledby="admin-telegram-title">
        <h3 id="admin-telegram-title">Telegram study bot</h3>
        <p>The bot answers through a webhook on this site, so it needs no always-on server: once Telegram is pointed here it replies at any hour. Use this panel to check that, and to point Telegram here with one click.</p>
        {error && <div className={styles.error} role="alert">{error}<button type="button" className={styles.textButton} onClick={load} disabled={busy}>Retry</button></div>}
        {notice && <div className={styles.notice} role="status">{notice}</div>}
        {!status && !error && <p role="status">Checking the bot…</p>}
        {status && <>
            <p role="status"><strong>{healthy ? `@${status.bot} is live.` : status.reachable ? `@${status.bot} is not fully connected yet.` : `@${status.bot} could not be checked.`}</strong>{status.problem ? ' ' + status.problem : ''}</p>
            <dl className={styles.help} style={{ display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '4px 16px' }}>
                <dt>Token and secret saved on the server</dt><dd>{yes(status.tokenAndSecretSet)}</dd>
                <dt>Telegram is pointed at this site</dt><dd>{status.reachable ? yes(status.pointsHere) : 'Unknown'}</dd>
                <dt>Settings match (messages, buttons, 4 connections)</dt><dd>{status.reachable ? yes(status.matches) : 'Unknown'}</dd>
                <dt>Waiting messages</dt><dd>{status.pendingUpdates ?? 'Unknown'}</dd>
                {status.lastError && <><dt>Telegram's last error</dt><dd>{status.lastError}{status.lastErrorAt ? ` (${new Date(status.lastErrorAt).toLocaleString()})` : ''}</dd></>}
                <dt>Daily quiz channel</dt><dd>{status.daily?.channel}</dd>
                <dt>Daily schedule secret (CRON_SECRET) set</dt><dd>{yes(status.daily?.cronSecretSet)}</dd>
            </dl>
            <div className={styles.inlineActions} style={{ gap: '8px', flexWrap: 'wrap' }}>
                <button type="button" className={styles.textButton} onClick={load} disabled={busy}>Check again</button>
                <button type="button" className={styles.primaryButton} disabled={busy || !status.tokenAndSecretSet || status.matches}
                    onClick={() => act('register-webhook', `Point @${status.bot} at this site? Only this bot's webhook changes; no messages are sent.`, () => 'Telegram is now pointed at this site.')}>Point Telegram at this site</button>
                <button type="button" className={styles.textButton} disabled={busy || !status.tokenAndSecretSet}
                    onClick={() => act('update-commands', `Update the "/" command menu of @${status.bot}? Only the command list changes.`, result => `The command menu now lists ${result.updated.commandCount} commands.`)}>Update the command menu</button>
                <button type="button" className={styles.textButton} disabled={busy || !status.tokenAndSecretSet}
                    onClick={() => act('post-test-quiz', `Post today's SAT Math quiz to ${status.daily?.channel} now? It is a real public post.`, result => `Posted question ${result.posted.questionId} to the channel.`)}>Post today's quiz now</button>
            </div>
            {!status.daily?.cronSecretSet && <p className={styles.help}>The daily 08:00 (Tashkent) post stays off until CRON_SECRET (16 or more characters) is added in the Vercel project settings. The bot must also be an administrator of the channel with permission to post.</p>}
        </>}
    </section>;
}
