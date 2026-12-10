import { NextResponse } from 'next/server';
import { cronAuthorized, DEFAULT_CHANNEL, postQuestionOfTheDay } from '../../../lib/telegram-daily.mjs';
import { dayNumber } from '../../../lib/quick-question.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
let lastPostedDay = null; // Best effort against a duplicate delivery to the same warm instance; not a durable guarantee.

export async function GET(request) {
    const secret = process.env.CRON_SECRET;
    if (!secret) return NextResponse.json({ error: 'Daily post is not configured.' }, { status: 503 });
    if (!cronAuthorized(request.headers.get('authorization'), secret)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    const day = dayNumber();
    if (lastPostedDay === day) return NextResponse.json({ ok: true, skipped: 'already posted today' });
    try {
        const posted = await postQuestionOfTheDay({ token: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHANNEL_ID || DEFAULT_CHANNEL });
        lastPostedDay = day;
        return NextResponse.json({ ok: true, ...posted }, { headers: { 'Cache-Control': 'no-store' } });
    } catch { return NextResponse.json({ error: 'The daily question could not be posted.' }, { status: 502 }); }
}
