import { NextResponse } from 'next/server';
import { getAdminClient } from '../../../lib/serverAuth';
import { adminIds, automationReady, createPostStore, handleAutomationWebhook } from '../../../lib/telegram-automation.mjs';
import { runQuestionRotation } from '../../../lib/telegram-channel.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 45;

const recent = new Map();
const settings = () => ({ token: process.env.TELEGRAM_AUTOMATION_BOT_TOKEN, secret: process.env.TELEGRAM_AUTOMATION_WEBHOOK_SECRET, admins: adminIds(process.env.TELEGRAM_AUTOMATION_ADMIN_IDS) });

export async function POST(request) {
    const config = settings();
    let response;
    if (!automationReady(config.token, config.secret, config.admins)) response = { status: 503, body: { error: 'Publishing bot is not configured.' } };
    else {
        const admin = getAdminClient();
        response = await handleAutomationWebhook(request, { ...config, recent, deps: {
            store: createPostStore(admin),
            async questionStats() { const { data, error } = await admin.rpc('channel_question_stats'); return error ? null : data?.[0] || null; },
            // Questions always come from the official bot; this adds one outside the usual slots.
            postQuestionNow: () => runQuestionRotation(admin, process.env.TELEGRAM_BOT_TOKEN, { force: true }),
        } });
    }
    return NextResponse.json(response.body, { status: response.status, headers: { ...(response.headers || {}), 'Cache-Control': 'no-store' } });
}
export function GET() {
    const config = settings();
    return NextResponse.json({ service: 'FocusED publishing bot', ready: automationReady(config.token, config.secret, config.admins) }, { headers: { 'Cache-Control': 'no-store' } });
}
