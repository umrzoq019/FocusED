import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Contact',
    description: 'Send feedback, report a broken question, or ask the FocusED team for help with your account or classroom.',
    path: '/contact',
});

export default function ContactLayout({ children }) {
    return children;
}
