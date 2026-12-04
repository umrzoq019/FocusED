import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Premium',
    description: 'Keep your study conversations, take every course and build a consistent preparation routine with FocusED Premium.',
    path: '/premium',
});

export default function PremiumLayout({ children }) { return children; }
