export const PLATFORM_ORIGIN = 'https://focused-edu.vercel.app';
export const ANDROID_PACKAGE = 'education.focused.android';

// Set only after the APK, its signature and the deployed association are verified.
export const ANDROID_DOWNLOAD = Object.freeze({
    url: '/downloads/FocusED-1.1.0-android.apk', version: '1.1.0',
    sha256: 'a13e0e1c8b30e643794f2ded8aaa8a9ae9804b9cd547c3b36cb5162da35fb7a5',
    bytes: 3767419,
});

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
