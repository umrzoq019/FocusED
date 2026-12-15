import { timingSafeEqual } from 'node:crypto';
import { FOCUSED_BOT_USERNAME } from './focused-study-bot.mjs';

const seen = new Map();
const configured = (token, secret) => /^\d+:[A-Za-z0-9_-]{20,}$/.test(token || '') && /^[A-Za-z0-9_-]{32,256}$/.test(secret || '');
export const telegramWebhookReady = (token, secret) => configured(token, secret);
function sameSecret(value, expected) {
    const left = Buffer.from(value || ''), right = Buffer.from(expected);
    return left.length === right.length && timingSafeEqual(left, right);
}

/** Private, user-initiated study only. No account lookup or stored chat history.
 * The dispatcher may read public FocusED preparation content. */
export async function handleTelegramWebhook(request, { token, secret, dispatch, fetchImpl = fetch, recent = seen, now = Date.now() }) {
    const reply = (status, body, headers = {}) => ({ status, body, headers });
    if (!configured(token, secret)) return reply(503, { error: 'Study bot is not configured.' });
    if (!sameSecret(request.headers.get('x-telegram-bot-api-secret-token'), secret)) return reply(401, { error: 'Unauthorized webhook.' });
    let update;
    try {
        const body = await request.text();
        if (Buffer.byteLength(body, 'utf8') > 32768) return reply(413, { error: 'Update is too large.' });
        update = JSON.parse(body);
    } catch { return reply(400, { error: 'Invalid update.' }); }
    if (!update || !Number.isSafeInteger(update.update_id) || update.update_id < 0) return reply(400, { error: 'Invalid update identifier.' });
    const message = update.callback_query?.message || update.message;
    const sender = update.callback_query?.from || update.message?.from;
    if (message?.chat?.type !== 'private' || !Number.isSafeInteger(message.chat.id) || sender?.is_bot) return reply(200, { ok: true, ignored: true });
    for (const [id, expires] of recent) if (expires <= now) recent.delete(id);
    if (recent.has(update.update_id)) return reply(200, { ok: true, duplicate: true });
    while (recent.size >= 5000) recent.delete(recent.keys().next().value);
    recent.set(update.update_id, now + 600000);
    try {
        const actions = await dispatch(update, { botUsername: FOCUSED_BOT_USERNAME });
        if (!Array.isArray(actions) || actions.length > 4) throw new Error('Invalid bot actions.');
        for (const action of actions) {
            if (action.method === 'sendMessage') {
                if (String(action.payload?.chat_id) !== String(message.chat.id) || typeof action.payload.text !== 'string' || !action.payload.text || action.payload.text.length > 4096) throw new Error('Invalid message destination or size.');
            } else if (action.method === 'editMessageText') {
                const own = update.callback_query?.message;
                if (!own || String(action.payload?.chat_id) !== String(message.chat.id) || action.payload.message_id !== own.message_id || typeof action.payload.text !== 'string' || !action.payload.text || action.payload.text.length > 4096) throw new Error('Invalid edit destination or size.');
            } else if (action.method === 'answerCallbackQuery') {
                if (!update.callback_query?.id || action.payload?.callback_query_id !== update.callback_query.id) throw new Error('Invalid callback destination.');
            } else throw new Error('Unsupported bot action.');
        }
        let sent = 0;
        for (const action of actions) {
            const response = await fetchImpl(`https://api.telegram.org/bot${token}/${action.method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(action.payload), signal: AbortSignal.timeout(10000) });
            const data = await response.json();
            if (response.status === 403 || data.error_code === 403) continue; // User blocked/stopped the bot.
            if (action.method === 'editMessageText' && data.error_code === 400) continue; // Unchanged or too old to edit.
            if (!response.ok || data.ok !== true) throw new Error('Telegram did not accept the response.');
            sent++;
        }
        return reply(200, { ok: true, sent });
    } catch {
        recent.delete(update.update_id);
        // Telegram may retry. Deduplication is best-effort per warm worker;
        // there is deliberately no claim of durable exactly-once delivery.
        return reply(503, { error: 'The study response could not be delivered.' }, { 'Retry-After': '5' });
    }
}
