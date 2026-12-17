import QuestionBank from './QuestionBank';
import { publicPageMetadata } from '../lib/public-site.mjs';

export const metadata = publicPageMetadata({
    title: 'Topical question bank',
    description: 'Find practice questions by exam, subject and topic: Cambridge AS & A Level, IGCSE, AP, IB, SAT, IELTS and Uzbekistan national exams.',
    path: '/question-bank',
});

export default function QuestionBankPage() { return <QuestionBank />; }
