import { publicPageMetadata } from '../../lib/public-site.mjs';
import Contest from './Contest';

export const metadata = publicPageMetadata({
  title: 'Weekly SAT contest',
  description: 'Ten SAT questions, the same for every student, once a week. Ranked on score, then on time, with a Monday reset.',
  path: '/mock-exams/contest',
});

export default function ContestPage() { return <Contest />; }
