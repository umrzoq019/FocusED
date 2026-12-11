import { notFound } from 'next/navigation';
import { uzbekistanDiagnostics } from '../../../../content/uzbekistan-diagnostics.mjs';
import { publicPageMetadata } from '../../../lib/public-site.mjs';
import { assessmentHref, assessmentTracks } from '../../../lib/uzbekistan-assessments.mjs';
import AssessmentRoom from '../AssessmentRoom';

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(uzbekistanDiagnostics).map(grade => ({ grade })); }

export async function generateMetadata({ params }) {
    const { grade } = await params;
    if (!Object.hasOwn(assessmentTracks, grade)) return {};
    const { title, description } = assessmentTracks[grade];
    return publicPageMetadata({ title: title.en, description: description.en, path: assessmentHref(grade) });
}

export default async function GradeAssessmentPage({ params }) {
    const { grade } = await params;
    if (!Object.hasOwn(uzbekistanDiagnostics, grade)) notFound();
    return <AssessmentRoom grade={grade} bank={uzbekistanDiagnostics[grade]} />;
}
