import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Install FocusED',
    description: 'Install FocusED as a web app or download the Android build for faster study access on phone and desktop.',
    path: '/install',
});

export default function InstallLayout({ children }) {
    return children;
}
