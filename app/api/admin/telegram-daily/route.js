import { NextResponse } from 'next/server';
import { requireAuth, hasAdminPermission, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { channelReadiness, dailyQuizzes, publishDailyQuiz, quizDelivery } from '../../../lib/telegram-daily.mjs';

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
        const quizzes = dailyQuizzes();
        const [bot, previews] = await Promise.all([
            channelReadiness(process.env.TELEGRAM_BOT_TOKEN),
            Promise.all(quizzes.map(async quiz => ({
                track: quiz.track, title: quiz.title, prompt: quiz.question.prompt,
                imagePath: quiz.imagePath, delivery: await quizDelivery(admin, quiz),
            }))),
        ]);
        return NextResponse.json({ date: quizzes[0].date, bot, quizzes: previews },
            { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}

export async function POST(request) {
    try {
        const admin = await settingsAdmin(request);
        const params = new URL(request.url).searchParams;
        const quiz = dailyQuizzes().find(item => item.track === params.get('track'));
        if (!quiz) throw new AuthError('Choose a quiz to publish.', 400);
        if (params.get('date') !== quiz.date) {
            throw new AuthError('The daily question changed. Refresh the preview before publishing.', 409);
        }
        const delivery = await publishDailyQuiz(admin, process.env.TELEGRAM_BOT_TOKEN, quiz);
        return NextResponse.json({ delivery }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
