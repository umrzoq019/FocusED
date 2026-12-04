import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Course center',
    description: 'Browse FocusED courses by qualification and subject, then continue the lesson that comes next.',
    path: '/courses',
});

export default function CoursesLayout({ children }) { return children; }
