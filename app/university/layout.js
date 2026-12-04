import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'University hub',
    description: 'Discover universities, build a roadmap and keep applications, documents and deadlines in one workspace.',
    path: '/university',
});

export default function UniversityLayout({ children }) { return children; }
