import { FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME, STUDY_BOT_COMMANDS } from './focused-study-bot.mjs';
import { telegramRequest } from './telegram-client.mjs';
import { telegramWebhookReady } from './telegram-webhook.mjs';

export const WEBHOOK_URL = FOCUSED_ORIGIN + '/api/telegram';
export const ALLOWED_UPDATES = ['message', 'callback_query'];
export const MAX_CONNECTIONS = 4;
const cleanMessage = value => (typeof value === 'string' ? value.replace(/\s+/g, ' ').slice(0, 200) : '');

/** What the admin may see about the webhook. Telegram's own last-error text is kept (it names the HTTP status); no token or secret ever appears. */
export function webhookSummary(info) {
    const allowed = Array.isArray(info?.allowed_updates) ? info.allowed_updates : [];
    const allowedMatch = allowed.length === ALLOWED_UPDATES.length && ALLOWED_UPDATES.every(type => allowed.includes(type));
    const url = typeof info?.url === 'string' ? info.url : '';
    return {
        registered: Boolean(url),
        pointsHere: url === WEBHOOK_URL,
        matches: url === WEBHOOK_URL && allowedMatch && info.max_connections === MAX_CONNECTIONS,
        pendingUpdates: Number.isSafeInteger(info?.pending_update_count) ? info.pending_update_count : null,
        lastError: cleanMessage(info?.last_error_message),
        lastErrorAt: Number.isSafeInteger(info?.last_error_date) ? new Date(info.last_error_date * 1000).toISOString() : null,
    };
}

async function identify(api) {
    const identity = await api('getMe');
    if (identity?.username !== FOCUSED_BOT_USERNAME) throw new Error('The saved token belongs to a different bot, so nothing was changed.');
}

/** Read-only: is the bot configured here, and is Telegram pointed at the study webhook? */
export async function readTelegramStatus({ token, secret, fetchImpl = fetch }) {
    const configured = telegramWebhookReady(token, secret);
    const status = { bot: FOCUSED_BOT_USERNAME, endpoint: WEBHOOK_URL, tokenAndSecretSet: configured, reachable: false };
    if (!configured) return { ...status, problem: 'The bot token or webhook secret is missing or malformed in the server settings.' };
    const api = (method, payload) => telegramRequest(token, method, payload, { fetchImpl });
    try {
        await identify(api);
        const info = await api('getWebhookInfo');
        return { ...status, reachable: true, ...webhookSummary(info) };
    } catch (error) { return { ...status, problem: error.message }; }
}

/** The only change: setWebhook to our own endpoint. Refuses if the token is another bot's or an unrelated webhook is set. */
export async function registerTelegramWebhook({ token, secret, fetchImpl = fetch }) {
    if (!telegramWebhookReady(token, secret)) throw new Error('The bot token or webhook secret is missing or malformed in the server settings.');
    const api = (method, payload) => telegramRequest(token, method, payload, { fetchImpl });
    await identify(api);
    const before = await api('getWebhookInfo');
    if (typeof before?.url === 'string' && before.url && before.url !== WEBHOOK_URL) throw new Error('A different webhook is already registered for this bot, so nothing was changed.');
    const accepted = await api('setWebhook', { url: WEBHOOK_URL, secret_token: secret, allowed_updates: ALLOWED_UPDATES, drop_pending_updates: false, max_connections: MAX_CONNECTIONS });
    if (accepted !== true) throw new Error('Telegram did not confirm the change.');
    const summary = webhookSummary(await api('getWebhookInfo'));
    if (!summary.matches) throw new Error('Telegram accepted the change but the readback does not match.');
    return { bot: FOCUSED_BOT_USERNAME, endpoint: WEBHOOK_URL, tokenAndSecretSet: true, reachable: true, ...summary };
}

/** Puts the current command list (/menu, /sat, /learn ...) into Telegram's "/" menu for private chats. Only this list changes. */
export async function updateBotCommands({ token, secret, fetchImpl = fetch }) {
    if (!telegramWebhookReady(token, secret)) throw new Error('The bot token or webhook secret is missing or malformed in the server settings.');
    const api = (method, payload) => telegramRequest(token, method, payload, { fetchImpl });
    await identify(api);
    const scope = { type: 'all_private_chats' };
    if ((await api('setMyCommands', { commands: STUDY_BOT_COMMANDS, scope })) !== true) throw new Error('Telegram did not confirm the change.');
    const saved = await api('getMyCommands', { scope });
    if (JSON.stringify(saved) !== JSON.stringify(STUDY_BOT_COMMANDS)) throw new Error('Telegram accepted the change but the readback does not match.');
    return { commandCount: saved.length };
}
