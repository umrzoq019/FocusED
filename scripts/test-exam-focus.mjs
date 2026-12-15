import assert from 'node:assert/strict';
import { createExitCounter, watchExamExits, examDevice, examLockSteps, describeExits } from '../app/lib/exam-focus.mjs';

let clock = 0; const seen = [];
const record = createExitCounter({ onExit: reason => seen.push(reason), now: () => clock });
assert.equal(record('window_blur'), true);
clock = 500; assert.equal(record('tab_switch'), false, 'blur + hidden from one switch counts once');
clock = 2500; assert.equal(record('tab_switch'), true);
assert.deepEqual(seen, ['window_blur', 'tab_switch']);

const listeners = {};
const target = () => ({ addEventListener: (type, fn) => { listeners[type] = fn; }, removeEventListener: type => { delete listeners[type]; } });
const doc = { ...target(), hidden: false, fullscreenElement: null }, win = target();
const reasons = [];
const stop = watchExamExits(doc, win, reason => reasons.push(reason), { fullscreen: false });
doc.hidden = true; listeners.visibilitychange(); listeners.blur(); listeners.fullscreenchange();
assert.deepEqual(reasons, ['tab_switch', 'window_blur'], 'fullscreen exits ignored when not requested');
stop(); assert.equal(Object.keys(listeners).length, 0);

assert.equal(examDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131'), 'android');
assert.equal(examDevice('Mozilla/5.0 (Windows NT 10.0) FocusED/1.1.0 Chrome/138 Electron/44.7.2'), 'desktop');
assert.equal(examDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148'), 'ios');
assert.equal(examDevice('Mozilla/5.0 (Windows NT 10.0) Chrome/131'), 'browser');
for (const device of ['desktop', 'android', 'ios', 'browser']) assert.ok(examLockSteps(device).length >= 1);
assert.match(examLockSteps('android').join(' '), /App pinning/);

assert.equal(describeExits([]), '0');
assert.equal(describeExits([{ trigger: 'tab_switch' }, { trigger: 'tab_switch' }, { trigger: 'fullscreen_exit' }]), '3 · 2 left the page, 1 left full screen');
console.log('exam focus ok');
