const AUTH_PATHS = new Set(['/login','/register','/reset','/forgot-password','/reset-password','/auth/callback']);
const SHARED_PATHS = new Set(['/contact','/community','/community/archive','/university/community','/notices','/telegram','/premium']);
export function isAuthRoute(path) { return AUTH_PATHS.has(path); }
export function isPublicInformationRoute(path) { return path === '/watch' || path === '/learn' || path.startsWith('/learn/') || path === '/mock-exams' || path.startsWith('/mock-exams/') || path === '/national-library' || path === '/install' || path === '/help' || path === '/terms' || path === '/privacy' || path === '/responsible-ai' || path === '/updates' || path.startsWith('/updates/') || path === '/resources' || path.startsWith('/resources/'); }
export function isSharedWorkspaceRoute(path) { return SHARED_PATHS.has(path) || isPublicInformationRoute(path); }
export function requiresWorkspaceAuth(path) { return path !== '/' && !isAuthRoute(path) && !isSharedWorkspaceRoute(path); }
export function usesWorkspaceShell(path, user) {
    if (!user && path.startsWith('/exam-prep')) return false;
    return requiresWorkspaceAuth(path) || Boolean(user && isSharedWorkspaceRoute(path));
}

