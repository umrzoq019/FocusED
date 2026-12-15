import Link from 'next/link';
import { ProductIcon } from './AppIcons';
import ClassroomInsights from './ClassroomInsights';

// Teacher-only list of every summative in a classroom with a direct link to its class report.
export default function ClassroomReports({ classId, className = '', code = '', students = [], summatives = [], studentCount = 0, onOpenSummatives }) {
    return (
        <div className="animate-fadeInUp">
            <ClassroomInsights classId={classId} className={className} code={code} students={students} summatives={summatives} />
            <h3 style={{ marginBottom: 'var(--space-sm)' }}>Class reports</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)', maxWidth: '62ch' }}>
                Pick a summative to see topic, subtopic and knowledge-versus-application results, each student&rsquo;s rank, and a message for parents. Reports use the marks already saved, so a summative can be reported once some papers are marked.
            </p>
            {summatives.length === 0 ? (
                <div className="glass-card" style={{ padding: 'var(--space-lg)' }}>
                    <h4>No summatives to report on yet</h4>
                    <p style={{ color: 'var(--text-secondary)', margin: '8px 0 12px' }}>Create and mark a summative first.</p>
                    {onOpenSummatives && <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSummatives}>Go to summatives</button>}
                </div>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 'var(--space-md)' }}>
                    {summatives.map(sum => {
                        const papers = Object.keys(sum.studentPapers || {}).length;
                        return (
                            <li key={sum.id} className="glass-card" style={{ padding: 'var(--space-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                                <div style={{ minWidth: 0 }}>
                                    <h4 style={{ margin: 0 }}>{sum.name}</h4>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', margin: '4px 0 0' }}>
                                        {sum.totalMarks} marks · {papers} of {studentCount} {studentCount === 1 ? 'paper' : 'papers'} in
                                    </p>
                                </div>
                                <Link href={`/classroom/${classId}/summative/${sum.id}/report`} className="btn btn-primary btn-sm" aria-label={`Class report for ${sum.name}`}>
                                    <ProductIcon name="chart" size={14} /> Class report
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
            <p style={{ marginTop: 'var(--space-xl)', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Marked a paper test outside FocusED? Use the <Link href="/mock-exams/report" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>report generator</Link> with a pasted answer key.
            </p>
        </div>
    );
}
