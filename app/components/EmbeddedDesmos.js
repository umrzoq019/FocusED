'use client';
import { useEffect, useRef, useState } from 'react';
import { SAT_CALCULATOR_URL } from '../lib/sat-module.mjs';
import { clampCalculatorPosition, defaultCalculatorPosition } from '../lib/calculator-position.mjs';
import styles from './embedded-desmos.module.css';

export default function EmbeddedDesmos({ open, onClose, returnFocusRef }) {
    const [loaded, setLoaded] = useState(false);
    const [status, setStatus] = useState('loading');
    const [revision, setRevision] = useState(0);
    const [position, setPosition] = useState(null);
    const [dragging, setDragging] = useState(false);
    const panel = useRef(null), handle = useRef(null), drag = useRef(null);
    const measure = () => {
        const rect = panel.current?.getBoundingClientRect();
        return { size: { width: rect?.width || 0, height: rect?.height || 0 }, viewport: { width: window.innerWidth, height: window.innerHeight } };
    };
    const resetPosition = () => {
        const { size, viewport } = measure();
        setPosition(defaultCalculatorPosition(size, viewport));
    };
    useEffect(() => {
        if (!open) return;
        setLoaded(true);
        const constrain = () => {
            if (!panel.current || panel.current.hidden) return;
            const { size, viewport } = measure();
            setPosition(value => {
                const next = value ? clampCalculatorPosition(value, size, viewport) : defaultCalculatorPosition(size, viewport);
                return value?.x === next.x && value?.y === next.y ? value : next;
            });
        };
        constrain();
        handle.current?.focus({ preventScroll: true });
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(constrain) : null;
        if (panel.current) observer?.observe(panel.current);
        window.addEventListener('resize', constrain);
        window.visualViewport?.addEventListener('resize', constrain);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', constrain);
            window.visualViewport?.removeEventListener('resize', constrain);
            drag.current = null;
            setDragging(false);
        };
    }, [open]);
    useEffect(() => {
        if (!loaded || status !== 'loading') return;
        const timer = setTimeout(() => setStatus(value => value === 'loading' ? 'slow' : value), 15000);
        return () => clearTimeout(timer);
    }, [loaded, revision, status]);
    const close = () => { onClose(); requestAnimationFrame(() => returnFocusRef?.current?.focus({ preventScroll: true })); };
    const startDrag = event => {
        if (event.button !== 0) return;
        const rect = panel.current.getBoundingClientRect();
        drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
        event.currentTarget.setPointerCapture(event.pointerId);
        setDragging(true);
    };
    const moveDrag = event => {
        const current = drag.current;
        if (!current || current.pointer !== event.pointerId) return;
        const { size, viewport } = measure();
        setPosition(clampCalculatorPosition({ x: current.left + event.clientX - current.x, y: current.top + event.clientY - current.y }, size, viewport));
    };
    const endDrag = event => {
        if (!drag.current || drag.current.pointer !== event.pointerId) return;
        drag.current = null;
        setDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };
    const moveWithKeys = event => {
        if (event.key === 'Home') { event.preventDefault(); resetPosition(); return; }
        const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
        if (!direction) return;
        event.preventDefault();
        const { size, viewport } = measure(), rect = panel.current.getBoundingClientRect();
        const step = event.shiftKey ? 40 : 10;
        setPosition(clampCalculatorPosition({ x: rect.left + direction[0] * step, y: rect.top + direction[1] * step }, size, viewport));
    };
    return <section ref={panel} className={styles.panel} hidden={!open} aria-labelledby="embedded-desmos-title" data-embedded-calculator data-dragging={dragging} style={position ? { left: position.x, top: position.y, right: 'auto', bottom: 'auto' } : undefined} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }}>
        <header>
            <div className={styles.title}><h2 id="embedded-desmos-title">Desmos calculator</h2><p>College Board version · your exam clock continues</p></div>
            <button ref={handle} type="button" className={styles.moveHandle} aria-label="Move calculator" aria-describedby="calculator-move-help" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={() => { drag.current = null; setDragging(false); }} onKeyDown={moveWithKeys}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 3v18M3 12h18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg><span>Move</span></button>
            <button type="button" className={styles.close} onClick={close} aria-label="Close calculator">×</button>
        </header>
        <div className={styles.frame}>
            {loaded && <iframe key={revision} src={SAT_CALCULATOR_URL} title="Desmos SAT graphing calculator" allow="clipboard-write" referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setStatus('ready')} onError={() => setStatus('error')} />}
            {status === 'loading' && <p className={styles.loading} role="status">Opening the official graphing calculator…</p>}
        </div>
        <footer>
            <p id="calculator-move-help">Drag Move, or focus it and use arrow keys. Shift moves faster; Home resets the position.</p>
            {['slow','error'].includes(status) && <p role="status">The embedded calculator has not finished loading. You can use the official link below.</p>}
            <a href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">Desmos calculator ↗</a>
            <button type="button" onClick={resetPosition}>Reset position</button>
            <button type="button" onClick={() => { setStatus('loading'); setRevision(value => value + 1); }}>Reload calculator (clears graph)</button>
        </footer>
    </section>;
}
