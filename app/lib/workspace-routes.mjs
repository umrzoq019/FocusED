const AUTH_PATHS = new Set(['/login','/register','/reset','/forgot-password','/reset-password','/auth/callback']);
const SHARED_PATHS = new Set(['/contact','/community','/community/archive','/university/community','/notices','/telegram','/premium']);
export function isAuthRoute(path) { return AUTH_PATHS.has(path); }
export function isAdminRoute(path) { return path === '/admin' || path.startsWith('/admin/'); }
export function isGuestPreparationRoute(path) { return path === '/exam-prep' || path.startsWith('/exam-prep/') || path === '/question-bank'; }
export function isPublicInformationRoute(path) { return path === '/pricing' || path === '/watch' || path === '/learn' || path.startsWith('/learn/') || path === '/mock-exams' || path === '/question-bank' || path.startsWith('/mock-exams/') || path === '/national-library' || path === '/install' || path === '/help' || path === '/terms' || path === '/privacy' || path === '/responsible-ai' || path === '/updates' || path.startsWith('/updates/') || path === '/resources' || path.startsWith('/resources/') || path === '/offline-packs'; }
export function isSharedWorkspaceRoute(path) { return SHARED_PATHS.has(path) || isPublicInformationRoute(path); }
export function requiresWorkspaceAuth(path) { return path !== '/' && !isAuthRoute(path) && !isSharedWorkspaceRoute(path); }
export function usesWorkspaceShell(path, user) {
    if (!user && isGuestPreparationRoute(path)) return false;
    return requiresWorkspaceAuth(path) || Boolean(user && isSharedWorkspaceRoute(path));
}

