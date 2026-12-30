import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { telegramRequest } from '../../../../scripts/lib/telegram-api.mjs';
import { getAdminClient } from '../../../lib/serverAuth';
import { FOCUSED_ORIGIN } from '../../../lib/focused-study-bot.mjs';
import { createPostStore, ensureAutomationWebhook, publishPost } from '../../../lib/telegram-automation.mjs';
import { runQuestionRotation } from '../../../lib/telegram-channel.mjs';
import { runDailyCatchUp } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

// Called every five minutes by a Supabase pg_cron job (pg_net) with a shared
// secret. Publishes due custom posts and keeps the question rotation going.
function authorized(request) {
    const expected = process.env.TELEGRAM_TICK_SECRET || '';
    const given = Buffer.from(request.headers.get('x-focused-tick-secret') || '');
    return expected.length >= 32 && given.length === Buffer.byteLength(expected) && timingSafeEqual(given, Buffer.from(expected));
}

export async function POST(request) {
    if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const admin = getAdminClient();
    const summary = { posts: [], daily: [], question: null };
    const automationToken = process.env.TELEGRAM_AUTOMATION_BOT_TOKEN;
    if (automationToken) {
        try { summary.webhook = await ensureAutomationWebhook(automationToken, process.env.TELEGRAM_AUTOMATION_WEBHOOK_SECRET, FOCUSED_ORIGIN); }
        catch { summary.webhook = 'unavailable'; }
        const store = createPostStore(admin);
        try {
            for (const { id } of await store.due(Date.now())) {
                const result = await publishPost(store, automationToken, id, { fromStatuses: ['scheduled'] });
                summary.posts.push({ id, state: result.state });
                if (result.post?.created_by && result.state !== 'unavailable') {
                    const text = result.state === 'posted' ? `Scheduled post #${id} is live: ${result.url}` : `Scheduled post #${id} was not published (${result.state}).`;
                    await telegramRequest(automationToken, 'sendMessage', { chat_id: result.post.created_by, text }).catch(() => {});
                }
            }
        } catch { summary.posts.push({ state: 'store_unavailable' }); }
    }
    try { summary.daily = await runDailyCatchUp(admin, process.env.TELEGRAM_BOT_TOKEN); }
    catch { summary.daily = [{ state: 'unavailable' }]; }
    try { summary.question = await runQuestionRotation(admin, process.env.TELEGRAM_BOT_TOKEN); }
    catch { summary.question = { state: 'unavailable' }; }
    return NextResponse.json(summary, { headers: { 'Cache-Control': 'no-store' } });
}
