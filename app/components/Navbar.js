'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
    const navRef = useRef(null);
    const [fit, setFit] = useState(Infinity);
    useEffect(() => { setInteractive(true); }, []);
    const pricingLabel = { en: 'Pricing', uz: 'Narxlar', ru: 'Тарифы', ko: '요금제', zh: '价格' }[language] || 'Pricing';
    // Six destinations fit the bar at full length; free resources stay in the menu and the footer.
    const links = [
        { href: '/exam-prep', label: copy.prepare },
        { href: '/mock-exams', label: practiceLabel },
        { href: '/learn', label: (homeDiscoveryCopy[language] || homeDiscoveryCopy.en).learn },
        { href: '/university', label: copy.university },
        { href: '/community', label: copy.community },
        { href: '/pricing', label: pricingLabel },
    ];
    // Labels differ in length across five languages and the signed-in bar carries more controls,
    // so the bar measures itself: links that do not fit move into the menu instead of being cut off.
    const fitKey = language + '|' + (isAuthenticated ? 1 : 0);
    useLayoutEffect(() => {
        const nav = navRef.current, bar = nav?.parentElement;
        if (!nav || !bar || typeof ResizeObserver === 'undefined') return undefined;
        let widths = null;
        const measure = () => {
            if (getComputedStyle(nav).display === 'none') { setFit(Infinity); return; }
            const items = [...nav.children];
            if (!widths || widths.length !== items.length) {
                const was = items.map(item => item.hidden);
                items.forEach(item => { item.hidden = false; });
                widths = items.map(item => item.getBoundingClientRect().width);
                items.forEach((item, index) => { item.hidden = was[index]; });
            }
            const styles = getComputedStyle(nav), gap = parseFloat(styles.columnGap) || 0;
            const others = [...bar.children].filter(child => child !== nav && getComputedStyle(child).position !== 'absolute').reduce((sum, child) => sum + child.getBoundingClientRect().width, 0);
            const barStyles = getComputedStyle(bar), barGap = parseFloat(barStyles.columnGap) || 0;
            const available = bar.clientWidth - parseFloat(barStyles.paddingLeft) - parseFloat(barStyles.paddingRight) - others - barGap * 2 - parseFloat(styles.marginLeft || 0) - 12;
            let used = 0, count = 0;
            for (const width of widths) { if (used + width + (count ? gap : 0) > available) break; used += width + (count ? gap : 0); count += 1; }
            setFit(count >= widths.length ? Infinity : count);
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(bar);
        [...bar.children].filter(child => child !== nav).forEach(child => observer.observe(child));
        document.fonts?.ready?.then(() => { widths = null; measure(); });
        return () => observer.disconnect();
    }, [fitKey]);
    const overflowing = Number.isFinite(fit);
    const menuLinks = links.concat([{ href: '/resources', label: resourcesLabel }, { href: '/notices', label: copy.notices }, { href: '/contact', label: copy.contact }]);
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
    return <header className={styles.header} ref={headerRef} data-public-navigation data-overflow={overflowing || undefined}>
        <a href="#main-content" className={styles.skipLink}>{copy.skip}</a>
        <div className={styles.navBar}>
            <Link href="/" className={styles.brand} aria-label={'FocusED · ' + copy.home}><Logo size={34} /></Link>
            <nav aria-label={copy.explore || copy.prepare} className={styles.desktopLinks} ref={navRef}>
                {links.map((link, index) => <Link href={link.href} key={link.href} hidden={index >= fit} aria-current={pathname === link.href || pathname.startsWith(link.href + '/') ? 'page' : undefined}>{link.label}</Link>)}
            </nav>
            <div className={styles.navActions}>
                <AppearanceControls className={styles.desktopAppearance} only="language" />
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
                {menuLinks.map(link => <Link href={link.href} prefetch={link.href === '/resources' ? false : undefined} onClick={close} key={link.href}>{link.label}</Link>)}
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
