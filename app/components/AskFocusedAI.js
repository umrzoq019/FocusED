'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { askFocusedAI } from '../lib/focused-ai-client.mjs';
import { ProductIcon } from './AppIcons';
import styles from './AskFocusedAI.module.css';

const COPY = {
    en: { ask: 'Ask FocusED AI', hint: 'Get a hint', signIn: 'Sign in to ask FocusED AI' },
    uz: { ask: 'FocusED AI’dan so‘rang', hint: 'Maslahat olish', signIn: 'FocusED AI uchun kiring' },
    ru: { ask: 'Спросить FocusED AI', hint: 'Подсказка', signIn: 'Войдите, чтобы спросить FocusED AI' },
    ko: { ask: 'FocusED AI에게 묻기', hint: '힌트 받기', signIn: '로그인하고 FocusED AI에게 묻기' },
    zh: { ask: '问 FocusED AI', hint: '获取提示', signIn: '登录后询问 FocusED AI' },
};

/**
 * "Ask FocusED AI" for a question card. `context` describes what the student
 * sees: exam, subject, topic, prompt, options, their answer and, once they have
 * answered or revealed it, the correct answer and explanation. Before that,
 * pass `hintOnly` so FocusED AI gives hints instead of the answer.
 */
export default function AskFocusedAI({ context, hintOnly = false, mode, compact = false }) {
    const { user } = useAuth();
    const { language } = useLanguage();
    const router = useRouter(), pathname = usePathname();
    const copy = COPY[language] || COPY.en;
    if (!context) return null;
    if (!user) return <Link className={styles.signIn} href={'/login?next=' + encodeURIComponent(pathname || '/')}><ProductIcon name="ai" size={15} /> {copy.signIn}</Link>;
    const open = chosen => askFocusedAI({ mode: chosen, context }, { navigate: href => router.push(href) });
    return <div className={styles.row} data-compact={compact || undefined}>
        {hintOnly
            ? <button type="button" className={styles.button} onClick={() => open('hint')}><ProductIcon name="ai" size={15} /> {copy.hint}</button>
            : <button type="button" className={styles.button} onClick={() => open(mode || 'explain')}><ProductIcon name="ai" size={15} /> {copy.ask}</button>}
    </div>;
}
