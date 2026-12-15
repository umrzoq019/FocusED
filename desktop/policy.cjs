'use strict';
const PLATFORM_URL = 'https://focused-edu.vercel.app/';
const PLATFORM_ORIGIN = new URL(PLATFORM_URL).origin;
function isPlatformURL(raw) {
    try { const url = new URL(raw); return url.protocol === 'https:' && url.origin === PLATFORM_ORIGIN && !url.username && !url.password; }
    catch { return false; }
}
function externalURL(raw) {
    try {
        const url = new URL(raw);
        // Never send custom protocols, local files, embedded credentials or
        // local network addresses to the operating system's URL handler.
        if (url.protocol !== 'https:' || url.username || url.password || url.port || !url.hostname.includes('.') || /^(?:localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/i.test(url.hostname) || /^172\.(?:1[6-9]|2\d|3[01])\./.test(url.hostname) || /^\[/.test(url.hostname)) return null;
        return url.href;
    } catch { return null; }
}
function permissionAllowed(permission, origin, focused) {
    return isPlatformURL(origin) && focused === true && ['fullscreen', 'clipboard-sanitized-write'].includes(permission);
}
// Pages where entering full screen turns on the exam lock: a classroom
// assessment or a practice test. Reports, results lists and hubs are excluded.
function isExamURL(raw) {
    if (!isPlatformURL(raw)) return false;
    const path = new URL(raw).pathname.replace(/\/+$/, '');
    if (/^\/classroom\/[^/]+\/summative\/[^/]+$/.test(path)) return true;
    return /^\/mock-exams\/.+/.test(path) && !/^\/mock-exams\/(?:contest|history|mistakes|report)(?:\/|$)/.test(path);
}
const WEB_PREFERENCES = Object.freeze({ nodeIntegration: false, nodeIntegrationInWorker: false, contextIsolation: true, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, webviewTag: false, navigateOnDragDrop: false, partition: 'persist:focused' });
module.exports = { PLATFORM_URL, PLATFORM_ORIGIN, isPlatformURL, isExamURL, externalURL, permissionAllowed, WEB_PREFERENCES };
