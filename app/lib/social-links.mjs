/** Public FocusED accounts only. Bot credentials never belong in browser code. */
export const FOCUSED_SOCIAL_LINKS = Object.freeze([
    { id: 'bot', label: 'Telegram bot', href: 'https://t.me/focused_edu_bot' },
    { id: 'channel', label: 'Telegram channel', href: 'https://t.me/focused019' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/focused19' },
]);

export const socialLabels = {
    en: ['Connect with FocusED', 'Telegram bot', 'Telegram channel', 'LinkedIn'],
    uz: ['FocusED bilan bog‘lanish', 'Telegram bot', 'Telegram kanal', 'LinkedIn'],
    ru: ['FocusED в социальных сетях', 'Telegram-бот', 'Telegram-канал', 'LinkedIn'],
    ko: ['FocusED 소식 받기', 'Telegram 봇', 'Telegram 채널', 'LinkedIn'],
    zh: ['关注 FocusED', 'Telegram 机器人', 'Telegram 频道', 'LinkedIn'],
};
