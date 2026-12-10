/** Public FocusED accounts only. Bot credentials never belong in browser code. */
export const FOCUSED_SOCIAL_LINKS = Object.freeze([
    { id: 'bot', label: 'Telegram bot', href: 'https://t.me/focused_edu_bot' },
    { id: 'channel', label: 'Telegram channel', href: 'https://t.me/focused019' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/focused.019/' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/focused19' },
]);

export const socialLabels = {
    en: ['Connect with FocusED', 'Telegram bot', 'Telegram channel', 'Instagram', 'LinkedIn'],
    uz: ['FocusED bilan bog‘lanish', 'Telegram bot', 'Telegram kanal', 'Instagram', 'LinkedIn'],
    ru: ['FocusED в социальных сетях', 'Telegram-бот', 'Telegram-канал', 'Instagram', 'LinkedIn'],
    ko: ['FocusED 소식 받기', 'Telegram 봇', 'Telegram 채널', 'Instagram', 'LinkedIn'],
    zh: ['关注 FocusED', 'Telegram 机器人', 'Telegram 频道', 'Instagram', 'LinkedIn'],
};
