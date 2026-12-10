// The one Telegram client lives in the app so the server routes and these scripts share the same method allow-list and error redaction.
export { telegramRequest } from '../../app/lib/telegram-client.mjs';
