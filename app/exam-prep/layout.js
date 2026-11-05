import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Exam preparation library',
    description: 'Find subjects, topics, worked examples and original practice across the FocusED preparation library. Search materials and choose a clear next lesson.',
    path: '/exam-prep',
});
// Child qualification layouts need a template at this boundary too.
metadata.title = { default: 'Exam preparation library', template: '%s | FocusED' };

export default function PreparationLayout({ children }) { return children; }
