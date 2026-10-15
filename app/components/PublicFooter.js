'use client';
import Link from 'next/link';
import { useLanguage } from '../contexts/LanguageContext';
import Logo from './Logo';
import styles from './public-shell.module.css';

export default function PublicFooter() {
    const { ui, language } = useLanguage();
    const installLabel = { en: 'Get the app', uz: 'Ilovani o‘rnatish', ru: 'Установить приложение', ko: '앱 설치', zh: '安装应用' }[language] || 'Get the app';
    const updatesLabel = { en: 'Platform updates', uz: 'Platforma yangiliklari', ru: 'Обновления платформы', ko: '플랫폼 소식', zh: '平台更新' }[language] || 'Platform updates';
    return <footer className={styles.footer}>
        <div className={styles.footerInner}>
            <div className={styles.footerBrand}><Link href="/" aria-label={'FocusED · ' + ui.nav.home}><Logo size={36} /></Link><p>{ui.footer.summary}</p></div>
            <nav aria-label={ui.footer.explore} className={styles.footerColumn}><h2>{ui.footer.explore}</h2><Link href="/exam-prep">{ui.nav.prepare}</Link><Link href="/university">{ui.nav.university}</Link><Link href="/community">{ui.nav.community}</Link></nav>
            <nav aria-label={ui.footer.support} className={styles.footerColumn}><h2>{ui.footer.support}</h2><Link href="/notices">{ui.nav.notices}</Link><Link href="/updates">{updatesLabel}</Link><Link href="/contact">{ui.nav.contact}</Link><Link href="/install">{installLabel}</Link><Link href="/login">{ui.nav.signIn}</Link></nav>
        </div>
        <div className={styles.footerBase}><p>© {new Date().getFullYear()} {ui.footer.copyright}</p><span>SAT · IELTS · AS / A level · AP · IGCSE</span></div>
    </footer>;
}
