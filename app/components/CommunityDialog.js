'use client';
import { useEffect, useRef } from 'react';
import styles from './community.module.css';
export default function CommunityDialog({ title, onClose, children, busy = false }) {
  const element = useRef(null);
  const close = useRef(onClose), blocked = useRef(busy); close.current = onClose; blocked.current = busy;
  useEffect(() => {
    const prior = document.activeElement, root = element.current;
    const selector = 'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]';
    root?.querySelector(selector)?.focus();
    const keyboard = event => {
      if (event.key === 'Escape' && !blocked.current) { event.preventDefault(); close.current(); }
      if (event.key !== 'Tab' || !root) return;
      const targets = [...root.querySelectorAll(selector)].filter(item => item.offsetParent !== null);
      const first = targets[0], last = targets.at(-1);
      if (!first) { event.preventDefault(); root.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keyboard);
    return () => { document.removeEventListener('keydown', keyboard); prior?.focus?.(); };
  }, []);
  return <div className={styles.modalBackdrop} onClick={() => !busy && onClose()}><section ref={element} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={styles.modal} onClick={event => event.stopPropagation()}><div className={styles.row}><h2>{title}</h2><button className="btn btn-ghost btn-sm" disabled={busy} onClick={onClose} aria-label={`Close ${title}`}>×</button></div>{children}</section></div>;
}
