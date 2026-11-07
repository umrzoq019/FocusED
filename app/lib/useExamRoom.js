'use client';

import { useEffect } from 'react';

const rooms = new Map();
const chromeSelector = '[data-public-navigation], [data-public-footer], [data-ai-token-balance], #workspace-sidebar, .workspace-menu, .sidebar-scrim, .chatbot-container, [data-exam-outer-chrome]';
let restoreChrome;

// A room owns its controls and scrolling. Background app navigation must also
// leave the keyboard and accessibility tree while a viewport exam is open.
export default function useExamRoom(active, kind) {
    useEffect(() => {
        if (!active) return;
        const owner = Symbol('exam-room');
        rooms.set(owner, kind === 'sat' ? 'sat' : 'ielts');
        if (!restoreChrome) {
            const body = document.body;
            const previous = body.getAttribute('data-focused-exam-room');
            const originalInert = new Map();
            const isolate = () => {
                for (const node of document.querySelectorAll(chromeSelector)) {
                    if (!originalInert.has(node)) originalInert.set(node, node.inert);
                    node.inert = true;
                }
            };
            isolate();
            const observer = new MutationObserver(isolate);
            observer.observe(body, { childList: true, subtree: true });
            restoreChrome = () => {
                observer.disconnect();
                for (const [node, wasInert] of originalInert) node.inert = wasInert;
                if (previous === null) body.removeAttribute('data-focused-exam-room');
                else body.setAttribute('data-focused-exam-room', previous);
            };
        }
        document.body.dataset.focusedExamRoom = rooms.get(owner);
        return () => {
            rooms.delete(owner);
            if (rooms.size) document.body.dataset.focusedExamRoom = [...rooms.values()].at(-1);
            else { restoreChrome?.(); restoreChrome = undefined; }
        };
    }, [active, kind]);
}
