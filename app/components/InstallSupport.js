'use client';
import { useEffect } from 'react';
import { rememberInstallOffer } from '../lib/install.mjs';

// The worker caches only the public offline screen. Account data stays on the network.
export default function InstallSupport() {
    useEffect(() => {
        const offer = event => { event.preventDefault(); rememberInstallOffer(event); };
        const installed = () => rememberInstallOffer(null);
        window.addEventListener('beforeinstallprompt', offer);
        window.addEventListener('appinstalled', installed);
        let cancelled = false;
        const register = () => {
            if (!cancelled && 'serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
        };
        if (document.readyState === 'complete') register();
        else window.addEventListener('load', register, { once: true });
        return () => {
            cancelled = true;
            window.removeEventListener('load', register);
            window.removeEventListener('beforeinstallprompt', offer);
            window.removeEventListener('appinstalled', installed);
        };
    }, []);
    return null;
}
