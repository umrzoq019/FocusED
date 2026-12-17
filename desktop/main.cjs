'use strict';
const { app, BrowserWindow, Menu, dialog, protocol, shell, session: electronSession } = require('electron');
const path = require('node:path');
const { PLATFORM_URL, isPlatformURL, isExamURL, externalURL, permissionAllowed, examLockBlocksKey, WEB_PREFERENCES } = require('./policy.cjs');

protocol.registerSchemesAsPrivileged([{ scheme: 'focused', privileges: { standard: true, secure: true } }]);
app.enableSandbox();
let mainWindow, openingExternal = false;
// Fixed platform routes for the Go menu. Each stays on the exact platform origin.
const GO_TO = [['Dashboard', '/dashboard', '1'], ['Practice tests', '/mock-exams', '2'], ['Weekly contest', '/mock-exams/contest', '3'], ['FocusED AI', '/assistant', '4'], ['University hub', '/university', '5']];

const offlineHTML = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>FocusED — reconnect</title><style>html{color-scheme:light dark}body{font:16px/1.8 system-ui,sans-serif;margin:0;min-height:100vh;display:grid;place-items:center;background:#0f1233;color:#eef0ff}main{max-width:520px;margin:32px}h1{font-size:2rem;line-height:1.2}p{color:#c3c7e8}a{display:inline-block;background:#a7aeff;color:#0b0e33;padding:10px 22px;border-radius:9px;text-decoration:none;font-weight:600}small{display:block;margin-top:20px;color:#c3c7e8}</style><main><h1>Let’s get you reconnected.</h1><p>FocusED needs an internet connection to open your courses, classrooms and saved work. Your cloud data is still on your account.</p><a href="${PLATFORM_URL}">Try again</a><small>You can also choose View → Retry FocusED from the application menu.</small></main></html>`;

async function openExternal(raw) {
    const target = externalURL(raw);
    if (!target || openingExternal || !mainWindow || mainWindow.isDestroyed()) return;
    openingExternal = true;
    try {
        const choice = await dialog.showMessageBox(mainWindow, { type: 'question', title: 'Open in your browser', message: `Open ${new URL(target).hostname} in your default browser?`, detail: 'You are leaving the FocusED desktop window.', buttons: ['Open browser', 'Cancel'], defaultId: 0, cancelId: 1, noLink: true });
        if (choice.response === 0) await shell.openExternal(target);
    } catch { /* Keep the current page open if no browser handler is available. */ }
    finally { openingExternal = false; }
}
async function loadPlatform() {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    try { await mainWindow.loadURL(PLATFORM_URL); }
    // did-fail-load owns the fallback. A second load here can race that
    // navigation, or replace a later navigation after an earlier load aborts.
    catch { /* Main-frame failures are handled by did-fail-load below. */ }
}

function createWindow() {
    mainWindow = new BrowserWindow({ width: 1320, height: 900, minWidth: 360, minHeight: 500, show: process.env.FOCUSED_DESKTOP_SMOKE !== '1', title: 'FocusED', backgroundColor: '#0f1233', autoHideMenuBar: process.platform !== 'darwin', icon: path.join(__dirname, 'assets', 'icon.png'), webPreferences: { ...WEB_PREFERENCES } });
    const contents = mainWindow.webContents, session = contents.session;
    session.setPermissionCheckHandler((webContents, permission, origin) => permissionAllowed(permission, origin, webContents?.isFocused()));
    session.setPermissionRequestHandler((webContents, permission, callback, details) => {
        // Camera and microphone are deliberately denied here. Live meeting
        // links open in the system browser with its native permission flow.
        callback(permissionAllowed(permission, details.requestingUrl || details.requestingOrigin || '', webContents?.isFocused()));
    });
    contents.on('will-attach-webview', event => event.preventDefault());
    contents.on('will-navigate', (event, url) => { if (!isPlatformURL(url) && url !== 'focused://offline/') { event.preventDefault(); void openExternal(url); } });
    contents.on('will-redirect', (event, url) => { if (!isPlatformURL(url)) event.preventDefault(); });
    contents.setWindowOpenHandler(({ url }) => { void openExternal(url); return { action: 'deny' }; });
    contents.on('did-fail-load', (_event, code, _description, url, isMainFrame) => { if (isMainFrame && code !== -3 && isPlatformURL(url)) void contents.loadURL('focused://offline/').catch(() => {}); });
    // Exam lock: while an exam page is full screen, the window is in kiosk mode, stays on top and takes
    // focus back if another app is brought forward. Closing, minimising, reloading, navigation and
    // developer-tool shortcuts do nothing. Esc (leaving full screen) or navigating away releases it, and
    // the page records every exit and focus loss for the student's results or teacher. An ordinary app
    // cannot stop the operating system's own task switcher or Ctrl+Alt+Delete.
    let examLocked = false;
    const setExamLock = locked => {
        if (!mainWindow || mainWindow.isDestroyed() || examLocked === locked) return;
        examLocked = locked;
        mainWindow.setKiosk(locked);
        mainWindow.setAlwaysOnTop(locked, 'screen-saver');
        mainWindow.setMinimizable(!locked);
        if (process.platform !== 'darwin') mainWindow.setMenuBarVisibility(!locked);
    };
    const reclaimFocus = () => {
        if (!examLocked || !mainWindow || mainWindow.isDestroyed()) return;
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.moveTop();
        mainWindow.focus();
    };
    contents.on('before-input-event', (event, input) => { if (examLocked && examLockBlocksKey(input)) event.preventDefault(); });
    mainWindow.on('blur', () => { if (examLocked) setTimeout(reclaimFocus, 150); });
    mainWindow.on('minimize', () => { if (examLocked) setTimeout(reclaimFocus, 0); });
    mainWindow.on('close', event => {
        if (!examLocked) return;
        event.preventDefault();
        void dialog.showMessageBox(mainWindow, { type: 'info', title: 'Exam in progress', message: 'Submit the exam, or press Esc to leave full screen, before closing FocusED.', buttons: ['Back to the exam'], noLink: true });
    });
    contents.on('enter-html-full-screen', () => { if (isExamURL(contents.getURL())) setExamLock(true); });
    contents.on('leave-html-full-screen', () => setExamLock(false));
    contents.on('did-navigate', (_event, url) => { if (!isExamURL(url)) setExamLock(false); });
    contents.on('did-navigate-in-page', (_event, url) => { if (!isExamURL(url)) setExamLock(false); });
    mainWindow.on('closed', () => { mainWindow = null; });
    const items = [
        ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
        { label: 'File', submenu: [{ label: 'Open FocusED in browser', click: () => openExternal(PLATFORM_URL) }, { type: 'separator' }, { role: process.platform === 'darwin' ? 'close' : 'quit' }] },
        { role: 'editMenu' },
        { label: 'View', submenu: [{ label: 'Retry FocusED', accelerator: 'CmdOrCtrl+R', click: loadPlatform }, { role: 'forceReload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
        { label: 'Go', submenu: GO_TO.map(([label, route, key]) => ({ label, accelerator: 'CmdOrCtrl+' + key, click: () => { if (mainWindow && !mainWindow.isDestroyed()) void mainWindow.loadURL(new URL(route, PLATFORM_URL).href).catch(() => {}); } })) },
        { label: 'Navigate', submenu: [{ label: 'Back', accelerator: 'Alt+Left', click: () => { if (contents.navigationHistory.canGoBack()) contents.navigationHistory.goBack(); } }, { label: 'Forward', accelerator: 'Alt+Right', click: () => { if (contents.navigationHistory.canGoForward()) contents.navigationHistory.goForward(); } }] },
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(items));
    void loadPlatform();
}

const lock = app.requestSingleInstanceLock();
if (!lock) app.quit();
else {
    app.on('second-instance', () => { if (mainWindow) { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.focus(); } });
    app.whenReady().then(() => {
        electronSession.fromPartition(WEB_PREFERENCES.partition).protocol.handle('focused', request => new Response(request.url === 'focused://offline/' ? offlineHTML : 'Not found', { status: request.url === 'focused://offline/' ? 200 : 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'" } }));
        createWindow();
    });
    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
    app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
