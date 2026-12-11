import { cambridgeQuestions } from '../../../content/cambridge-question-index.mjs';
import { cambridgeLevels } from '../../lib/cambridge-topical-search.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import CambridgeQuestionSearch from './CambridgeQuestionSearch';

export const metadata = publicPageMetadata({
    title: 'Cambridge topical question finder',
    description: 'Find selected Cambridge IGCSE, AS and A Level questions by topic, syllabus code, paper and year.',
    path: '/exam-prep/past-papers',
});

export default async function Page({ searchParams }) {
    const { level, code } = await searchParams;
    const initialLevel = cambridgeLevels.some(([value]) => value === level) ? level : '';
    const initialCode = cambridgeQuestions.some(row => row.code === code) ? code : '';
    return <CambridgeQuestionSearch key={initialLevel + ':' + initialCode} rows={cambridgeQuestions} initialLevel={initialLevel} initialCode={initialCode} />;
}
