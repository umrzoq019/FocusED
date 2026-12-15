import { NextResponse } from 'next/server';
import { getAdminClient } from '../../lib/serverAuth';
import { createPrepLibrary, dispatchOfficialUpdate } from '../../lib/telegram-library.mjs';
import { handleTelegramWebhook, telegramWebhookReady } from '../../lib/telegram-webhook.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 45;

let library;
const prepLibrary = () => (library ||= createPrepLibrary(getAdminClient()));

export async function POST(request) {
    const response = await handleTelegramWebhook(request, { token: process.env.TELEGRAM_BOT_TOKEN, secret: process.env.TELEGRAM_WEBHOOK_SECRET, dispatch: (update, options) => dispatchOfficialUpdate(update, { ...options, library: prepLibrary() }) });
    return NextResponse.json(response.body, { status: response.status, headers: { ...response.headers, 'Cache-Control': 'no-store' } });
}
export function GET() {
    return NextResponse.json({ service: 'FocusED study bot', ready: telegramWebhookReady(process.env.TELEGRAM_BOT_TOKEN, process.env.TELEGRAM_WEBHOOK_SECRET) }, { headers: { 'Cache-Control': 'no-store' } });
}
