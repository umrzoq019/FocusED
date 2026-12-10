import { NextResponse } from 'next/server';
import { requireAuth, hasAdminPermission, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { channelReadiness, dailyQuiz, publishDailyQuiz, quizDelivery } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const maxDuration = 60;

async function settingsAdmin(request) {
    const auth = await requireAuth(request, { roles: ['admin'] });
    if (!hasAdminPermission(auth.profile, 'can_manage_settings')) {
        throw new AuthError('Settings-management access is required.', 403);
    }
    return auth.admin;
}

export async function GET(request) {
    try {
        const admin = await settingsAdmin(request);
        const quiz = dailyQuiz();
        const [bot, delivery] = await Promise.all([
            channelReadiness(process.env.TELEGRAM_BOT_TOKEN),
            quizDelivery(admin, quiz),
        ]);
        return NextResponse.json({
            date: quiz.date, prompt: quiz.question.prompt, imagePath: quiz.imagePath, bot, delivery,
            scheduleConfigured: Boolean(process.env.CRON_SECRET),
        }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}

export async function POST(request) {
    try {
        const admin = await settingsAdmin(request);
        const quiz = dailyQuiz();
        if (new URL(request.url).searchParams.get('date') !== quiz.date) {
            throw new AuthError('The daily question changed. Refresh the preview before publishing.', 409);
        }
        const delivery = await publishDailyQuiz(admin, process.env.TELEGRAM_BOT_TOKEN, quiz);
        return NextResponse.json({ delivery }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
