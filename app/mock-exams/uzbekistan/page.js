import { uzbekistanDiagnostics } from '../../../content/uzbekistan-diagnostics.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import { UZBEKISTAN_PRACTICE } from '../../lib/uzbekistan-assessments.mjs';
import AssessmentIndex from './AssessmentIndex';

export const metadata = publicPageMetadata({
    title: 'Uzbekistan school assessment practice',
    description: 'Original FocusED diagnostics for Grades 4 and 7 and mathematics readiness practice for Grades 9 and 11. Available in Uzbek, Russian and English.',
    path: UZBEKISTAN_PRACTICE,
});

const summaries = Object.entries(uzbekistanDiagnostics).map(([grade, { minutes, questions }]) => ({ grade, minutes, count: questions.length }));

export default function UzbekistanAssessments() { return <AssessmentIndex summaries={summaries} />; }
