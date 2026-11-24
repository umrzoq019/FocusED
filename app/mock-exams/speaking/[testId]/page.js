import { notFound } from 'next/navigation';
import { ieltsSpeakingMocks } from '../../../../content/ielts-speaking-mocks.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import SpeakingPractice from '../SpeakingPractice';

export function generateStaticParams() { return ieltsSpeakingMocks.map(test => ({ testId: test.id })); }
export async function generateMetadata({ params }) {
    const { testId } = await params, test = ieltsSpeakingMocks.find(item => item.id === testId);
    return test ? publicPageMetadata({ title: test.title, description: test.description + ' Three-part IELTS Speaking practice with timers and a self-check.', path: '/mock-exams/speaking/' + test.id }) : {};
}
export default async function SpeakingTestPage({ params }) {
    const { testId } = await params, test = ieltsSpeakingMocks.find(item => item.id === testId);
    if (!test) notFound();
    return <SpeakingPractice test={test} />;
}
