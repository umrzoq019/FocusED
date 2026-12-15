// Which practice tools appear in the sidebar, and which link is "current".
// Pure functions so the rules can be tested without rendering the sidebar.

/** The path part of a link, without a query string or hash. */
export function navBase(href = '') {
    return String(href).split(/[?#]/)[0] || '/';
}

/** True when `pathname` is this link's page or one of its sub-pages. */
export function navMatches(pathname = '', href = '') {
    const base = navBase(href);
    if (pathname === base) return true;
    if (base === '/dashboard' || base === '/') return false;
    if (base === '/classes' && pathname.startsWith('/classroom/')) return true;
    return pathname.startsWith(base + '/');
}

/**
 * The single link that should be marked current: the most specific match.
 * Without this, "/mock-exams" would stay highlighted on "/mock-exams/sat".
 */
export function activeNavHref(pathname, hrefs = []) {
    let best = null;
    for (const href of hrefs) {
        if (!navMatches(pathname, href)) continue;
        if (best === null || navBase(href).length > navBase(best).length) best = href;
    }
    return best;
}

/**
 * Practice tools for the Learning / Teaching section.
 * key picks the icon and the translated label in Sidebar.js.
 */
export function practiceNavItems(role, focusId = 'all') {
    if (role === 'parent') return [];
    const items = [{ key: 'practice', href: '/mock-exams' }];
    // The weekly contest is open to student accounts only (the API checks the role).
    if (role === 'student') items.push({ key: 'contest', href: '/mock-exams/contest' });
    if (role !== 'teacher' && (focusId === 'all' || focusId === 'sat')) items.push({ key: 'skills', href: '/mock-exams/sat' });
    if (role === 'teacher' || role === 'admin') items.push({ key: 'reports', href: '/mock-exams/report' });
    return items;
}
