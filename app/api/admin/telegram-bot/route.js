import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { createLimiter } from '../../../lib/rate-limit';
import { readTelegramStatus, registerTelegramWebhook, updateBotCommands } from '../../../lib/telegram-admin.mjs';
import { DEFAULT_CHANNEL, postQuestionOfTheDay } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const limiter = createLimiter(8, 60_000);
const settings = () => ({ token: process.env.TELEGRAM_BOT_TOKEN, secret: process.env.TELEGRAM_WEBHOOK_SECRET });
const channel = () => process.env.TELEGRAM_CHANNEL_ID || DEFAULT_CHANNEL;
const json = (body, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const daily = () => ({ channel: channel(), cronSecretSet: (process.env.CRON_SECRET || '').length >= 16 });

export async function GET(req) {
    try {
        const auth = await requireAuth(req, { permission: 'can_manage_settings' });
        if (!limiter(req, auth.profile.id).ok) throw new AuthError('Too many requests. Try again in a minute.', 429);
        return json({ ...(await readTelegramStatus(settings())), daily: daily() });
    } catch (error) { return authErrorResponse(error); }
}

export async function POST(req) {
    try {
        const auth = await requireAuth(req, { permission: 'can_manage_settings' });
        if (!limiter(req, auth.profile.id).ok) throw new AuthError('Too many requests. Try again in a minute.', 429);
        let body;
        try { body = await req.json(); } catch { throw new AuthError('Choose an action.', 400); }
        if (body?.action === 'register-webhook') {
            try { return json({ success: true, status: { ...(await registerTelegramWebhook(settings())), daily: daily() } }); }
            catch (error) { throw new AuthError(error.message, 502); }
        }
        if (body?.action === 'update-commands') {
            try { return json({ success: true, updated: await updateBotCommands(settings()) }); }
            catch (error) { throw new AuthError(error.message, 502); }
        }
        if (body?.action === 'post-test-quiz') {
            try { return json({ success: true, posted: await postQuestionOfTheDay({ token: settings().token, chatId: channel() }) }); }
            catch (error) { throw new AuthError(error.message + ' Make sure the bot is an administrator of the channel with permission to post.', 502); }
        }
        throw new AuthError('Choose an action.', 400);
    } catch (error) { return authErrorResponse(error); }
}
