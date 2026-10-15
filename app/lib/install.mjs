export const PLATFORM_ORIGIN = 'https://focused-edu.vercel.app';
export const ANDROID_PACKAGE = 'education.focused.android';

// Set only after the APK, its signature and the deployed association are verified.
export const ANDROID_DOWNLOAD = null;

let installOffer = null;
const installListeners = new Set();
export function getInstallOffer() { return installOffer; }
export function rememberInstallOffer(offer) {
    installOffer = offer;
    for (const listener of installListeners) listener(offer);
}
export function subscribeInstallOffer(listener) {
    installListeners.add(listener);
    return () => installListeners.delete(listener);
}

export function isStandalone(windowLike) {
    return Boolean(windowLike?.matchMedia?.('(display-mode: standalone)').matches || windowLike?.navigator?.standalone);
}
