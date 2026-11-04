import HomePage from './HomePage';
import { SITE_ORIGIN, SITE_DESCRIPTION, publicPageMetadata, serializeStructuredData } from './lib/public-site.mjs';

export const metadata = {
    ...publicPageMetadata({ title: 'Study with a clear next step', description: SITE_DESCRIPTION, path: '/' }),
    title: { absolute: 'FocusED | Study with a clear next step' },
};

export default function Page() {
    const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: 'FocusED', url: SITE_ORIGIN, description: SITE_DESCRIPTION };
    return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeStructuredData(website) }} /><HomePage /></>;
}
