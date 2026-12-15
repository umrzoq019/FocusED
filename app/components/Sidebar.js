'use client';
import { ProductIcon } from './AppIcons';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { canAccess } from '../lib/features';
import Logo from './Logo';
import TokenBalance from './TokenBalance';
import tokenStyles from './ai-tokens.module.css';
import AppearanceControls from './AppearanceControls';
import AssessmentViewSync from './AssessmentViewSync';
import { useLanguage } from '../contexts/LanguageContext';
import { workspaceNavigation } from '../locales/workspace-navigation.mjs';
import { WORKSPACE_FOCUSES, focusLabels, workspaceFocusLabel } from '../lib/workspace-focus.mjs';
import { useWorkspaceFocus } from '../lib/use-workspace-focus';
import focusStyles from './sidebar-focus.module.css';
import {
    IconDashboard, IconCreator, IconPrep, IconUni, IconMessages, IconClasses, IconAI,
    IconStudyRoom, IconFlashcards, IconNotes, IconMetrics, IconMistakeLog,
    IconStudyArchive, IconStudyPlans, IconPremiumStar, IconCourses,
    IconPractice, IconContest, IconSkills, IconReports, IconHelp
} from './AppIcons';
import { activeNavHref, workspaceSections } from '../lib/sidebar-nav.mjs';

const PRACTICE_ICONS = { practice: IconPractice, contest: IconContest, skills: IconSkills, reports: IconReports };

const IconAdmin = ({ size = 22, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
);

const IconParent = ({ size = 22, color = "currentColor" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);

export default function Sidebar() {
    const { user, logout } = useAuth();
    const { language, ui, t } = useLanguage();
    const labels = workspaceNavigation[language] || workspaceNavigation.en;
    const pathname = usePathname();
    const router = useRouter();
    const { connectionStatus, lastSyncedAt, rolePermissions } = useData();
    const [isOpen, setIsOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [checkerSelected, setCheckerSelected] = useState(false);
    const [moreOpen, setMoreOpen] = useState(false);
    useEffect(() => { try { setMoreOpen(localStorage.getItem('focused_nav_more') === '1'); } catch {} }, []);
    const toggleMore = () => setMoreOpen(open => { const next = !open; try { localStorage.setItem('focused_nav_more', next ? '1' : '0'); } catch {} return next; });
    const asideRef = useRef(null), menuRef = useRef(null);
    const { focus: selectedFocus, selectFocus } = useWorkspaceFocus(user?.id);
    const focusCopy = focusLabels[language] || focusLabels.en;
    useEffect(() => { setMobileOpen(false); }, [pathname]);
    // Keep the current page's link inside the scrolling list, even when it sits below the fold.
    useEffect(() => {
        const current = asideRef.current?.querySelector('.sidebar-nav a[aria-current="page"]');
        current?.scrollIntoView?.({ block: 'nearest' });
    }, [pathname, checkerSelected, user?.role, selectedFocus.id, mobileOpen, isOpen]);
    useEffect(() => {
        if (!mobileOpen) return;
        const panel = asideRef.current;
        const targets = () => [...panel.querySelectorAll('a[href],button:not(:disabled),select:not(:disabled)')].filter(node => node.getClientRects().length);
        targets()[0]?.focus();
        const keydown = event => {
            if (event.key === 'Escape') { event.preventDefault(); setMobileOpen(false); return; }
            if (event.key !== 'Tab') return;
            const controls = targets(), first = controls[0], last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        };
        panel.addEventListener('keydown', keydown);
        return () => { panel.removeEventListener('keydown', keydown); menuRef.current?.focus(); };
    }, [mobileOpen]);

    if (!user) return null;

    const ICONS = { dashboard: IconDashboard, parent: IconParent, admin: IconAdmin, classes: IconClasses, creator: IconCreator, checker: IconCreator, courses: IconCourses, prep: IconPrep, plans: IconStudyPlans, cards: IconFlashcards, assistant: IconAI, study: IconStudyRoom, speaking: IconPrep, mistakes: IconMistakeLog, metrics: IconMetrics, archive: IconStudyArchive, notes: IconNotes, community: IconMessages, messages: IconMessages, notices: IconNotes, university: IconUni, help: IconHelp, contact: IconNotes, premium: IconPremiumStar, ...PRACTICE_ICONS };
    const itemLabels = { ...labels, admin: ui.nav.admin, checker: focusCopy.checker, speaking: 'IELTS Speaking', community: ui.nav.community, notices: ui.nav.notices, university: ui.nav.university, contact: ui.nav.contact, prep: labels.prep, cards: labels.cards };
    const sectionLabels = { teaching: labels.teaching, study: labels.groupStudy, practice: labels.groupPractice, progress: labels.progress, together: labels.groupTogether, ahead: labels.groupAhead, help: labels.help, more: labels.more };
    const sections = workspaceSections(user.role, selectedFocus.id).map(section => ({
        ...section,
        label: sectionLabels[section.key] || '',
        items: section.items.map(entry => ({ href: entry.href, icon: ICONS[entry.key] || IconNotes, label: itemLabels[entry.key] || entry.key, isPremium: entry.key === 'premium', isChecker: entry.key === 'checker' })),
    }));
    const visibleHrefs = sections.flatMap(section => section.items.filter(item => canAccess(user, rolePermissions, item.href)).map(item => item.href));
    const currentHref = activeNavHref(pathname, visibleHrefs.filter(href => !href.includes('?')));
    return (
        <>
        <AssessmentViewSync onChange={setCheckerSelected} />
        <TokenBalance compact className={tokenStyles.mobile} />
        <button ref={menuRef} className="workspace-menu" onClick={() => { setIsOpen(true); setMobileOpen(!mobileOpen); }} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} aria-controls="workspace-sidebar"><ProductIcon name="menu" size={20} /> <span>FocusED</span></button>
        {mobileOpen && <button className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <aside ref={asideRef} id="workspace-sidebar" aria-label="Workspace navigation" role={mobileOpen ? 'dialog' : undefined} aria-modal={mobileOpen || undefined} className={`sidebar ${isOpen ? 'open' : 'closed'} ${mobileOpen ? 'mobile-open' : ''}`}>
            <div className="sidebar-header">
                <Link href="/dashboard" onClick={() => setMobileOpen(false)} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
                    <Logo size={isOpen ? 32 : 28} showText={isOpen} collapsed={!isOpen} />
                </Link>
                <button onClick={() => mobileOpen ? setMobileOpen(false) : setIsOpen(!isOpen)} className="toggle-btn" aria-label={mobileOpen ? 'Close navigation' : 'Toggle Sidebar'}>
                    {isOpen ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18L9 12L15 6" /></svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18L15 12L9 6" /></svg>
                    )}
                </button>
            </div>

            <TokenBalance compact={!isOpen} className={tokenStyles.sidebarBalance} />
            {user.role !== 'parent' && <div className={focusStyles.focus}>
                <label htmlFor="workspace-focus" className={isOpen ? focusStyles.label : focusStyles.hidden}>{focusCopy.label}</label>
                <div className={focusStyles.selector}>
                    <IconPrep size={18} />
                    <select id="workspace-focus" aria-label={focusCopy.choose} title={workspaceFocusLabel(selectedFocus, language)} value={selectedFocus.id} onChange={event => {
                        const next = selectFocus(event.target.value);
                        setMobileOpen(false); router.push(next.href);
                    }} className={!isOpen ? focusStyles.collapsed : ''}>
                        {WORKSPACE_FOCUSES.map(focus => <option key={focus.id} value={focus.id}>{workspaceFocusLabel(focus, language)}</option>)}
                    </select>
                </div>
            </div>}

            <nav className="sidebar-nav">
                {sections.map((section, si) => {
                    const items = section.items.filter(item => canAccess(user, rolePermissions, item.href));
                    if (!items.length) return null;
                    const holdsCurrent = section.more && items.some(item => item.href === currentHref || (item.isChecker && pathname === '/exam-creator' && checkerSelected));
                    const expanded = !section.more || moreOpen || holdsCurrent;
                    return (
                    <div key={section.key} className="sidebar-section">
                        {section.more ? (
                            <button type="button" className="sidebar-more" aria-expanded={expanded} aria-controls="sidebar-more-items" onClick={toggleMore} disabled={holdsCurrent} title={!isOpen ? section.label : undefined}>
                                <span className="nav-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></svg></span>
                                {isOpen && <span className="nav-label">{section.label}</span>}
                                {isOpen && <svg className="sidebar-more-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>}
                            </button>
                        ) : isOpen && section.label ? (
                            <p className="sidebar-section-label">{section.label}</p>
                        ) : null}
                        {!isOpen && si > 0 && !section.more && <div className="sidebar-divider" />}
                        {expanded && <div id={section.more ? 'sidebar-more-items' : undefined}>{items.filter(item => canAccess(user, rolePermissions, item.href)).map(item => {
                            const isActive = item.isChecker ? pathname === '/exam-creator' && checkerSelected : !(item.href === '/exam-creator' && checkerSelected) && item.href === currentHref;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    title={!isOpen ? item.label : undefined}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`nav-item ${isActive ? 'active' : ''} ${item.isPremium ? 'nav-item-premium' : ''}`}
                                >
                                    <span className="nav-icon">
                                        <Icon size={20} color="currentColor" />
                                    </span>
                                    {isOpen && (
                                        <>
                                            <span className="nav-label">{item.label}</span>
                                            {item.tag && <span className="nav-tag">{item.tag}</span>}
                                        </>
                                    )}
                                </Link>
                            );
                        })}</div>}
                    </div>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                {isOpen && connectionStatus === 'error' && (
                    <div className="sidebar-connection" role="status">
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: connectionStatus === 'connected' ? '#10B981' : connectionStatus === 'error' ? '#EF4444' : '#F59E0B' }} />
                        <span title={lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString(language) : undefined}>{labels.attention}</span>
                    </div>
                )}
                <Link href="/profile" aria-label={t.profile} onClick={() => setMobileOpen(false)} className="user-profile" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="avatar avatar-sm" style={{ background: 'var(--brand-gradient)', color: 'white', overflow: 'hidden' }}>
                        {user.avatar?.startsWith('http') || user.avatar?.startsWith('/') 
                            ? <img src={user.avatar} alt="Avatar" style={{width: '100%', height: '100%', objectFit: 'cover'}} /> 
                            : (user.avatar || (user.firstName ? user.firstName[0] : 'U'))}
                    </div>
                    {isOpen && (
                        <div className="user-info">
                            <p className="user-name" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {user.firstName} {user.surname}
                                {user.isPremium && <span className="badge badge-brand" style={{ fontSize: '10px', padding: '2px 6px' }}>Premium</span>}
                            </p>
                            <p className="user-role">@{user.username || 'student'}</p>
                        </div>
                    )}
                </Link>
                <button onClick={logout} aria-label={t.logout} className="sign-out-btn">
                    <span className="nav-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2"><path d="M9 21H5C4.44772 21 4 20.5523 4 20V4C4 3.44772 4.44772 3 5 3H9" strokeLinecap="round" /><path d="M16 17L21 12L16 7" strokeLinecap="round" strokeLinejoin="round" /><path d="M21 12H9" strokeLinecap="round" /></svg>
                    </span>
                    {isOpen && <span>{t.logout}</span>}
                </button>
                {isOpen && <div className="sidebar-appearance"><AppearanceControls compact /></div>}
            </div>
        </aside>
        </>
    );
}
