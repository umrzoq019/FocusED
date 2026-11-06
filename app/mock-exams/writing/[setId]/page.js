import { notFound } from 'next/navigation';
import { findWritingMock, ieltsWritingMocks } from '../../../../content/ielts-writing-mocks.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import WritingPractice from '../WritingPractice';

export function generateStaticParams() { return ieltsWritingMocks.map(paper => ({ setId: paper.id })); }
export async function generateMetadata({ params }) {
    const { setId } = await params, paper = findWritingMock(setId);
    return paper ? publicPageMetadata({ title: paper.title, description: paper.description + ' Two original Academic Writing tasks with visual data, a 60-minute clock and provisional feedback.', path: '/mock-exams/writing/' + paper.id }) : {};
}
export default async function WritingPaperPage({ params }) {
    const { setId } = await params, mock = findWritingMock(setId);
    if (!mock) notFound();
    return <WritingPractice mock={mock}/>;
}
