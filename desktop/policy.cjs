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
// While the exam lock is on, these keys do nothing: closing, reloading, navigating, opening developer
// tools or jumping to another page. Esc is never blocked, so a student can always leave full screen,
// which ends the lock and is recorded by the exam page.
function examLockBlocksKey(input) {
    if (!input || input.type !== 'keyDown') return false;
    const key = String(input.key || '');
    const upper = key.length === 1 ? key.toUpperCase() : key;
    const mod = input.control || input.meta;
    if (upper === 'Escape') return false;
    if (['F1', 'F3', 'F5', 'F6', 'F7', 'F11', 'F12', 'BrowserBack', 'BrowserForward', 'BrowserRefresh'].includes(upper)) return true;
    if (input.alt && ['F4', 'ArrowLeft', 'ArrowRight', 'Home'].includes(upper)) return true;
    if (mod && ['W', 'R', 'N', 'T', 'L', 'P', 'S', 'O', 'Q', 'H', 'M', 'J', 'U', 'F4', 'Tab', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '+', '-', '='].includes(upper)) return true;
    if (mod && input.shift && ['I', 'J', 'C', 'R', 'Delete'].includes(upper)) return true;
    return false;
}
module.exports = { PLATFORM_URL, PLATFORM_ORIGIN, isPlatformURL, isExamURL, externalURL, permissionAllowed, examLockBlocksKey, WEB_PREFERENCES };
