import dotenv from 'dotenv';
import path from 'node:path';
import { FOCUSED_ORIGIN, FOCUSED_BOT_USERNAME, STUDY_BOT_COMMANDS } from '../app/lib/focused-study-bot.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !['--dry-run', '--check', '--apply'].includes(args[0]))) throw new Error('Use --dry-run (default), --check or --apply.');
const mode = args[0] || '--dry-run';
const profile = {
    commands: STUDY_BOT_COMMANDS,
    description: 'Open FocusED inside Telegram: courses, exam preparation, paper creation and checking, classrooms, university planning, messages and community. Use your existing FocusED account. Plan limits apply. Read lessons and practice questions with worked answers right in the chat, or type a topic to search. Replies only when you write; daily questions are posted in the FocusED channel. ' + FOCUSED_ORIGIN + '/',
    short_description: 'FocusED in Telegram: lessons, practice questions with answers, exams and university planning.',
};
if (mode === '--dry-run') {
    console.log(JSON.stringify({ mode: 'dry-run', intendedBot: FOCUSED_BOT_USERNAME, profile, note: 'No network call or profile change. Webhook setup is separate.' }, null, 2));
} else {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error('TELEGRAM_BOT_TOKEN is missing.');
    const identity = await telegramRequest(token, 'getMe');
    if (identity.username !== FOCUSED_BOT_USERNAME) throw new Error('The token does not identify the intended FocusED bot. No profile was changed.');
    if (mode === '--apply') {
        await telegramRequest(token, 'setMyDescription', { description: profile.description });
        await telegramRequest(token, 'setMyShortDescription', { short_description: profile.short_description });
        await telegramRequest(token, 'setMyCommands', { commands: profile.commands, scope: { type: 'all_private_chats' } });
        await telegramRequest(token, 'setChatMenuButton', { menu_button: { type: 'web_app', text: 'Open FocusED', web_app: { url: FOCUSED_ORIGIN + '/telegram' } } });
    }
    const [description, shortDescription, commands, webhook, menu] = await Promise.all([
        telegramRequest(token, 'getMyDescription'), telegramRequest(token, 'getMyShortDescription'),
        telegramRequest(token, 'getMyCommands', { scope: { type: 'all_private_chats' } }),
        telegramRequest(token, 'getWebhookInfo'), telegramRequest(token, 'getChatMenuButton'),
    ]);
    const matches = description.description === profile.description && shortDescription.short_description === profile.short_description && JSON.stringify(commands) === JSON.stringify(profile.commands) && menu.type === 'web_app' && menu.web_app?.url === FOCUSED_ORIGIN + '/telegram';
    console.log(JSON.stringify({ mode, publicBot: 'https://t.me/' + identity.username, name: identity.first_name, metadataMatches: matches, commandCount: commands.length, webhookConfigured: Boolean(webhook.url), pendingUpdates: webhook.pending_update_count }, null, 2));
    if (!matches) process.exitCode = 1;
}
