'use client';
import Link from 'next/link';
import Logo from './Logo';
import { ProductIcon } from './AppIcons';
import { useLanguage } from '../contexts/LanguageContext';
import { authCopy } from '../locales/auth.mjs';
import styles from './AuthShell.module.css';

/** Shared frame for sign-in and account creation: the brand promise on the
 *  left (wide screens only) and the form on a single calm card. */
export default function AuthShell({ title, subtitle, children, footer }) {
  const { ui, language } = useLanguage();
  const copy = authCopy[language] || authCopy.en;
  return (
    <div className={`auth-page ${styles.page}`}>
      <aside className={styles.aside}>
        <Link href="/" className={styles.asideLogo} aria-label="FocusED home"><Logo size={36} /></Link>
        <div className={styles.asideBody}>
          <p className={styles.asideTitle}>{ui.home?.title} <span>{ui.home?.titleAccent}</span></p>
          <ul className={styles.points}>
            {copy.asidePoints.map(point => <li key={point}><ProductIcon name="check" size={16} /> {point}</li>)}
          </ul>
        </div>
        <p className={styles.exams}>{copy.asideExams}</p>
      </aside>
      <main className={styles.main}>
        <div className={`auth-container ${styles.card}`}>
          <div className={styles.header}>
            <Link href="/" aria-label="FocusED home" className={styles.cardLogo}><Logo size={36} /></Link>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
        </div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </main>
    </div>
  );
}
