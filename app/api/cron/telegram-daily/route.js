import { handleSchedule } from '@vercel/schedules';
import { getAdminClient } from '../../../lib/serverAuth';
import { dailyQuiz, publishDailyQuiz } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const maxDuration = 60;

// This function has only the private schedule/v1beta trigger in vercel.json.
export const POST = handleSchedule(async ({ name, scheduledAt }) => {
    if (process.env.VERCEL_ENV !== 'production' || name !== 'telegram-daily') return;
    const quiz = dailyQuiz();
    if (dailyQuiz(scheduledAt.getTime()).date !== quiz.date) return;
    const delivery = await publishDailyQuiz(getAdminClient(), process.env.TELEGRAM_BOT_TOKEN, quiz);
    if (delivery.state !== 'posted') throw new Error('Telegram daily quiz delivery: ' + delivery.state);
});
