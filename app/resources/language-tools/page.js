import Link from 'next/link';
import LanguageToolsClient from './LanguageToolsClient';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import styles from './language-tools.module.css';

export const metadata = publicPageMetadata({
    title: 'Bilingual STEM glossary and Uzbek script converter',
    description: 'Search English, Uzbek and Russian STEM terminology and convert Uzbek text between standard Latin, Cyrillic and the 2027 reform alphabet (Ö Ğ Ş Ç) entirely in your browser.',
    path: '/resources/language-tools',
});

export default function LanguageToolsPage() {
    return (
        <main className={styles.page}>
            <Link href="/resources" prefetch={false} className={styles.backLink}>
                ← Back to free resources
            </Link>
            <header className={styles.header}>
                <p className={styles.eyebrow}>Multilingual study tools</p>
                <h1>Bilingual STEM glossary &amp; Uzbek script converter</h1>
                <p className={styles.lead}>
                    Keep studying Cambridge, SAT, or AP subjects in English while checking technical terms in Uzbek or Russian,
                    or convert notes across standard Latin, Cyrillic, and the 2027 reformed Latin alphabet.
                </p>
                <span className={styles.badge}>Original FocusED Content · Zero sign-in required</span>
            </header>
            <LanguageToolsClient />
        </main>
    );
}
