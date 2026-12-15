'use client';
// A thin bar at the top of the window while a page is loading after a link click,
// so a 1–2 second route change never looks like a frozen app.
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

function targetPath(event) {
    // Runs in the capture phase: next/link calls preventDefault on its own clicks.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
    const link = event.target?.closest?.('a[href]');
    if (!link || link.target && link.target !== '_self' || link.hasAttribute('download')) return null;
    let url;
    try { url = new URL(link.href, window.location.href); } catch { return null; }
    if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return null;
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith('.html')) return null;
    return url.pathname;
}

export default function RouteProgress() {
    const pathname = usePathname();
    const [width, setWidth] = useState(0);
    const [visible, setVisible] = useState(false);
    const timers = useRef([]);
    const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };

    useEffect(() => {
        const start = event => {
            if (!targetPath(event)) return;
            clear();
            setVisible(true); setWidth(8);
            // Creep towards 90% so a slow page still shows movement; finish when the path changes.
            [[120, 30], [400, 55], [900, 72], [1800, 84], [3500, 90]].forEach(([delay, value]) => timers.current.push(setTimeout(() => setWidth(value), delay)));
            timers.current.push(setTimeout(() => { setVisible(false); setWidth(0); }, 12000));
        };
        document.addEventListener('click', start, true);
        return () => { document.removeEventListener('click', start, true); clear(); };
    }, []);

    useEffect(() => {
        if (!visible) return;
        clear();
        setWidth(100);
        timers.current.push(setTimeout(() => { setVisible(false); setWidth(0); }, 220));
    }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

    return <div className="route-progress" aria-hidden="true" data-visible={visible || undefined} style={{ transform: `scaleX(${width / 100})` }} />;
}
