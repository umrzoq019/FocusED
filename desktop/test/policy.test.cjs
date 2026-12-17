const test = require('node:test');
const assert = require('node:assert/strict');
const { PLATFORM_URL, isPlatformURL, externalURL, permissionAllowed, WEB_PREFERENCES } = require('../policy.cjs');
test('the desktop window is restricted to the exact HTTPS production origin', () => {
    assert.equal(isPlatformURL(PLATFORM_URL + 'courses?course=one'), true);
    for (const url of ['http://focused-edu.vercel.app', 'https://focused-edu.vercel.app.evil.example', 'https://focused-edu.vercel.app@evil.example', 'https://evil@focused-edu.vercel.app/', 'file:///etc/passwd', 'javascript:alert(1)', 'data:text/html,hello', 'https://focused-edu.vercel.app:444']) assert.equal(isPlatformURL(url), false, url);
});
test('external browser URLs exclude custom protocols, credentials and local addresses', () => {
    assert.equal(externalURL('https://www.cambridgeinternational.org/programmes-and-qualifications/'), 'https://www.cambridgeinternational.org/programmes-and-qualifications/');
    for (const url of ['file:///C:/windows/system32/cmd.exe', 'javascript:alert(1)', 'ms-settings:defaultapps', 'http://example.com', 'https://user:password@example.com', 'https://127.0.0.1', 'https://10.0.0.3', 'https://172.16.0.1', 'https://192.168.1.1', 'https://[::1]', 'https://intranet', 'https://example.com:444']) assert.equal(externalURL(url), null, url);
});
test('permissions require the foreground platform and default to denial', () => {
    for (const permission of ['fullscreen', 'clipboard-sanitized-write']) { assert.equal(permissionAllowed(permission, PLATFORM_URL, true), true); assert.equal(permissionAllowed(permission, PLATFORM_URL, false), false); assert.equal(permissionAllowed(permission, 'https://other.example', true), false); }
    for (const permission of ['camera', 'media', 'microphone', 'notifications', 'geolocation', 'clipboard-read', 'midiSysex', 'unknown']) assert.equal(permissionAllowed(permission, PLATFORM_URL, true), false);
});
test('remote renderer has no Node or webview access and retains Chromium isolation', () => {
    assert.equal(WEB_PREFERENCES.nodeIntegration, false); assert.equal(WEB_PREFERENCES.nodeIntegrationInWorker, false); assert.equal(WEB_PREFERENCES.contextIsolation, true); assert.equal(WEB_PREFERENCES.sandbox, true); assert.equal(WEB_PREFERENCES.webSecurity, true); assert.equal(WEB_PREFERENCES.allowRunningInsecureContent, false); assert.equal(WEB_PREFERENCES.webviewTag, false); assert.equal(WEB_PREFERENCES.navigateOnDragDrop, false); assert.equal(WEB_PREFERENCES.preload, undefined);
});
test('the exam lock applies only to assessment and practice-test pages on the platform', () => {
    const { isExamURL } = require('../policy.cjs');
    for (const path of ['classroom/c1/summative/s1', 'classroom/c1/summative/s1/', 'mock-exams/sat/practice-1', 'mock-exams/ielts/reading-1', 'mock-exams/sat/adaptive']) assert.equal(isExamURL(PLATFORM_URL + path), true, path);
    for (const path of ['', 'mock-exams', 'mock-exams/', 'mock-exams/contest', 'mock-exams/contest/week', 'mock-exams/mistakes', 'mock-exams/report', 'classroom/c1', 'classroom/c1/summative/s1/report', 'classroom/c1/summative/s1/student/u1', 'dashboard']) assert.equal(isExamURL(PLATFORM_URL + path), false, path);
    assert.equal(isExamURL('https://evil.example/mock-exams/sat/practice-1'), false);
});
test('the exam lock blocks closing, reloading, navigation and developer tools but never Esc', () => {
    const { examLockBlocksKey } = require('../policy.cjs');
    const key = (k, mods = {}) => ({ type: 'keyDown', key: k, control: false, meta: false, alt: false, shift: false, ...mods });
    for (const input of [key('w', { control: true }), key('r', { control: true }), key('F5'), key('F12'), key('F11'), key('F4', { alt: true }), key('ArrowLeft', { alt: true }), key('i', { control: true, shift: true }), key('Tab', { control: true }), key('1', { control: true }), key('q', { meta: true }), key('h', { meta: true })]) assert.equal(examLockBlocksKey(input), true, JSON.stringify(input));
    for (const input of [key('Escape'), key('a'), key('A', { shift: true }), key('Enter'), key('Backspace'), key('ArrowLeft'), key('c', { control: true }), key('v', { control: true }), key('z', { control: true }), key('a', { control: true }), { ...key('w', { control: true }), type: 'keyUp' }, null]) assert.equal(examLockBlocksKey(input), false, JSON.stringify(input));
});
