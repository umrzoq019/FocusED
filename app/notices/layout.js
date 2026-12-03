import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Notices',
    description: 'Platform updates, study opportunities and community announcements from FocusED, reviewed before they are published.',
    path: '/notices',
});

export default function NoticesLayout({ children }) { return children; }
