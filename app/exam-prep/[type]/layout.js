import { publicPageMetadata, qualificationPages } from '../../lib/public-site.mjs';

export async function generateMetadata({ params }) {
    const { type } = await params;
    const page = qualificationPages[type];
    if (!page) return { title: 'Preparation route unavailable', robots: { index: false, follow: true } };
    return publicPageMetadata({ ...page, path: `/exam-prep/${type}` });
}

export default function QualificationLayout({ children }) { return children; }
