import { timingSafeEqual } from 'node:crypto';
import { telegramRequest } from '../../scripts/lib/telegram-api.mjs';
import { FOCUSED_BOT_USERNAME } from './focused-study-bot.mjs';
import { channelChatId, channelUrl } from './telegram-daily.mjs';
import { clip, englishOnlyProblem, formatTashkent, parseTashkentTime } from './telegram-text.mjs';

// @fclaudeautomationbot: the FocusED publishing bot. Channel admins listed in
// TELEGRAM_AUTOMATION_ADMIN_IDS draft, schedule and publish English posts to
// the FocusED channel from a private chat. Everyone else gets a pointer to
// the study bot. Scheduled posts are published by /api/telegram/tick.

export const AUTOMATION_BOT_USERNAME = 'fclaudeautomationbot';
const BUTTON_LINE = /^\s*\[([^\]\n]{1,40})\]\((https:\/\/[^\s)]{1,300})\)\s*$/;

export function adminIds(value) {
    return new Set(String(value || '').split(',').map(part => part.trim()).filter(part => /^\d{1,15}$/.test(part)).map(Number));
}
export const automationReady = (token, secret, admins) => /^\d+:[A-Za-z0-9_-]{20,}$/.test(token || '') && /^[A-Za-z0-9_-]{32,256}$/.test(secret || '') && admins.size > 0;
function sameSecret(value, expected) {
    const left = Buffer.from(value || ''), right = Buffer.from(expected || '');
    return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

/** Split a draft into body text, its entities and trailing [Label](https://…) buttons. */
export function parseDraft(raw, rawEntities = [], prefixLength = 0) {
    const lines = String(raw || '').slice(prefixLength).replace(/\s+$/, '').split('\n');
    const buttons = [];
    while (lines.length && BUTTON_LINE.test(lines.at(-1))) {
        const [, text, url] = BUTTON_LINE.exec(lines.pop());
        buttons.unshift({ text: text.trim(), url });
    }
    const untrimmed = lines.join('\n');
    const lead = untrimmed.length - untrimmed.trimStart().length;
    const text = untrimmed.trim();
    const entities = (Array.isArray(rawEntities) ? rawEntities : [])
        .filter(entity => entity && entity.type !== 'bot_command' && Number.isInteger(entity.offset) && Number.isInteger(entity.length))
        .map(entity => ({ ...entity, offset: entity.offset - prefixLength - lead }))
        .filter(entity => entity.offset >= 0 && entity.offset + entity.length <= text.length)
        .slice(0, 100);
    return { text, entities, buttons: buttons.slice(0, 3) };
}

// Links are added as text at the end of the post, not as inline buttons: Telegram hides the comments
// button on a channel post that has an inline keyboard.
export function withLinks(text = '', entities = [], buttons = []) {
    if (!buttons?.length) return { text, entities };
    let out = text ? text + '\n' : '';
    const extra = [];
    for (const button of buttons) {
        out += '\n';
        extra.push({ type: 'text_link', offset: out.length, length: button.text.length, url: button.url });
        out += button.text;
    }
    return { text: out, entities: [...entities, ...extra] };
}

export function postPayload(post, chatId = channelChatId) {
    const { text, entities } = withLinks(post.text || '', post.entities || [], post.buttons);
    if (post.photo_file_id) return { method: 'sendPhoto', payload: { chat_id: chatId, photo: post.photo_file_id, ...(text ? { caption: text, caption_entities: entities } : {}) } };
    return { method: 'sendMessage', payload: { chat_id: chatId, text, entities } };
}

function validateDraft(draft, photo) {
    if (!draft.text && !photo) return 'Send some text or a photo to draft a post.';
    const length = withLinks(draft.text, [], draft.buttons).text.length;
    if (photo && length > 1024) return `A photo caption can be up to 1024 characters, links included; this one is ${length}.`;
    if (length > 4096) return 'A post can be up to 4096 characters, links included.';
    const problem = draft.text && englishOnlyProblem(draft.text);
    if (problem) return `Channel posts are English only, and ${problem}. Rewrite it in English and send it again.`;
    return null;
}

const HELP = `FocusED publishing bot

Send me any text or photo (with a caption) and I will draft a channel post. You get a preview with buttons to publish now, schedule or cancel.

Add up to three links as the last lines of the text. They are posted as links at the end of the post, not buttons, so the comments stay open:
[Open FocusED](https://focused-edu.vercel.app)

/post text — draft a post (same as sending the text)
/schedule 12 2026-12-20 18:00 — schedule draft 12 (Tashkent time; "18:00" means the next 18:00)
/queue — scheduled posts
/cancel 12 — cancel a draft or scheduled post
/stats — question rotation and queue status
/quiznow — post the next practice question now

Posts must be in English. Text formatting (bold, italic, links) is kept.`;

function controls(post) {
    const at18 = parseTashkentTime('18:00'), at10 = parseTashkentTime('10:00');
    return {
        inline_keyboard: [
            [{ text: 'Publish now', callback_data: `P:pub:${post.id}` }],
            [{ text: 'Schedule ' + formatTashkent(at10).slice(5, 16), callback_data: `P:at:${post.id}:1000` }, { text: 'Schedule ' + formatTashkent(at18).slice(5, 16), callback_data: `P:at:${post.id}:1800` }],
            [{ text: 'Cancel draft', callback_data: `P:del:${post.id}` }],
        ],
    };
}

/** Database access for posts; service-role client only. */
export function createPostStore(admin) {
    const table = () => admin.from('telegram_channel_posts');
    const one = async query => { const { data, error } = await query; if (error) throw new Error('The post store is unavailable.'); return data; };
    return {
        create: row => one(table().insert(row).select().single()),
        get: id => one(table().select().eq('id', id).maybeSingle()),
        update: (id, patch, fromStatuses) => { let q = table().update(patch).eq('id', id); if (fromStatuses) q = q.in('status', fromStatuses); return one(q.select().maybeSingle()); },
        scheduled: () => one(table().select('id,text,photo_file_id,publish_at').eq('status', 'scheduled').order('publish_at').limit(20)),
        due: now => one(table().select('id').eq('status', 'scheduled').lte('publish_at', new Date(now).toISOString()).order('publish_at').limit(5)),
    };
}

/** Publish one post to the channel; claims it first so it is sent once. */
export async function publishPost(store, token, id, { request = telegramRequest, fromStatuses = ['draft', 'scheduled'] } = {}) {
    const post = await store.update(id, { status: 'sending' }, fromStatuses);
    if (!post) return { state: 'unavailable' };
    const problem = englishOnlyProblem(post.text);
    if (problem) { await store.update(id, { status: 'failed', error: 'Not English: ' + problem }); return { state: 'rejected', reason: problem }; }
    const { method, payload } = postPayload(post);
    try {
        const result = await request(token, method, payload);
        await store.update(id, { status: 'posted', message_id: result.message_id, posted_at: new Date().toISOString(), error: null });
        return { state: 'posted', url: channelUrl + '/' + result.message_id, post };
    } catch (error) {
        await store.update(id, error.telegramRejected ? { status: 'failed', error: clip(error.message, 200) } : { status: 'scheduled', publish_at: post.publish_at || new Date().toISOString(), error: clip(error.message, 200) });
        return { state: error.telegramRejected ? 'failed' : 'retry', post };
    }
}

/** Handle one update for the publishing bot. Side effects go through deps. */
export async function dispatchAutomationUpdate(update, { admins, store, token, request = telegramRequest, now = Date.now(), questionStats, postQuestionNow }) {
    const reply = (chatId, text, extra = {}) => request(token, 'sendMessage', { chat_id: chatId, text, link_preview_options: { is_disabled: true }, ...extra });
    const query = update?.callback_query;
    if (query) {
        const chatId = query.message?.chat?.id;
        const ack = text => request(token, 'answerCallbackQuery', { callback_query_id: query.id, ...(text ? { text } : {}) });
        if (query.message?.chat?.type !== 'private' || query.from?.id !== chatId || !admins.has(query.from?.id)) return ack('Only FocusED channel admins can use these buttons.');
        const match = /^P:(pub|del|at):(\d{1,12})(?::(\d{4}))?$/.exec(query.data || '');
        if (!match) return ack('This button is no longer available.');
        const id = Number(match[2]);
        if (match[1] === 'pub') {
            const result = await publishPost(store, token, id, { request });
            await ack(result.state === 'posted' ? 'Published' : 'Not published');
            return reply(chatId, result.state === 'posted' ? `Published: ${result.url}` : result.state === 'rejected' ? `Not published: channel posts are English only, and ${result.reason}.` : `Post ${id} was not published (${result.state}). It may already be published or cancelled; see /queue.`);
        }
        if (match[1] === 'del') {
            const post = await store.update(id, { status: 'cancelled' }, ['draft', 'scheduled']);
            await ack(post ? 'Cancelled' : 'Already handled');
            return reply(chatId, post ? `Post ${id} cancelled.` : `Post ${id} was already published or cancelled.`);
        }
        const at = parseTashkentTime(match[3].slice(0, 2) + ':' + match[3].slice(2), now);
        const post = at && await store.update(id, { status: 'scheduled', publish_at: new Date(at).toISOString() }, ['draft', 'scheduled']);
        await ack(post ? 'Scheduled' : 'Not scheduled');
        return reply(chatId, post ? `Post ${id} is scheduled for ${formatTashkent(at)}. /queue shows everything scheduled.` : `Post ${id} could not be scheduled; it may already be published or cancelled.`);
    }

    const message = update?.message;
    if (!message || message.chat?.type !== 'private' || message.from?.id !== message.chat.id || message.from?.is_bot) return null;
    const chatId = message.chat.id;
    if (!admins.has(message.from.id)) return reply(chatId, `This bot publishes to the FocusED channel (${channelUrl.replace('https://', '')}) and only takes posts from its admins.\n\nFor lessons and practice questions, open @${FOCUSED_BOT_USERNAME}.`);

    const raw = typeof message.text === 'string' ? message.text : typeof message.caption === 'string' ? message.caption : '';
    const entities = message.entities || message.caption_entities || [];
    const photo = Array.isArray(message.photo) && message.photo.length ? message.photo.at(-1).file_id : null;
    const command = /^\/([a-z_]+)(?:@[a-z0-9_]+)?(?:\s+|$)/i.exec(raw);
    const name = command?.[1].toLowerCase();
    const args = command ? raw.slice(command[0].length).trim() : '';

    if (name === 'start' || name === 'help') return reply(chatId, HELP);
    if (name === 'queue') {
        const rows = await store.scheduled();
        if (!rows.length) return reply(chatId, 'Nothing is scheduled. Send a text or photo to draft a post.');
        return reply(chatId, 'Scheduled posts\n\n' + rows.map(row => `#${row.id} · ${formatTashkent(Date.parse(row.publish_at))}${row.photo_file_id ? ' · photo' : ''}\n${clip(row.text || '(photo only)', 80)}`).join('\n\n') + '\n\nCancel one with /cancel <number>.');
    }
    if (name === 'cancel') {
        if (!/^\d{1,12}$/.test(args)) return reply(chatId, 'Use /cancel 12 with the post number from /queue.');
        const post = await store.update(Number(args), { status: 'cancelled' }, ['draft', 'scheduled']);
        return reply(chatId, post ? `Post ${args} cancelled.` : `Post ${args} is not a draft or scheduled post.`);
    }
    if (name === 'schedule') {
        const match = /^(\d{1,12})\s+(.+)$/.exec(args);
        const at = match && parseTashkentTime(match[2], now);
        if (!match || !at) return reply(chatId, 'Use /schedule 12 2026-12-20 18:00 or /schedule 12 18:00 (Tashkent time).');
        if (at <= now) return reply(chatId, 'Choose a time in the future.');
        const post = await store.update(Number(match[1]), { status: 'scheduled', publish_at: new Date(at).toISOString() }, ['draft', 'scheduled']);
        return reply(chatId, post ? `Post ${match[1]} is scheduled for ${formatTashkent(at)}.` : `Post ${match[1]} is not a draft or scheduled post.`);
    }
    if (name === 'stats') {
        const [stats, rows] = await Promise.all([questionStats ? questionStats() : null, store.scheduled()]);
        return reply(chatId, `Question rotation: ${stats ? `${stats.posted} posted, ${stats.remaining} still to post` : 'unavailable'}.\nQuestions go out at 10:00, 16:00 and 21:00 Tashkent; SAT quizzes at 13:00 and 18:00.\nScheduled custom posts: ${rows.length}.`);
    }
    if (name === 'quiznow') {
        const result = postQuestionNow ? await postQuestionNow() : { state: 'unavailable' };
        return reply(chatId, result.state === 'posted' ? `Posted ${channelUrl}/${result.messageId}` : `No question was posted (${result.state}).`);
    }
    if (command && name !== 'post') return reply(chatId, 'Unknown command. /help lists what I can do.');

    const prefix = command ? command[0].length : 0;
    const draft = parseDraft(raw, entities, prefix);
    const problem = validateDraft(draft, photo);
    if (problem) return reply(chatId, problem);
    const post = await store.create({ status: 'draft', text: draft.text, entities: draft.entities, buttons: draft.buttons, photo_file_id: photo, created_by: message.from.id });
    const preview = postPayload(post, chatId);
    await request(token, preview.method, preview.payload);
    return reply(chatId, `Draft #${post.id} above is exactly how it will look in the channel.`, { reply_markup: controls(post) });
}

/** Webhook entry: verifies Telegram's secret header, then dispatches. */
export async function handleAutomationWebhook(request, { token, secret, admins, deps, recent }) {
    if (!automationReady(token, secret, admins)) return { status: 503, body: { error: 'Publishing bot is not configured.' } };
    if (!sameSecret(request.headers.get('x-telegram-bot-api-secret-token'), secret)) return { status: 401, body: { error: 'Unauthorized webhook.' } };
    let update;
    try {
        const body = await request.text();
        if (Buffer.byteLength(body, 'utf8') > 65536) return { status: 413, body: { error: 'Update is too large.' } };
        update = JSON.parse(body);
    } catch { return { status: 400, body: { error: 'Invalid update.' } }; }
    if (!update || !Number.isSafeInteger(update.update_id)) return { status: 400, body: { error: 'Invalid update identifier.' } };
    if (recent.has(update.update_id)) return { status: 200, body: { ok: true, duplicate: true } };
    while (recent.size >= 2000) recent.delete(recent.keys().next().value);
    recent.set(update.update_id, Date.now());
    try {
        await dispatchAutomationUpdate(update, { admins, token, ...deps });
        return { status: 200, body: { ok: true } };
    } catch (error) {
        // A rejected reply (for example a blocked chat) must not cause a retry loop.
        if (error.telegramRejected) return { status: 200, body: { ok: true, rejected: true } };
        recent.delete(update.update_id);
        return { status: 503, body: { error: 'The update could not be handled.' }, headers: { 'Retry-After': '5' } };
    }
}

export const AUTOMATION_WEBHOOK_PATH = '/api/telegram/automation';
export const AUTOMATION_COMMANDS = [
    ['post', 'Draft a channel post'], ['schedule', 'Schedule a draft: /schedule 12 18:00'], ['queue', 'Scheduled posts'],
    ['cancel', 'Cancel a draft or scheduled post'], ['stats', 'Question rotation and queue status'],
    ['quiznow', 'Post the next practice question now'], ['help', 'How the publishing bot works'],
].map(([command, description]) => ({ command, description }));

/** Self-healing setup: points the publishing bot's webhook at this deployment. */
export async function ensureAutomationWebhook(token, secret, origin, request = telegramRequest) {
    if (!/^[A-Za-z0-9_-]{32,256}$/.test(secret || '')) return 'missing_secret';
    const url = origin + AUTOMATION_WEBHOOK_PATH;
    const info = await request(token, 'getWebhookInfo');
    if (info?.url === url) return 'ok';
    await request(token, 'setWebhook', { url, secret_token: secret, allowed_updates: ['message', 'callback_query'], max_connections: 4 });
    await request(token, 'setMyCommands', { commands: AUTOMATION_COMMANDS, scope: { type: 'all_private_chats' } });
    return 'configured';
}
