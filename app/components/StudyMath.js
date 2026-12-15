'use client';
import { Fragment, useMemo } from 'react';
import 'katex/dist/katex.min.css';
import { renderStudyMath, splitStudyMathText } from '../lib/study-math.mjs';
import styles from './study-math.module.css';

export function Formula({ text, raw = text, display = false }) {
    const html = useMemo(() => renderStudyMath(text, display), [text, display]);
    // This HTML comes only from KaTeX's untrusted-input renderer, never from a
    // lesson, user HTML or error message. Invalid expressions stay visible text.
    if (!html) return <span className={styles.fallback}>{raw}</span>;
    return <span className={display ? styles.display : styles.inline} dangerouslySetInnerHTML={{ __html: html }} />;
}

export default function StudyMath({ text, legacy = true }) {
    return splitStudyMathText(text, { legacy }).map((segment, index) => segment.type === 'math'
        ? <Formula key={index} {...segment} />
        : <Fragment key={index}>{segment.text}</Fragment>);
}
