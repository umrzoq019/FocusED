import { publicStudyGuides } from '../content/public-study-guides.mjs';
import { SITE_ORIGIN as origin } from './lib/public-site.mjs';

export default function sitemap() {
    const publicPaths = [
        '/', '/exam-prep', '/exam-prep/a-level', '/exam-prep/ielts', '/exam-prep/ap', '/exam-prep/sat',
        '/exam-prep/igcse', '/learn', '/contact', '/install', '/updates', '/terms', '/privacy', '/responsible-ai',
    ];
    return [
        ...publicPaths.map(path => ({ url: origin + path })),
        ...publicStudyGuides.map(guide => ({ url: origin + '/learn/' + guide.slug, lastModified: guide.updatedAt })),
        { url: origin + '/updates/focused-learning-workspace', lastModified: '2026-10-15' },
    ];
}
