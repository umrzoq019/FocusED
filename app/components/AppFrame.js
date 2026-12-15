'use client';
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { canAccess } from '../lib/features';
import { isAdminRoute, isAuthRoute, isGuestPreparationRoute, requiresWorkspaceAuth, usesWorkspaceShell } from '../lib/workspace-routes.mjs';
import { safeAuthDestination } from '../lib/provider-auth.mjs';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import PublicFooter from './PublicFooter';

const Chatbot = dynamic(() => import('./Chatbot'), { ssr: false });

export default function AppFrame({ children }) {
    const pathname = usePathname() || '/';
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { connectionStatus, dataErrors, refreshAll, rolePermissions, loading } = useData();
    const appPage = requiresWorkspaceAuth(pathname);
    const workspaceShell = usesWorkspaceShell(pathname, user);
    const mustSignIn = appPage && !isGuestPreparationRoute(pathname) && !user;
    const adminDenied = isAdminRoute(pathname) && user && (user.role !== 'admin' || user.disabledAt);
    const pageHasFooter = pathname === '/' || pathname === '/updates' || pathname.startsWith('/updates/');
    // Switching between the public and workspace shells swaps the whole page, so the browser
    // can keep the old scroll position (signing in used to land on the dashboard's footer).
    const previousShell = useRef(workspaceShell);
    useEffect(() => {
        if (previousShell.current !== workspaceShell && !window.location.hash) window.scrollTo(0, 0);
        previousShell.current = workspaceShell;
    }, [workspaceShell, pathname]);
    useEffect(() => {
        if (authLoading) return;
        if (mustSignIn) {
            const returnPath = safeAuthDestination(pathname + window.location.search + window.location.hash);
            router.replace('/login?next=' + encodeURIComponent(returnPath));
        } else if (adminDenied) router.replace('/dashboard');
    }, [mustSignIn, adminDenied, authLoading, pathname, router]);
    if (mustSignIn || adminDenied || isAdminRoute(pathname) && authLoading) {
        return <main className="app-wait" aria-live="polite"><div className="spinner" aria-hidden="true" /><p>Opening your workspace…</p></main>;
    }
    const allowed = canAccess(user, rolePermissions, pathname);
    return <>
        {workspaceShell ? <div className="dashboard-layout">
            <Sidebar />
            <main className="main-content" id="main-content">
                {connectionStatus === 'error' && <div className="connection-notice" role="alert">
                    <div><strong>Some content could not be loaded.</strong><span>Your saved data is still in the cloud. {dataErrors.map(error => error.table).join(', ')}</span></div>
                    <button className="btn btn-outline btn-sm" onClick={() => refreshAll()} disabled={loading}>Retry</button>
                </div>}
                {(!appPage || allowed) ? children : <div className="container-fluid"><div className="dashboard-widget"><h1>Access is currently disabled</h1><p>Your administrator has disabled this section for your role.</p><Link className="btn btn-primary" href="/dashboard">Go to dashboard</Link></div></div>}
                {!pageHasFooter && <PublicFooter compact />}
            </main>
        </div> : <>
            {!isAuthRoute(pathname) && <Navbar />}
            <main className="public-content" id="main-content">{children}</main>
            {!pageHasFooter && <PublicFooter compact={isAuthRoute(pathname)} />}
        </>}
        {/* FocusED AI: never during contests or summative work; elsewhere it can open from a
            question card even where the floating button is hidden to keep the page clear. */}
        {user && allowed && canAccess(user, rolePermissions, '/assistant') && !['/assistant', '/admin', '/mock-exams/contest'].some(route => pathname.startsWith(route)) && !/^\/classroom\/.*\/summative\//.test(pathname) && <Chatbot showToggle={!['/watch', '/pricing', '/mock-exams', '/learn', '/national-library', '/messages', '/community', '/contact', '/courses', '/exam-prep', '/classes', '/notices', '/flashcards', '/exam-creator', '/resources', '/university'].some(route => pathname.startsWith(route))} />}
    </>;
}
