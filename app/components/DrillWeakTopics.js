'use client';
// After a practice test with mistakes: one click opens FocusED AI's weakness coach, which reads
// the missed questions and recent scores saved on this device and builds a short drill plan.
import Link from 'next/link';
import styles from './drill-weak-topics.module.css';

export default function DrillWeakTopics({ topic = '', compact = false }) {
    return <div className={compact ? `${styles.drill} ${styles.compact}` : styles.drill}>
        <div>
            <strong>{topic ? `Most marks lost: ${topic}` : 'Turn your mistakes into a plan'}</strong>
            <p>FocusED AI reads the questions you missed and your recent scores, then gives you a short drill for the topics costing you the most.</p>
        </div>
        <Link className="btn btn-primary btn-sm" href="/assistant?coach=1" prefetch={false}>Drill my weak topics</Link>
    </div>;
}
