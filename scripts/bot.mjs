import TelegramBot from './lib/telegram-adapter.mjs';
import dotenv from 'dotenv';
import path from 'node:path';
import { dispatchStudyUpdate } from '../app/lib/focused-study-bot.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });
const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) throw new Error('TELEGRAM_BOT_TOKEN is missing. No bot has started.');
// A webhook and long polling must never compete for the same bot's updates.
const webhook = await telegramRequest(token, 'getWebhookInfo');
if (webhook.url) throw new Error('A Telegram webhook is configured. Standalone polling was not started.');
const identity = await telegramRequest(token, 'getMe');
const bot = new TelegramBot(token);
async function reply(update) {
    for (const action of dispatchStudyUpdate(update, { botUsername: identity.username })) await telegramRequest(token, action.method, action.payload);
}
bot.on('message', message => reply({ message }));
bot.on('callback_query', callback_query => reply({ callback_query }));
bot.on('polling_error', () => console.error('Telegram polling failed. Check access and ensure no second poller is running.'));
console.log('Starting the on-demand FocusED study companion. No AI, account database or broadcast worker is used.');
await bot.start();
