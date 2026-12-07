import { notFound } from 'next/navigation';
import { mockExams } from '../../../../../../content/mock-exams.mjs';
import { allDrills, buildDrill, drillHref, drillKindOf } from '../../../../../lib/sat-drill.mjs';
import { publicPageMetadata } from '../../../../../lib/public-site.mjs';
import { validateMockExam } from '../../../../../lib/mock-exam.mjs';
import MockExam from '../../../../MockExam';

const SECTION_PARAM = { math: 'math', rw: 'reading-writing' };
export function generateStaticParams() { return allDrills(mockExams).map(({ kind, unit, set }) => ({ section: SECTION_PARAM[kind], domain: unit, set: String(set) })); }

async function drillFor(params) {
  const { section, domain, set } = await params;
  const kind = drillKindOf(section);
  const exam = kind ? buildDrill(mockExams, kind, domain, set) : null;
  return { exam, kind, section, domain, set };
}
export async function generateMetadata({ params }) {
  const { exam, kind, domain, set } = await drillFor(params);
  if (!exam) return {};
  return publicPageMetadata({ title: exam.title, description: exam.description, path: drillHref(kind, domain, set) });
}
export default async function DrillPage({ params }) {
  const { exam } = await drillFor(params);
  if (!exam) notFound();
  const errors = validateMockExam(exam);
  if (errors.length) throw new Error('Invalid drill: ' + errors.join(' '));
  return <MockExam key={exam.slug} exam={exam} />;
}
