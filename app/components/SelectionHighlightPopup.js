'use client';
import { examSelectionPosition } from '../lib/exam-selection.mjs';
import styles from './selection-highlight-popup.module.css';

export default function SelectionHighlightPopup({ selection, onHighlight, onDismiss }) {
    if (!selection?.anchor) return null;
    const position = examSelectionPosition(selection.anchor, window.innerWidth, window.innerHeight);
    return <div className={styles.popup} style={position} role="toolbar" aria-label="Selected text tools" data-selection-popup onPointerDown={event => event.preventDefault()}>
        <button type="button" className={styles.highlight} onClick={onHighlight} aria-label="Highlight selected text" title="Highlight selected text">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m14 3 7 7-9 9H5v-7l9-9Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="m11 6 7 7M5 18l-2 3h9" fill="none" stroke="currentColor" strokeWidth="1.7"/><path d="M3 22h18" stroke="#f2c84b" strokeWidth="3"/></svg>
            <span>Highlight</span>
        </button>
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label="Dismiss selection tools">×</button>
    </div>;
}
