'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TELEGRAM_APP_PATH, wantsTelegramBridge } from '../lib/telegram-mini-app.mjs';

const SESSION_KEY = 'focused:telegram-shell';
const SCRIPT_ID = 'focused-telegram-sdk';

// Loaded only for a Telegram launch or the explicit /telegram entry, not every visit.
export default function TelegramExperience() {
    const pathname = usePathname(), router = useRouter();
    const previous = useRef(null), visited = useRef([]);
    useEffect(() => {
        let remembered;
        try { remembered = sessionStorage.getItem(SESSION_KEY); } catch { /* Storage may be unavailable in a WebView. */ }
        if (!wantsTelegramBridge(pathname, window.location.hash, remembered)) return;
        // Visiting the public /telegram information page in an ordinary browser
        // must not hide that browser's Premium purchase controls for the session.
        const launchedInTelegram = wantsTelegramBridge('', window.location.hash, remembered);
        if (launchedInTelegram) try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Navigation still works. */ }
        if (previous.current && previous.current !== pathname) visited.current.push(previous.current);
        previous.current = pathname;
        let cancelled = false, bridge, observer;
        const back = () => {
            const target = visited.current.pop() || TELEGRAM_APP_PATH;
            previous.current = null; // Do not add the page being left back into the stack.
            router.push(target);
        };
        const syncColour = () => {
            const colour = getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim();
            if (/^#[0-9a-f]{6}$/i.test(colour)) {
                bridge?.setHeaderColor?.(colour); bridge?.setBackgroundColor?.(colour);
            }
        };
        const connect = () => {
            if (cancelled) return;
            bridge = window.Telegram?.WebApp;
            if (!bridge || bridge.platform === 'unknown') return;
            try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Navigation still works. */ }
            // No Telegram user payload is read, persisted or used to sign in.
            document.documentElement.dataset.telegram = 'true';
            bridge.ready?.(); bridge.expand?.(); syncColour();
            if (pathname === TELEGRAM_APP_PATH) bridge.BackButton?.hide();
            else { bridge.BackButton?.show(); bridge.BackButton?.onClick(back); }
            observer = new MutationObserver(syncColour);
            observer.observe(document.documentElement, { attributes:true, attributeFilter:['data-theme','class'] });
        };
        let script = document.getElementById(SCRIPT_ID);
        if (window.Telegram?.WebApp) connect();
        else {
            if (!script) {
                script = document.createElement('script'); script.id = SCRIPT_ID;
                script.src = 'https://telegram.org/js/telegram-web-app.js?64'; script.async = true;
                script.referrerPolicy = 'no-referrer'; document.head.appendChild(script);
            }
            script.addEventListener('load', connect);
        }
        return () => { cancelled = true; script?.removeEventListener('load', connect); observer?.disconnect(); bridge?.BackButton?.offClick(back); };
    }, [pathname, router]);
    return null;
}
