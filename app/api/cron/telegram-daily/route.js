import { handleSchedule } from '@vercel/schedules';
import { getAdminClient } from '../../../lib/serverAuth';
import { runQuestionRotation } from '../../../lib/telegram-channel.mjs';
import { dailyQuizzes, publishDailyQuiz } from '../../../lib/telegram-daily.mjs';

export const runtime = 'nodejs';
export const maxDuration = 60;

// All schedules use the private schedule/v1beta trigger in vercel.json.
// telegram-question-weekly posts the weekly channel question; the pg_cron tick
// claims the same slot, so whichever runs first posts and the other skips.
export const POST = handleSchedule(async ({ name, scheduledAt }) => {
    if (process.env.VERCEL_ENV !== 'production') return;
    if (name.startsWith('telegram-question-')) {
        const result = await runQuestionRotation(getAdminClient(), process.env.TELEGRAM_BOT_TOKEN);
        if (!['posted', 'done', 'exhausted'].includes(result.state)) throw new Error('Telegram question rotation: ' + result.state);
        return;
    }
    const [today] = dailyQuizzes();
    const quiz = dailyQuizzes(scheduledAt.getTime()).find(item => item.schedule === name);
    if (!quiz || quiz.date !== today.date) return;
    const delivery = await publishDailyQuiz(getAdminClient(), process.env.TELEGRAM_BOT_TOKEN, quiz);
    if (delivery.state !== 'posted') throw new Error('Telegram daily quiz delivery: ' + delivery.state);
});
