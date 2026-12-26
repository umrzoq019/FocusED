export default function robots() {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            // Public discovery is limited to learning and product information.
            // Authentication and database policies enforce access, not robots.txt.
            disallow: [
                '/api/', '/admin', '/dashboard', '/assistant', '/bin', '/classes', '/classroom/', '/courses',
                '/community', '/messages', '/members/', '/notices', '/profile', '/parent', '/metrics', '/notes',
                '/flashcards', '/mistake-log', '/study-', '/university', '/exam-creator', '/worksheet-maker', '/premium',
                '/login', '/register', '/reset', '/forgot-password', '/auth/',
            ],
        },
        sitemap: 'https://focused-edu.vercel.app/sitemap.xml',
        host: 'https://focused-edu.vercel.app',
    };
}
