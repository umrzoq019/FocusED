export const PLATFORM_ORIGIN = 'https://focused-edu.vercel.app';
export const ANDROID_PACKAGE = 'education.focused.android';

// Set only after the APK, its signature and the deployed association are verified.
export const ANDROID_DOWNLOAD = Object.freeze({
    url: '/downloads/FocusED-1.0.0-android.apk', version: '1.0.0',
    sha256: '1f021912ce867b878c3cbe162a1514e9884e37aeaf0f19bd4f982ce9c1b58cb4',
    bytes: 3772763,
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
