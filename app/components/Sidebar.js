'use client';
import { ProductIcon } from './AppIcons';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { canAccess } from '../lib/features';
import Logo from './Logo';
import AppearanceControls from './AppearanceControls';
import { useLanguage } from '../contexts/LanguageContext';
import { workspaceNavigation } from '../locales/workspace-navigation.mjs';
import {
    IconDashboard, IconCreator, IconPrep, IconUni, IconMessages, IconClasses, IconAI,
    IconStudyRoom, IconFlashcards, IconNotes, IconMetrics, IconMistakeLog,
    IconStudyArchive, IconStudyPlans, IconPremiumStar, IconCourses
} from './AppIcons';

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
    const { connectionStatus, lastSyncedAt, rolePermissions } = useData();
    const [isOpen, setIsOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    useEffect(() => { setMobileOpen(false); }, [pathname]);

    if (!user) return null;

    const sections = [];
    
    // Core Section
    sections.push({
        label: 'CORE',
        items: [
            { icon: IconDashboard, label: 'Dashboard', href: '/dashboard' },
            ...(user.role === 'admin' ? [{ icon: IconAdmin, label: 'Admin Hub', href: '/admin' }] : []),
            ...(user.role === 'parent' ? [{ icon: IconParent, label: 'Parent Portal', href: '/parent' }] : []),
        ]
    });

    // Learning Section (Hidden from parents, adjusted for teachers)
    if (user.role !== 'parent') {
        sections.push({
            label: user.role === 'teacher' ? 'TEACHING' : 'LEARNING',
            items: [
                { icon: IconCourses, label: 'My Courses', href: '/courses' },
                { icon: IconClasses, label: 'Classrooms', href: '/classes' },
                { icon: IconCreator, label: 'Exam Creator', href: '/exam-creator' },
                ...(user.role !== 'teacher' ? [
                    { icon: IconPrep, label: 'Exam Prep', href: '/exam-prep' },
                    { icon: IconStudyPlans, label: 'Study Plans', href: '/study-plans' },
                    { icon: IconFlashcards, label: 'Flashcards', href: '/flashcards' },
                ] : []),
                { icon: IconStudyRoom, label: 'Study Room', href: '/study-room' },
                { icon: IconNotes, label: 'Notes', href: '/notes' },
                { icon: IconAI, label: 'AI Assistant', href: '/assistant' },
            ]
        });

        sections.push({
            label: 'SOCIAL',
            items: [
                { icon: IconUni, label: ui.nav.university, href: '/university' },
                { icon: IconMessages, label: ui.nav.community, href: '/community' },
                { icon: IconNotes, label: ui.nav.notices, href: '/notices' },
                { icon: IconMessages, label: 'Messages', href: '/messages' },
            ]
        });

        sections.push({
            label: 'PROGRESS',
            items: [
                { icon: IconMetrics, label: 'My Metrics', href: '/metrics', tag: 'New' },
                { icon: IconStudyArchive, label: 'Archive', href: '/study-archive' },
                ...(user.role !== 'teacher' ? [{ icon: IconMistakeLog, label: 'Mistake Log', href: '/mistake-log' }] : []),
            ]
        });
    }

    sections.push({
        label: 'SETTINGS',
        items: [
            { icon: IconNotes, label: ui.nav.contact, href: '/contact' },
            { icon: IconPremiumStar, label: 'Premium', href: '/premium', isPremium: true },
        ]
    });

    if (user.role === 'parent') sections.push({ label: 'SOCIAL', items: [{ icon: IconMessages, label: ui.nav.community, href: '/community' }, { icon: IconNotes, label: ui.nav.notices, href: '/notices' }, { icon: IconMessages, label: labels.messages, href: '/messages' }] });
    const routeLabels = { '/dashboard': labels.dashboard, '/parent': labels.parent, '/courses': labels.courses, '/classes': labels.classes, '/exam-creator': labels.creator, '/exam-prep': labels.prep, '/study-plans': labels.plans, '/flashcards': labels.cards, '/study-room': labels.study, '/notes': labels.notes, '/assistant': labels.assistant, '/messages': labels.messages, '/metrics': labels.metrics, '/study-archive': labels.archive, '/mistake-log': labels.mistakes, '/premium': labels.premium, '/admin': ui.nav.admin };
    const sectionLabels = { CORE: labels.core, LEARNING: labels.learning, TEACHING: labels.teaching, SOCIAL: labels.social, PROGRESS: labels.progress, SETTINGS: labels.settings };
    sections.forEach(section => { section.label = sectionLabels[section.label] || section.label; section.items.forEach(item => { item.label = routeLabels[item.href] || item.label; }); });
    return (
        <>
        <button className="workspace-menu" onClick={() => { setIsOpen(true); setMobileOpen(!mobileOpen); }} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen}><ProductIcon name="menu" size={20} /> <span>FocusED</span></button>
        {mobileOpen && <button className="sidebar-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
        <aside className={`sidebar ${isOpen ? 'open' : 'closed'} ${mobileOpen ? 'mobile-open' : ''}`}>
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

            <nav className="sidebar-nav">
                {sections.map((section, si) => (
                    <div key={section.label} className="sidebar-section">
                        {isOpen && (
                            <p className="sidebar-section-label">{section.label}</p>
                        )}
                        {!isOpen && si > 0 && <div className="sidebar-divider" />}
                        {section.items.filter(item => canAccess(user, rolePermissions, item.href)).map(item => {
                            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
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
                                        <Icon size={20} color={isActive ? "var(--brand-primary)" : "currentColor"} />
                                    </span>
                                    {isOpen && (
                                        <>
                                            <span className="nav-label">{item.label}</span>
                                            {item.tag && <span className="nav-tag">{item.tag}</span>}
                                        </>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer">
                {isOpen && (
                    <div className="sidebar-connection">
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: connectionStatus === 'connected' ? '#10B981' : connectionStatus === 'error' ? '#EF4444' : '#F59E0B' }} />
                        <span title={lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString(language) : undefined}>{connectionStatus === 'connected' ? labels.connected : connectionStatus === 'error' ? labels.attention : labels.loading}</span>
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
                                {user.isPremium && <span className="badge badge-brand" style={{ fontSize: '10px', padding: '2px 6px' }}>⭐ PRO</span>}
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
