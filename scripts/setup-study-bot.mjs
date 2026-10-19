import dotenv from 'dotenv';
import path from 'node:path';
import { FOCUSED_ORIGIN, STUDY_BOT_COMMANDS } from '../app/lib/focused-study-bot.mjs';
import { telegramRequest } from './lib/telegram-api.mjs';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });
const args = process.argv.slice(2);
if (args.length > 1 || (args.length && !['--dry-run', '--check', '--apply'].includes(args[0]))) throw new Error('Use --dry-run (default), --check or --apply.');
const mode = args[0] || '--dry-run';
const profile = {
    commands: STUDY_BOT_COMMANDS,
    description: 'FocusED study companion: original maths, IELTS strategy and data-representation micro-practice, checked answers, short study plans and website links. These are short tasks in existing study areas, not full courses or official exam grades. On-demand private replies only. No AI calls, account access, subscriptions or broadcasts. ' + FOCUSED_ORIGIN + '/',
    short_description: 'Original practice and study plans. On-demand replies; no broadcasts. ' + FOCUSED_ORIGIN + '/',
};
if (mode === '--dry-run') {
    console.log(JSON.stringify({ mode: 'dry-run', intendedBot: 'cwp_gulistan_bot', profile, note: 'No network call or profile change. Webhook setup is separate.' }, null, 2));
} else {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) throw new Error('TELEGRAM_BOT_TOKEN is missing.');
    const identity = await telegramRequest(token, 'getMe');
    if (identity.username !== 'cwp_gulistan_bot' || identity.first_name !== 'FocusED') throw new Error('The token does not identify the intended FocusED bot. No profile was changed.');
    if (mode === '--apply') {
        await telegramRequest(token, 'setMyDescription', { description: profile.description });
        await telegramRequest(token, 'setMyShortDescription', { short_description: profile.short_description });
        await telegramRequest(token, 'setMyCommands', { commands: profile.commands, scope: { type: 'all_private_chats' } });
        await telegramRequest(token, 'setChatMenuButton', { menu_button: { type: 'commands' } });
    }
    const [description, shortDescription, commands, webhook, menu] = await Promise.all([
        telegramRequest(token, 'getMyDescription'), telegramRequest(token, 'getMyShortDescription'),
        telegramRequest(token, 'getMyCommands', { scope: { type: 'all_private_chats' } }),
        telegramRequest(token, 'getWebhookInfo'), telegramRequest(token, 'getChatMenuButton'),
    ]);
    const matches = description.description === profile.description && shortDescription.short_description === profile.short_description && JSON.stringify(commands) === JSON.stringify(profile.commands) && menu.type === 'commands';
    console.log(JSON.stringify({ mode, publicBot: 'https://t.me/' + identity.username, name: identity.first_name, metadataMatches: matches, commandCount: commands.length, webhookConfigured: Boolean(webhook.url), pendingUpdates: webhook.pending_update_count }, null, 2));
    if (!matches) process.exitCode = 1;
}
