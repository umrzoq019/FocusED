import { publicPageMetadata } from '../../lib/public-site.mjs';
import TopicPractice from './TopicPractice';

export const metadata = publicPageMetadata({ title: 'Timed course topic practice', description: 'Practise current questions from your FocusED course topic with a timer, question navigation and written self-review. Topic practice is separate from structured mocks.', path: '/mock-exams/topic' });

export default async function TopicPracticePage({ searchParams }) {
  const query = await searchParams;
  const unitId = typeof query.unit === 'string' && query.unit.trim() && query.unit.length <= 300 ? query.unit : '';
  return <TopicPractice key={unitId + ':' + (query.drill === '5')} unitId={unitId} shortDrill={query.drill === '5'} />;
}
