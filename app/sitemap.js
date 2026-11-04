import { publicStudyGuides } from '../content/public-study-guides.mjs';
import { SITE_ORIGIN as origin } from './lib/public-site.mjs';

export default function sitemap() {
    const publicPaths = [
        '/', '/exam-prep', '/exam-prep/a-level', '/exam-prep/ielts', '/exam-prep/ap', '/exam-prep/sat',
        '/exam-prep/igcse', '/learn', '/national-library', '/contact', '/install', '/updates', '/terms', '/privacy', '/responsible-ai', '/premium', '/telegram', '/resources',
    ];
    return [
        ...publicPaths.map(path => ({ url: origin + path })),
        ...publicStudyGuides.map(guide => ({ url: origin + '/learn/' + guide.slug, lastModified: guide.updatedAt })),
        { url: origin + '/updates/focused-learning-workspace', lastModified: '2026-10-15' },
        { url: origin + '/updates/computer-science-and-telegram', lastModified: '2026-10-20' },
        { url: origin + '/resources/ielts-writing-task-2', lastModified: '2026-10-20' },
        { url: origin + '/resources/a-level-computer-science-binary', lastModified: '2026-10-20' },
    ];
}
