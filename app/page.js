import HomePage from './HomePage';
import { quickQuestions } from '../content/quick-questions.mjs';
import { dailyIndex } from './lib/quick-question.mjs';
import { SITE_ORIGIN, SITE_DESCRIPTION, publicPageMetadata, serializeStructuredData } from './lib/public-site.mjs';

export const metadata = {
    ...publicPageMetadata({ title: 'Study with a clear next step', description: SITE_DESCRIPTION, path: '/' }),
    title: { absolute: 'FocusED | Study with a clear next step' },
};

// The page is cached and rebuilt every half hour, so the question of the day is in the HTML.
export const revalidate = 1800;

export default function Page() {
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'FocusED', url: SITE_ORIGIN, description: SITE_DESCRIPTION };
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(website) }} /><HomePage quickQuestionIndex={dailyIndex(quickQuestions.length)} /></>;
}
