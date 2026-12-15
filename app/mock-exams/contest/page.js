import { publicPageMetadata } from '../../lib/public-site.mjs';
import Contest from './Contest';

export const metadata = publicPageMetadata({
  title: 'Weekly SAT contest',
  description: 'Ten SAT questions every week in five leagues from Bronze to Diamond. Earn XP, keep a weekly streak and move up from the top of your league.',
  path: '/mock-exams/contest',
});

export default function ContestPage() { return <Contest />; }
