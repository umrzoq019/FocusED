import { publicPageMetadata } from '../../lib/public-site.mjs';
import Contest from './Contest';

export const metadata = publicPageMetadata({
  title: 'Weekly league and class contests',
  description: 'Earn XP for practice questions answered correctly on the first try, climb five leagues from Bronze to Diamond, win AI credits for top places, and run contests for your class.',
  path: '/mock-exams/contest',
});

export default function ContestPage() { return <Contest />; }
