import { cambridgeQuestions } from '../../../content/cambridge-question-index.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import CambridgeQuestionSearch from './CambridgeQuestionSearch';

export const metadata = publicPageMetadata({
    title: 'Cambridge topical question finder',
    description: 'Find selected Cambridge IGCSE and AS Level questions by topic, syllabus code and year.',
    path: '/exam-prep/past-papers',
});

export default async function Page({ searchParams }) {
    const { level } = await searchParams;
    const initialLevel = ['igcse', 'as'].includes(level) ? level : '';
    return <CambridgeQuestionSearch key={initialLevel} rows={cambridgeQuestions} initialLevel={initialLevel} />;
}
