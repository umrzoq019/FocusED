import Link from 'next/link';
import { notFound } from 'next/navigation';
import { mockExams } from '../../../../../content/mock-exams.mjs';
import { drillPool } from '../../../../lib/sat-drill.mjs';
import MockExam from '../../../MockExam';

export default async function RecallDrillPage({ params, searchParams }) {
    const { kind, domain } = await params;
    if (!['math', 'rw', 'reading'].includes(kind) || domain.length > 150) notFound();
    const { after } = await searchParams;
    const pool = drillPool(mockExams, kind, domain);
    const rows = [...pool.filter(row => row.question.id !== after), ...pool.filter(row => row.question.id === after)].slice(0, 5);
    if (!rows.length) return <div className="container-fluid"><h1>Choose a practice topic</h1><p>There is no published drill on this topic yet.</p><Link href="/mock-exams">Browse practice sets</Link></div>;
    const exam = {
        slug: 'recall-' + kind + '-' + encodeURIComponent(domain),
        title: domain + ' · ' + rows.length + '-question drill',
        kind, qualification: rows[0].exam.qualification, minutes: 10,
        description: 'Practise the same skill with questions from the published FocusED bank.',
        scope: 'This targeted drill gives feedback and raw marks after submission.',
        instructions: ['Answer each question before opening the worked solutions.'],
        originHref: '/mistake-log', originLabel: 'Mistake log',
        passages: [...new Map(rows.flatMap(({ exam, question }) => (exam.passages || [])
            .filter(passage => passage.id === question.passageId).map(passage => [passage.id, passage]))).values()],
        questions: rows.map(row => row.question),
    };
    return <MockExam exam={exam} />;
}
