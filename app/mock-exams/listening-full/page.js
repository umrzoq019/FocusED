import FullListeningMock from './FullListeningMock';
import { publicPageMetadata } from '../../lib/public-site.mjs';

export const metadata = publicPageMetadata({ title: 'Full IELTS Listening practice with audio', description: 'Practise four IELTS-style Listening parts with 40 original questions, a complete 29-minute recording, two minutes of checking time and transcript-supported review.', path: '/mock-exams/listening-full' });

export default function FullListeningPage() { return <FullListeningMock/>; }
