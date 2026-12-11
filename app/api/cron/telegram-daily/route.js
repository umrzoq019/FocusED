import { handleSchedule } from '@vercel/schedules';
import { getAdminClient } from '../../../lib/serverAuth';
import { dailyQuizzes, publishDailyQuiz } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const maxDuration = 60;

// Both schedules use the private schedule/v1beta trigger in vercel.json.
export const POST = handleSchedule(async ({ name, scheduledAt }) => {
    if (process.env.VERCEL_ENV !== 'production') return;
    const [today] = dailyQuizzes();
    const quiz = dailyQuizzes(scheduledAt.getTime()).find(item => item.schedule === name);
    if (!quiz || quiz.date !== today.date) return;
    const delivery = await publishDailyQuiz(getAdminClient(), process.env.TELEGRAM_BOT_TOKEN, quiz);
    if (delivery.state !== 'posted') throw new Error('Telegram daily quiz delivery: ' + delivery.state);
});
