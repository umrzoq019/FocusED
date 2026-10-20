const origin = 'https://focused-edu.vercel.app';

export default function sitemap() {
    const publicPaths = [
        '/', '/exam-prep', '/exam-prep/a-level', '/exam-prep/ielts', '/exam-prep/ap', '/exam-prep/sat',
        '/exam-prep/igcse', '/contact', '/install', '/updates', '/terms', '/privacy', '/responsible-ai', '/premium', '/telegram',
    ];
    return [
        ...publicPaths.map(path => ({ url: origin + path })),
        { url: origin + '/updates/focused-learning-workspace', lastModified: '2026-10-15' },
        { url: origin + '/updates/computer-science-and-telegram', lastModified: '2026-10-20' },
    ];
}
