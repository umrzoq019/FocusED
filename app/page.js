import HomePage from './HomePage';
import { quickQuestions } from '../content/quick-questions.mjs';
import { dailyIndex } from './lib/quick-question.mjs';
import { SITE_ORIGIN, SITE_DESCRIPTION, publicPageMetadata, serializeStructuredData } from './lib/public-site.mjs';
import { FOCUSED_SOCIAL_LINKS } from './lib/social-links.mjs';

export const metadata = {
    ...publicPageMetadata({ title: 'Study with a clear next step', description: SITE_DESCRIPTION, path: '/' }),
    title: { absolute: 'FocusED | Study with a clear next step' },
};

// The page is cached and rebuilt every half hour, so the question of the day is in the HTML.
export const revalidate = 1800;

export default function Page() {
    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'Organization',
                '@id': `${SITE_ORIGIN}/#organization`,
                name: 'FocusED',
                url: SITE_ORIGIN,
                sameAs: [
                    ...FOCUSED_SOCIAL_LINKS.map(item => item.href),
                    'https://github.com/umrzoq019/FocusED',
                    'https://split-focused.vercel.app',
                ],
            },
            {
                '@type': 'WebSite',
                '@id': `${SITE_ORIGIN}/#website`,
                name: 'FocusED',
                url: SITE_ORIGIN,
                description: SITE_DESCRIPTION,
                publisher: { '@id': `${SITE_ORIGIN}/#organization` },
                inLanguage: ['en', 'uz', 'ru', 'ko', 'zh'],
                potentialAction: {
                    '@type': 'SearchAction',
                    target: `${SITE_ORIGIN}/exam-prep?q={search_term_string}`,
                    'query-input': 'required name=search_term_string',
                },
            },
        ],
    };
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(structuredData) }} /><HomePage quickQuestionIndex={dailyIndex(quickQuestions.length)} /></>;
}
