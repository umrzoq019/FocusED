// Counts the moments a student leaves an exam window. A switch away often
// fires blur, visibilitychange and fullscreenchange together, so events that
// arrive within the cooldown count once.
export function createExitCounter({ onExit, cooldownMs = 1500, now = () => Date.now() } = {}) {
    let last = -Infinity;
    return reason => {
        const time = now();
        if (time - last < cooldownMs) return false;
        last = time;
        onExit?.(reason, time);
        return true;
    };
}

// Wires the counter to a document and window. Returns a cleanup function.
export function watchExamExits(doc, win, record, { fullscreen = true } = {}) {
    if (!doc || !win) return () => {};
    const visibility = () => { if (doc.hidden) record('tab_switch'); };
    const blur = () => record('window_blur');
    const screen = () => { if (fullscreen && !doc.fullscreenElement) record('fullscreen_exit'); };
    doc.addEventListener('visibilitychange', visibility);
    win.addEventListener('blur', blur);
    doc.addEventListener('fullscreenchange', screen);
    return () => {
        doc.removeEventListener('visibilitychange', visibility);
        win.removeEventListener('blur', blur);
        doc.removeEventListener('fullscreenchange', screen);
    };
}

export function examDevice(userAgent = '') {
    const ua = String(userAgent);
    if (/Electron\//.test(ua) && /FocusED/i.test(ua)) return 'desktop';
    if (/Android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && /Mobile\//.test(ua))) return 'ios';
    return 'browser';
}

// Honest, device-specific steps. No ordinary app or website can stop a
// student opening other apps; these are the controls each device offers.
export function examLockSteps(device) {
    if (device === 'desktop') return ['Once the exam starts, the FocusED desktop app keeps the exam window full screen and on top, and takes focus back if another app is opened.', 'Closing, minimising and reloading are blocked until you submit.', 'Pressing Esc leaves full screen; that and any switch away are recorded.'];
    if (device === 'android') return ['To lock your phone to FocusED, turn on App pinning (Settings → Security → App pinning; the name varies by phone).', 'Then open Recents, tap the FocusED icon at the top of its card and choose Pin.', 'To unpin after the exam, hold Back and Overview (or swipe up and hold).'];
    if (device === 'ios') return ['To lock your iPhone or iPad to this page, turn on Guided Access (Settings → Accessibility → Guided Access).', 'Then triple-click the side or Home button and tap Start.'];
    return ['The exam opens full screen. Leaving full screen or switching to another tab or app is recorded.'];
}

const EXIT_LABELS = { tab_switch: 'left the page', window_blur: 'switched window', fullscreen_exit: 'left full screen' };
// "3 · 2 left the page, 1 left full screen" for the teacher's table.
export function describeExits(violations = []) {
    const list = Array.isArray(violations) ? violations : [];
    if (!list.length) return '0';
    const counts = {};
    for (const item of list) { const key = EXIT_LABELS[item?.trigger] ? item.trigger : 'other'; counts[key] = (counts[key] || 0) + 1; }
    const parts = Object.entries(counts).map(([key, count]) => `${count} ${EXIT_LABELS[key] || 'other'}`);
    return `${list.length} · ${parts.join(', ')}`;
}
