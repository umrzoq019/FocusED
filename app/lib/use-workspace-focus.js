'use client';
import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { focusForPath, focusStorageKey, workspaceFocus } from './workspace-focus.mjs';

const CHANGE = 'focused-workspace-focus-change';

/** One account-scoped preference shared by navigation, catalog and recall. */
export function useWorkspaceFocus(actorId) {
    const pathname = usePathname() || '';
    const actor = String(actorId || 'guest');
    const [saved, setSaved] = useState({ actor: null, id: 'all' });
    const routeFocus = focusForPath(pathname);
    useEffect(() => {
        const read = () => {
            let id = 'all';
            try { id = workspaceFocus(window.localStorage.getItem(focusStorageKey(actor))).id; } catch {}
            setSaved({ actor, id });
        };
        const changed = event => {
            if (event.type === 'storage' && event.key !== focusStorageKey(actor)) return;
            if (event.type === CHANGE && event.detail?.actor !== actor) return;
            if (event.type === CHANGE) { setSaved({ actor, id: workspaceFocus(event.detail.id).id }); return; }
            read();
        };
        read(); window.addEventListener('storage', changed); window.addEventListener(CHANGE, changed);
        return () => { window.removeEventListener('storage', changed); window.removeEventListener(CHANGE, changed); };
    }, [actor]);
    const selectFocus = useCallback(id => {
        const selected = workspaceFocus(id);
        setSaved({ actor, id: selected.id });
        try { window.localStorage.setItem(focusStorageKey(actor), selected.id); } catch {}
        window.dispatchEvent(new CustomEvent(CHANGE, { detail: { actor, id: selected.id } }));
        return selected;
    }, [actor]);
    useEffect(() => { if (routeFocus) selectFocus(routeFocus); }, [routeFocus, selectFocus]);
    return { focus: workspaceFocus(routeFocus || (saved.actor === actor ? saved.id : 'all')), ready: Boolean(routeFocus || saved.actor === actor), selectFocus };
}
