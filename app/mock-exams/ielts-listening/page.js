import NativePracticeRoom from '../NativePracticeRoom';
import { publicPageMetadata } from '../../lib/public-site.mjs';

export const metadata = publicPageMetadata({ title: 'IELTS Listening practice room', description: 'Listen to three original recordings and practise 18 map, completion and multiple-choice questions, with study playback, once-only drills and evidence-based answer review.', path: '/mock-exams/ielts-listening' });

export default function IeltsListeningPage() { return <NativePracticeRoom type="ielts"/>; }
