import NativePracticeRoom from '../NativePracticeRoom';
import { publicPageMetadata } from '../../lib/public-site.mjs';

export const metadata = publicPageMetadata({ title: 'SAT Reading, Writing and Math module practice', description: 'Practise original published SAT questions in 27-question Reading and Writing or 22-question Math modules, with timers and explanations linked to the exact skill lesson.', path: '/mock-exams/sat-modules' });

export default async function SatModulesPage({ searchParams }) {
    const request = await searchParams;
    const section = ['reading-writing', 'math'].includes(request?.section) ? request.section : undefined;
    return <NativePracticeRoom type="sat" section={section}/>;
}
