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
    // Students join the weekly league there; teachers run class contests from the same page.
    items.push({ key: 'contest', href: '/mock-exams/contest' });
    if (role !== 'teacher' && (focusId === 'all' || focusId === 'sat')) items.push({ key: 'skills', href: '/mock-exams/sat' });
    if (role === 'teacher' || role === 'admin') items.push({ key: 'reports', href: '/mock-exams/report' });
    return items;
}

/**
 * The whole workspace menu for a role, as plain data. Sidebar.js adds icons and labels.
 * Students see the everyday study loop first; occasional tools (notes, archive, the exam
 * creator and checker, notices, help, contact) sit behind one "More" toggle so the visible
 * list stays short. Teachers get their teaching tools first.
 * Each section: { key, items: [{ key, href }], more?: true }.
 */
export function workspaceSections(role, focusId = 'all') {
    const teacher = role === 'teacher', parent = role === 'parent', admin = role === 'admin';
    const practice = practiceNavItems(role, focusId);
    const speaking = ['all', 'ielts'].includes(focusId) ? [{ key: 'speaking', href: '/mock-exams/speaking' }] : [];
    const item = (key, href) => ({ key, href });
    const creator = item('creator', '/exam-creator'), checker = item('checker', '/exam-creator?view=checker');
    const help = [item('help', '/help'), item('contact', '/contact')];
    if (parent) return [
        { key: 'start', items: [item('dashboard', '/dashboard'), item('parent', '/parent')] },
        { key: 'together', items: [item('community', '/community'), item('messages', '/messages'), item('notices', '/notices')] },
        { key: 'help', items: help },
    ];
    const start = { key: 'start', items: [item('dashboard', '/dashboard'), ...(admin ? [item('admin', '/admin')] : [])] };
    if (teacher) return [
        start,
        { key: 'teaching', items: [item('classes', '/classes'), creator, checker, item('courses', '/courses'), ...practice.filter(entry => entry.key === 'reports')] },
        { key: 'study', items: [item('prep', '/exam-prep'), item('assistant', '/assistant')] },
        { key: 'practice', items: practice.filter(entry => entry.key !== 'reports') },
        { key: 'together', items: [item('community', '/community'), item('messages', '/messages')] },
        { key: 'more', more: true, items: [item('metrics', '/metrics'), item('notes', '/notes'), item('archive', '/study-archive'), item('study', '/study-room'), item('notices', '/notices'), ...help] },
        { key: 'end', items: [item('premium', '/premium')] },
    ];
    return [
        start,
        { key: 'study', items: [item('prep', '/exam-prep'), item('courses', '/courses'), item('plans', '/study-plans'), item('cards', '/flashcards'), item('assistant', '/assistant'), item('study', '/study-room')] },
        { key: 'practice', items: [...practice.filter(entry => entry.key !== 'reports'), ...speaking, item('mistakes', '/mistake-log')] },
        { key: 'progress', items: [item('metrics', '/metrics'), ...(admin ? practice.filter(entry => entry.key === 'reports') : [])] },
        { key: 'together', items: [item('classes', '/classes'), item('community', '/community'), item('messages', '/messages')] },
        { key: 'ahead', items: [item('university', '/university')] },
        { key: 'more', more: true, items: [item('notes', '/notes'), item('archive', '/study-archive'), creator, checker, item('notices', '/notices'), ...help] },
        { key: 'end', items: [item('premium', '/premium')] },
    ];
}
