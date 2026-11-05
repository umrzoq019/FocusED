import { notFound } from 'next/navigation';
import { mockExams, findMockExam } from '../../../content/mock-exams.mjs';
import { publicPageMetadata } from '../../lib/public-site.mjs';
import { validateMockExam } from '../../lib/mock-exam.mjs';
import MockExam from '../MockExam';

export function generateStaticParams() { return mockExams.map(exam => ({ slug: exam.slug })); }
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const exam = findMockExam(slug);
  if (!exam) return {};
  return publicPageMetadata({ title: exam.title, description: exam.description, path: '/mock-exams/' + slug });
}
export default async function MockExamPage({ params }) {
  const { slug } = await params;
  const exam = findMockExam(slug);
  if (!exam) notFound();
  const errors = validateMockExam(exam);
  if (errors.length) throw new Error('Invalid authored practice set: ' + errors.join(' '));
  return <MockExam key={slug} exam={exam} />;
}
