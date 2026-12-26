import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Telegram study companion',
    description: 'Connect with the optional FocusED Telegram bot for quick daily practice questions right in Telegram.',
    path: '/telegram',
});

export default function TelegramLayout({ children }) {
    return children;
}
