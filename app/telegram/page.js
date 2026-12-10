'use client';

import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { ProductIcon } from '../components/AppIcons';
import { TELEGRAM_FEATURE_GROUPS } from '../lib/telegram-mini-app.mjs';
import styles from './telegram.module.css';

export default function TelegramWorkspace() {
    const { user } = useAuth();
    return <div className={styles.page}>
        <header className={styles.intro}><span className={styles.eyebrow}>FocusED in Telegram</span><h1>Your learning workspace.<br/>Right here.</h1><p>Use your courses, classrooms, assessments and university plans with the same FocusED account. Your progress stays together across the website and Telegram.</p>
            {!user ? <div className={styles.actions}><Link className="btn btn-primary" href="/login?next=%2Ftelegram">Sign in to FocusED</Link><Link className="btn btn-secondary" href="/register?next=%2Ftelegram">Create an account</Link></div> : <Link className="btn btn-primary" href="/dashboard">Continue to your dashboard</Link>}
        </header>
        <nav aria-label="FocusED features">{TELEGRAM_FEATURE_GROUPS.map(group => <section className={styles.group} key={group.key} aria-labelledby={'tg-' + group.key}><h2 id={'tg-' + group.key}>{group.title}</h2><div className={styles.grid}>{group.items.map(item => <Link href={item.href} className={styles.card} key={item.key}><span className={styles.icon}><ProductIcon name={item.icon} size={24}/></span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className={styles.arrow} aria-hidden="true">→</span></Link>)}</div></section>)}</nav>
        <aside className={styles.notice}><strong>One account, the same access rules.</strong><p>Sign in with your FocusED email or username and password. Opening this page never creates an account from your Telegram identity. Premium and AI credit limits apply in both places. Downloads or an external live-class service may open your browser.</p><Link href="/privacy">Privacy information</Link><span aria-hidden="true"> · </span><Link href="/contact">Get support</Link></aside>
    </div>;
}
