// Public destinations only. Telegram launch data is never an account credential.
import { TELEGRAM_FEATURES, TELEGRAM_FEATURE_GROUPS } from './telegram-features.mjs';

export const TELEGRAM_APP_PATH = '/telegram';
export { TELEGRAM_FEATURE_GROUPS };
export const TELEGRAM_APP_DESTINATIONS = TELEGRAM_FEATURES;

export function wantsTelegramBridge(pathname, hash, remembered) {
    return pathname === TELEGRAM_APP_PATH || remembered === '1' || /(?:^#|&)tgWebApp(?:Data|Platform|Version)=/.test(hash || '');
}

export function telegramDestination(value) {
    return TELEGRAM_APP_DESTINATIONS.find(item => item.key === value)?.href || TELEGRAM_APP_PATH;
}
