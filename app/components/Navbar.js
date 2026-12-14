'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import AppearanceControls from './AppearanceControls';
import Logo from './Logo';
import TokenBalance from './TokenBalance';
import tokenStyles from './ai-tokens.module.css';
import styles from './public-shell.module.css';
import { homeDiscoveryCopy } from '../lib/home-discovery-copy.mjs';
import { practiceEntryCopy } from '../lib/practice-entry-copy.mjs';

export default function Navbar() {
    const { user, isAuthenticated, logout } = useAuth();
    const { ui, t, language } = useLanguage();
    const copy = ui.nav;
    const resourcesLabel = { en: 'Free resources', uz: 'Bepul materiallar', ru: 'Материалы', ko: '무료 자료', zh: '免费资源' }[language] || 'Free resources';
    const practiceLabel = (practiceEntryCopy[language] || practiceEntryCopy.en).nav;
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [interactive, setInteractive] = useState(false);
    const [error, setError] = useState('');
    const headerRef = useRef(null);
    const toggleRef = useRef(null);
    useEffect(() => { setInteractive(true); }, []);
    const pricingLabel = { en: 'Pricing', uz: 'Narxlar', ru: 'Тарифы', ko: '요금제', zh: '价格' }[language] || 'Pricing';
    const links = [
        { href: '/learn', label: (homeDiscoveryCopy[language] || homeDiscoveryCopy.en).learn },
        { href: '/exam-prep', label: copy.prepare },
        { href: '/mock-exams', label: practiceLabel },
        { href: '/resources', label: resourcesLabel },
        { href: '/pricing', label: pricingLabel },
        { href: '/university', label: copy.university },
        { href: '/community', label: copy.community },
    ];
    useEffect(() => { setMenuOpen(false); }, [pathname]);
    useEffect(() => {
        if (!menuOpen) return;
        const keyboard = event => {
            if (event.key === 'Escape') { setMenuOpen(false); toggleRef.current?.focus(); }
        };
        const pointer = event => { if (!headerRef.current?.contains(event.target)) setMenuOpen(false); };
        document.addEventListener('keydown', keyboard);
        document.addEventListener('pointerdown', pointer);
        return () => { document.removeEventListener('keydown', keyboard); document.removeEventListener('pointerdown', pointer); };
    }, [menuOpen]);
    const close = () => setMenuOpen(false);
    const signOut = async () => {
        setError('');
        try { await logout(); close(); } catch { setError(ui.auth.providerError); }
    };
    return <header className={styles.header} ref={headerRef} data-public-navigation>
        <a href="#main-content" className={styles.skipLink}>{copy.skip}</a>
        <div className={styles.navBar}>
            <Link href="/" className={styles.brand} aria-label={'FocusED · ' + copy.home}><Logo size={34} /></Link>
            <nav aria-label={copy.explore || copy.prepare} className={styles.desktopLinks}>
                {links.map(link => <Link href={link.href} title={link.label} prefetch={link.href === '/resources' ? false : undefined} key={link.href} aria-current={pathname === link.href || pathname.startsWith(link.href + '/') ? 'page' : undefined}>{link.label}</Link>)}
            </nav>
            <div className={styles.navActions}>
                <AppearanceControls className={styles.desktopAppearance} />
                {isAuthenticated && <TokenBalance compact className={tokenStyles.publicBalance} />}
                {isAuthenticated ? <>
                    <Link href="/dashboard" className={styles.primaryButton}>{copy.workspace}</Link>
                    <Link href="/profile" className={styles.profileButton} aria-label={copy.profile}>{(user?.firstName?.[0] || 'F') + (user?.surname?.[0] || '')}</Link>
                </> : <>
                    <Link href="/login" className={styles.signIn}>{copy.signIn}</Link>
                    <Link href="/register" className={styles.primaryButton}>{copy.signUp}</Link>
                </>}
                <button type="button" className={styles.menuButton} onClick={() => setMenuOpen(open => !open)} ref={toggleRef} disabled={!interactive} aria-busy={!interactive} aria-label={menuOpen ? copy.closeMenu : copy.openMenu} aria-expanded={menuOpen} aria-controls="public-navigation">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d={menuOpen ? 'M6 6l12 12M6 18 18 6' : 'M4 6h16M4 12h16M4 18h16'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </button>
            </div>
        </div>
        <div id="public-navigation" className={styles.mobilePanel} hidden={!menuOpen}>
            <nav aria-label={copy.openMenu} className={styles.mobileLinks}>
                {links.concat([{ href: '/notices', label: copy.notices }, { href: '/contact', label: copy.contact }]).map(link => <Link href={link.href} prefetch={link.href === '/resources' ? false : undefined} onClick={close} key={link.href}>{link.label}</Link>)}
                {user?.role === 'admin' && <Link href="/admin" onClick={close}>{copy.admin}</Link>}
                {isAuthenticated && <Link href="/profile" onClick={close}>{copy.profile}</Link>}
            </nav>
            <AppearanceControls showLabels />
            <div className={styles.mobileAuth}>
                {isAuthenticated ? <button type="button" className={styles.secondaryButton} onClick={signOut}>{t.logout}</button> : <Link href="/login" className={styles.secondaryButton} onClick={close}>{copy.signIn}</Link>}
            </div>
            {error && <p role="alert">{error}</p>}
        </div>
    </header>;
}
