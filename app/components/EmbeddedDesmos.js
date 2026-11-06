'use client';
import { useEffect, useRef, useState } from 'react';
import { SAT_CALCULATOR_URL } from '../lib/sat-module.mjs';
import styles from './embedded-desmos.module.css';

export default function EmbeddedDesmos({ open, onClose, returnFocusRef }) {
    const [loaded, setLoaded] = useState(false);
    const [status, setStatus] = useState('loading');
    const [revision, setRevision] = useState(0);
    const heading = useRef(null);
    useEffect(() => { if (open) { setLoaded(true); heading.current?.focus({ preventScroll: true }); } }, [open]);
    useEffect(() => {
        if (!loaded || status !== 'loading') return;
        const timer = setTimeout(() => setStatus(value => value === 'loading' ? 'slow' : value), 15000);
        return () => clearTimeout(timer);
    }, [loaded, revision, status]);
    const close = () => { onClose(); requestAnimationFrame(() => returnFocusRef?.current?.focus({ preventScroll: true })); };
    return <section className={styles.panel} hidden={!open} aria-labelledby="embedded-desmos-title" data-embedded-calculator onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }}>
        <header><div><h2 id="embedded-desmos-title" ref={heading} tabIndex={-1}>Desmos calculator</h2><p>College Board version · your exam clock continues</p></div><button type="button" onClick={close} aria-label="Close calculator">×</button></header>
        <div className={styles.frame}>
            {loaded && <iframe key={revision} src={SAT_CALCULATOR_URL} title="Desmos SAT graphing calculator" allow="clipboard-write" referrerPolicy="strict-origin-when-cross-origin" onLoad={() => setStatus('ready')} onError={() => setStatus('error')} />}
            {status === 'loading' && <p className={styles.loading} role="status">Opening the official graphing calculator…</p>}
        </div>
        <footer>{['slow','error'].includes(status) && <p role="status">The embedded calculator has not finished loading. You can use the official link below.</p>}<a href={SAT_CALCULATOR_URL} target="_blank" rel="noopener noreferrer">Desmos calculator ↗</a><button type="button" onClick={() => { setStatus('loading'); setRevision(value => value + 1); }}>Reload calculator (clears graph)</button></footer>
    </section>;
}
