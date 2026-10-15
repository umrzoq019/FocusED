import Link from 'next/link';
import styles from './policy.module.css';

export default function PolicyPage({ title, summary, children }) {
    return <article className={styles.page} lang="en">
        <header><p className={styles.eyebrow}>FocusED · Platform information</p><h1>{title}</h1><p className={styles.updated}>Updated 15 October 2026 · English</p><p className={styles.summary}>{summary}</p></header>
        <nav className={styles.navigation} aria-label="Platform policies"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/responsible-ai">Responsible AI</Link><Link href="/contact">Contact</Link></nav>
        <div className={styles.content}>{children}</div>
    </article>;
}
