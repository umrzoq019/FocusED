'use client';
import { useEffect, useState } from 'react';
import { examDevice, examLockSteps } from '../lib/exam-focus.mjs';
import styles from './exam-lock-tips.module.css';

export default function ExamLockTips({ recorded = true }) {
    const [device, setDevice] = useState('browser');
    useEffect(() => { if (typeof navigator !== 'undefined') setDevice(examDevice(navigator.userAgent)); }, []);
    return <div className={styles.tips} role="note">
        <strong>Before you start</strong>
        <ul>{examLockSteps(device).map(step => <li key={step}>{step}</li>)}</ul>
        {recorded && <p>{recorded === 'teacher' ? 'Each time you leave the exam window it is recorded and shown to your teacher.' : 'In timed practice, each time you leave the exam window it is counted and shown in your results.'}</p>}
    </div>;
}
