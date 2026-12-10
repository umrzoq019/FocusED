import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getAdminClient } from '../../../lib/serverAuth';
import { dailyQuiz, publishDailyQuiz } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request) {
    const secret = process.env.CRON_SECRET;
    const expected = Buffer.from('Bearer ' + (secret || ''));
    const authorization = Buffer.from(request.headers.get('authorization') || '');
    if (!secret || authorization.length !== expected.length || !timingSafeEqual(authorization, expected)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const quiz = dailyQuiz();
        const delivery = await publishDailyQuiz(getAdminClient(), process.env.TELEGRAM_BOT_TOKEN, quiz);
        return NextResponse.json({ date: quiz.date, ...delivery }, { status: delivery.state === 'posted' ? 200 : 503 });
    } catch {
        return NextResponse.json({ error: 'Telegram publishing failed.' }, { status: 503 });
    }
}
