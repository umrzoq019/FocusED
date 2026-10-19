import dotenv from 'dotenv';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { FOCUSED_ORIGIN } from '../app/lib/focused-study-bot.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

export const STUDY_WEBHOOK_URL = FOCUSED_ORIGIN + '/api/telegram';
const ALLOWED_UPDATES = ['message', 'callback_query'];
const validDeployment = value => /^dpl_[A-Za-z0-9]+$/.test(value || '');
const validSecret = value => /^[A-Za-z0-9_-]{32,256}$/.test(value || '');

async function publicRequest(url, options, fetchImpl) {
    try {
        return await fetchImpl(url, { ...options, cache: 'no-store', redirect: 'manual', signal: AbortSignal.timeout(15000) });
    } catch { throw new Error('The public production preflight could not be reached.'); }
}

function webhookSummary(info) {
    const allowed = Array.isArray(info.allowed_updates) ? info.allowed_updates : [];
    const allowedUpdatesMatch = allowed.length === ALLOWED_UPDATES.length && ALLOWED_UPDATES.every(type => allowed.includes(type));
    return {
        webhookConfigured: Boolean(info.url),
        webhookMatches: info.url === STUDY_WEBHOOK_URL && allowedUpdatesMatch && info.max_connections === 4,
        allowedUpdates: allowed.map(type => ALLOWED_UPDATES.includes(type) ? type : 'other'),
        allowedUpdatesMatch,
        maxConnections: Number.isSafeInteger(info.max_connections) ? info.max_connections : null,
        pendingUpdates: Number.isSafeInteger(info.pending_update_count) ? info.pending_update_count : null,
        lastErrorPresent: Boolean(info.last_error_date || info.last_error_message || info.last_synchronization_error_date),
    };
}

/** The only mutation is a guarded setWebhook call; no messages or profile changes. */
export async function configureStudyWebhook({ mode = '--check', expectedDeployment, token, secret, fetchImpl = fetch } = {}) {
    if (!['--check', '--apply'].includes(mode)) throw new Error('Use --check (default) or --apply.');
    if (!token || typeof token !== 'string') throw new Error('TELEGRAM_BOT_TOKEN is missing.');
    if (expectedDeployment && !validDeployment(expectedDeployment)) throw new Error('EXPECTED_DPL must be an exact deployment identifier.');
    if (mode === '--apply' && !validDeployment(expectedDeployment)) throw new Error('--apply requires EXPECTED_DPL with the exact verified production deployment.');
    if (mode === '--apply' && !validSecret(secret)) throw new Error('TELEGRAM_WEBHOOK_SECRET must be 32–256 letters, digits, underscores or hyphens.');

    const api = (method, payload) => telegramRequest(token, method, payload, { fetchImpl });
    const identity = await api('getMe');
    if (identity?.username !== 'cwp_gulistan_bot' || identity?.first_name !== 'FocusED') throw new Error('The token does not identify the intended FocusED bot. No webhook was changed.');

    const homepage = await publicRequest(FOCUSED_ORIGIN + '/', { headers: { Accept: 'text/html', 'Cache-Control': 'no-cache' } }, fetchImpl);
    if (homepage.status !== 200) throw new Error('The production homepage is not publicly available.');
    let html;
    try { html = await homepage.text(); } catch { throw new Error('The production homepage could not be read.'); }
    const deployments = [...html.matchAll(/data-dpl-id=["'](dpl_[A-Za-z0-9]+)["']/g)].map(match => match[1]);
    const observedDeployment = deployments[0];
    if (!observedDeployment || deployments.some(value => value !== observedDeployment)) throw new Error('The production deployment identifier is missing or inconsistent.');
    if (expectedDeployment && observedDeployment !== expectedDeployment) throw new Error('The production alias does not match EXPECTED_DPL. No webhook was changed.');

    const readyResponse = await publicRequest(STUDY_WEBHOOK_URL, { headers: { Accept: 'application/json' } }, fetchImpl);
    let readiness;
    try { readiness = await readyResponse.json(); } catch { throw new Error('The production webhook readiness response is invalid.'); }
    if (readyResponse.status !== 200 || readiness?.service !== 'FocusED study bot' || readiness.ready !== true) throw new Error('The production study webhook is not ready. No webhook was changed.');
    const unauthorized = await publicRequest(STUDY_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }, fetchImpl);
    if (unauthorized.status !== 401) throw new Error('The production study webhook did not reject an unauthenticated request. No webhook was changed.');

    let info = await api('getWebhookInfo');
    if (!info || typeof info.url !== 'string') throw new Error('Telegram returned invalid webhook status.');
    if (info.url && info.url !== STUDY_WEBHOOK_URL) throw new Error('An unrelated Telegram webhook is already configured. No webhook was changed.');
    if (mode === '--apply') {
        const accepted = await api('setWebhook', {
            url: STUDY_WEBHOOK_URL, secret_token: secret, allowed_updates: ALLOWED_UPDATES,
            drop_pending_updates: false, max_connections: 4,
        });
        if (accepted !== true) throw new Error('Telegram did not confirm the webhook change.');
        info = await api('getWebhookInfo');
        if (!info || typeof info.url !== 'string') throw new Error('Telegram returned invalid webhook readback.');
        if (!webhookSummary(info).webhookMatches) throw new Error('Telegram webhook readback does not match the intended configuration.');
    }
    return {
        mode, publicBot: 'https://t.me/cwp_gulistan_bot', endpoint: STUDY_WEBHOOK_URL,
        observedDeployment, deploymentMatches: expectedDeployment ? observedDeployment === expectedDeployment : null,
        productionReady: true, unauthenticatedRequestsRejected: true, ...webhookSummary(info),
    };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
    dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });
    try {
        const args = process.argv.slice(2);
        if (args.length > 1) throw new Error('Use --check (default) or --apply.');
        const report = await configureStudyWebhook({ mode: args[0] || '--check', expectedDeployment: process.env.EXPECTED_DPL, token: process.env.TELEGRAM_BOT_TOKEN, secret: process.env.TELEGRAM_WEBHOOK_SECRET });
        console.log(JSON.stringify(report, null, 2));
        if (!report.webhookMatches) process.exitCode = 1;
    } catch (error) {
        // Errors are generated locally or redacted by telegramRequest; never print causes or request payloads.
        console.error(error.message);
        process.exitCode = 1;
    }
}
