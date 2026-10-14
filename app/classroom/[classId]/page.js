'use client';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { canViewExamResults } from '../../lib/exam-validation.mjs';
import dynamic from 'next/dynamic';
import { ProductIcon } from '../../components/AppIcons';

const ClassroomSessions = dynamic(() => import('../../components/ClassroomSessions'), { loading: () => <p role="status">Loading live lessons…</p> });

export default function ClassroomPage() {
    const params = useParams();
    const { user, users, isAuthenticated, loading: authLoading } = useAuth();
    const { getClass, addClass_student, removeStudent, addSummative, loading: dataLoading } = useData();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('overview');
    const [showAddStudent, setShowAddStudent] = useState(false);
    const [showAddSummative, setShowAddSummative] = useState(false);
    const [studentUserId, setStudentUserId] = useState('');
    const [studentSearch, setStudentSearch] = useState('');
    const [summativeName, setSummativeName] = useState('');
    const [summativeMarks, setSummativeMarks] = useState('100');
    const [mounted, setMounted] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => { setMounted(true); }, []);

    const cls = getClass(params.classId);
    const isTeacherOwner = user?.role === 'admin' || (user?.role === 'teacher' && cls?.teacherId === user?.id);
    const isTeacher = isTeacherOwner;
    const isStudent = (user?.role === 'student' || user?.role === 'admin') && cls?.students?.some(s => s.userId === user?.id);

    useEffect(() => {
        if (mounted && !authLoading && !isAuthenticated) router.push('/login');
    }, [mounted, authLoading, isAuthenticated, router]);

    if (!mounted || authLoading || dataLoading) return (
        <div className="container" style={{ padding: 'var(--space-2xl)' }}>
            <div className="skeleton" style={{ height: '100px', width: '60%', marginBottom: 'var(--space-xl)' }} />
            <div className="tabs" style={{ marginBottom: 'var(--space-xl)', opacity: 0.5 }}>
                <div className="skeleton" style={{ height: '40px', width: '120px', borderRadius: 'var(--radius-md)' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 'var(--space-lg)' }}>
                <div className="skeleton" style={{ height: '400px', width: '100%' }} />
                <div className="skeleton" style={{ height: '400px', width: '100%' }} />
            </div>
        </div>
    );
    if (!cls || (!isTeacherOwner && !isStudent)) return <div className="container" style={{ padding: 'var(--space-2xl)' }}><h1>Classroom unavailable</h1><p style={{ margin: '16px 0' }}>This classroom was removed, or your account is not enrolled.</p><Link href="/classes" className="btn btn-primary">Go to my classes</Link></div>;

    const handleAddStudent = async () => {
        if (!studentUserId) return;
        setBusy(true); setError('');
        try {
        await addClass_student(cls.id, studentUserId);
        setStudentUserId('');
        setStudentSearch('');
        setShowAddStudent(false);
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    const handleAddSummative = async () => {
        if (!summativeName.trim()) return;
        if (!Number.isInteger(Number(summativeMarks)) || Number(summativeMarks) < 1 || Number(summativeMarks) > 1000) { setError('Total marks must be between 1 and 1,000.'); return; }
        setBusy(true); setError('');
        try {
        await addSummative(cls.id, summativeName.trim(), summativeMarks);
        setSummativeName('');
        setSummativeMarks('100');
        setShowAddSummative(false);
        } catch (err) { setError(err.message); }
        finally { setBusy(false); }
    };

    // Get fresh class data
    const freshClass = getClass(params.classId);
    const students = freshClass?.students || [];
    const summatives = freshClass?.summatives || [];
    const availableStudents = users.filter(member => member.role === 'student' && !member.disabledAt && !students.some(student => student.userId === member.id));
    const matchingStudents = availableStudents.filter(member => `${member.firstName} ${member.surname} ${member.username}`.toLowerCase().includes(studentSearch.trim().toLowerCase()))
        .sort((a, b) => `${a.firstName} ${a.surname}`.localeCompare(`${b.firstName} ${b.surname}`));

    return (
        <div className="classroom-page page-enter">
            <div className="container-lg" style={{ padding: 'var(--space-xl) var(--space-lg)' }}>
                {/* Breadcrumb */}
                <div style={{ marginBottom: 'var(--space-lg)' }}>
                    <Link href="/dashboard" style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>← Dashboard</Link>
                </div>

                {/* Header */}
                <div className="class-header animate-fadeInUp" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem' }}>{freshClass.name}</h1>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)', flexWrap: 'wrap' }}>
                            {freshClass.subject && <span className="badge badge-violet">{freshClass.subject}</span>}
                            <span className="badge badge-blue"><ProductIcon name="users" size={14} /> {students.length} students</span>
                            <span className="badge badge-green"><ProductIcon name="file" size={14} /> {summatives.length} summatives</span>
                            {isTeacherOwner && <span className="badge badge-amber">Code: {freshClass.code}</span>}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                {error && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: '16px' }}>{error}</p>}
                <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
                    <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
                    <button className={`tab ${activeTab === 'sessions' ? 'active' : ''}`} onClick={() => setActiveTab('sessions')}>Live lessons</button>
                    <button className={`tab ${activeTab === 'summatives' ? 'active' : ''}`} onClick={() => setActiveTab('summatives')}>Summatives</button>
                    <button className={`tab ${activeTab === 'marks' ? 'active' : ''}`} onClick={() => setActiveTab('marks')}>Marks Table</button>
                    <button className={`tab ${activeTab === 'community' ? 'active' : ''}`} onClick={() => setActiveTab('community')}>Community</button>
                </div>

                {/* Overview Tab */}
                {activeTab === 'sessions' && <ClassroomSessions classId={cls.id} canManage={isTeacherOwner} />}
                {activeTab === 'overview' && (
                    <div className="overview-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 'var(--space-lg)' }}>
                        {/* Summatives List */}
                        <div className="glass-card-static animate-fadeInUp" style={{ padding: 'var(--space-lg)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                                <h3><ProductIcon name="file" size={20} /> Summatives</h3>
                                {isTeacherOwner && (
                                    <button className="btn btn-primary btn-sm" onClick={() => setShowAddSummative(true)}>+ New Summative</button>
                                )}
                            </div>
                            {summatives.length === 0 ? (
                                <div className="empty-state" style={{ padding: 'var(--space-xl)' }}>
                                    <div className="empty-icon"><ProductIcon name="file" size={42} /></div>
                                    <h4>No summatives yet</h4>
                                    <p>Create a summative to start assessing students</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                    {summatives.map(sum => {
                                        const studentPaper = sum.studentPapers?.[user?.id];
                                        const showScore = !isTeacherOwner && canViewExamResults(sum, studentPaper) && studentPaper?.mark != null;
                                        return (
                                            <Link key={sum.id} href={`/classroom/${cls.id}/summative/${sum.id}`} className="summative-item" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-md)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: 'var(--text-primary)', transition: 'all var(--transition-fast)' }}>
                                                <div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <strong>{sum.name}</strong>
                                                        {sum.isAIExam && <span style={{ fontSize: '0.65rem', background: 'var(--gradient-primary)', color: 'white', padding: '2px 6px', borderRadius: '4px' }}>AI</span>}
                                                    </div>
                                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                                                        {sum.totalMarks} marks · <ProductIcon name={sum.isAIExam ? 'ai' : sum.markScheme ? 'checkCircle' : 'warning'} size={13} /> {sum.isAIExam ? 'AI Generated' : (sum.markScheme ? 'Mark scheme' : 'No mark scheme')}
                                                        {isTeacherOwner && <> · <ProductIcon name={sum.resultsVisible ? 'unlock' : 'lock'} size={13} /> {sum.resultsVisible ? 'Results released' : 'Results hidden'}</>}
                                                    </div>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                                                    {showScore && (
                                                        <span className="badge badge-green" style={{ fontSize: '0.85rem' }}>{studentPaper.mark}/{studentPaper.totalMarks}</span>
                                                    )}
                                                    <span style={{ color: 'var(--text-tertiary)' }}>→</span>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Students Panel */}
                        <div className="glass-card-static animate-fadeInUp delay-1" style={{ padding: 'var(--space-lg)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                                <h3><ProductIcon name="users" size={20} /> Students</h3>
                                {isTeacherOwner && (
                                    <button className="btn btn-secondary btn-sm" onClick={() => { setStudentUserId(''); setStudentSearch(''); setError(''); setShowAddStudent(true); }}>+ Add</button>
                                )}
                            </div>
                            {students.length === 0 ? (
                                <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                                    <div className="empty-icon"><ProductIcon name="users" size={42} /></div>
                                    <h4>No students yet</h4>
                                    <p>Share class code: <strong>{freshClass.code}</strong></p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    {students.filter(s => isTeacher || s.userId === user?.id).map((student, i) => (
                                        <div key={student.userId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                                <div className="avatar avatar-sm" style={{ background: `hsl(${i * 60}, 60%, 45%)`, fontSize: '0.65rem' }}>
                                                    {student.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                                </div>
                                                <span style={{ fontSize: '0.9rem' }}>{student.name}</span>
                                            </div>
                                            {isTeacher && (
                                                <button aria-label={`Remove ${student.name}`} style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: '0.8rem' }} onClick={async () => { if (!confirm(`Remove ${student.name} from this class?`)) return; try { await removeStudent(cls.id, student.userId); } catch (err) { setError(err.message); } }}><ProductIcon name="close" size={16} /></button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Summatives Tab */}
                {activeTab === 'summatives' && (
                    <div className="animate-fadeInUp">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                            <h3>All Summatives</h3>
                            {isTeacher && <button className="btn btn-primary btn-sm" onClick={() => setShowAddSummative(true)}>+ New Summative</button>}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-md)' }}>
                            {summatives.map(sum => {
                                const studentPaper = sum.studentPapers?.[user?.id];
                                const showScore = !isTeacher && sum.resultsVisible && studentPaper;
                                return (
                                    <Link key={sum.id} href={`/classroom/${cls.id}/summative/${sum.id}`} className="glass-card" style={{ padding: 'var(--space-lg)', textDecoration: 'none', color: 'var(--text-primary)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <h4>{sum.name}</h4>
                                            {showScore && <span className="badge badge-green" style={{ fontSize: '0.9rem' }}>{studentPaper.mark}/{studentPaper.totalMarks}</span>}
                                        </div>
                                        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                            <span className="badge badge-blue">{sum.totalMarks} marks</span>
                                            <span className={`badge ${sum.isAIExam ? 'badge-indigo' : (sum.markScheme ? 'badge-green' : 'badge-coral')}`}>
                                                <ProductIcon name={sum.isAIExam ? 'ai' : sum.markScheme ? 'checkCircle' : 'warning'} size={14} /> {sum.isAIExam ? 'AI Exam' : (sum.markScheme ? 'Mark Scheme' : 'No mark scheme')}
                                            </span>
                                            {isTeacher && (
                                                <span className={`badge ${sum.results_mode === 'immediate' ? 'badge-green' : sum.results_mode === 'after_close' ? 'badge-blue' : 'badge-amber'}`}>
                                                    <ProductIcon name={sum.results_mode === 'immediate' ? 'unlock' : sum.results_mode === 'after_close' ? 'clock' : 'lock'} size={14} /> {sum.results_mode === 'immediate' ? 'Immediate Results' : sum.results_mode === 'after_close' ? 'Results After Close' : 'Manual Release'}
                                                </span>
                                            )}
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-sm)' }}>
                                            {isTeacher ? `${Object.keys(sum.studentPapers || {}).length} / ${students.length} papers graded` : (studentPaper ? 'Submitted' : 'Pending submission')}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Marks Table Tab */}
                {activeTab === 'marks' && (
                    <div className="animate-fadeInUp">
                        <MarksTable cls={freshClass} students={students} summatives={summatives} isTeacher={isTeacher} user={user} />
                    </div>
                )}

                {/* Community Tab */}
                {activeTab === 'community' && (
                    <div className="animate-fadeInUp">
                        <div className="glass-card-static" style={{ padding: 'var(--space-lg)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                                <h3><ProductIcon name="message" size={20} /> Community</h3>
                                <Link href="/university" className="btn btn-primary btn-sm">Open Community Hub</Link>
                            </div>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                To discuss with your class, please visit the Community Hub and select your class group on the left.
                                The Community Hub acts identically to Google Classroom stream, allowing you to share posts, resources, and announcements!
                            </p>
                            <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                <strong><ProductIcon name="info" size={16} /> Note:</strong>
                                <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Classrooms automatically have a group chat generated. By navigating to the university hub, you will see a list of communities you are part of, including your class group.</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Add Student Modal */}
                {showAddStudent && (
                    <div className="modal-backdrop" onClick={() => { if (!busy) setShowAddStudent(false); }}>
                        <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="add-student-title" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3 id="add-student-title">Add Student</h3>
                                <button className="btn btn-ghost btn-icon" aria-label="Close add student" disabled={busy} onClick={() => setShowAddStudent(false)}><ProductIcon name="close" size={18} /></button>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>Choose a registered student to give them access to this classroom and its community. Students can also join with class code <strong>{freshClass.code}</strong>.</p>
                            <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="form-label" htmlFor="class-student-search">Find a student</label>
                                <input id="class-student-search" className="form-input" placeholder="Search name or username" value={studentSearch} onChange={e => { setStudentSearch(e.target.value); setStudentUserId(''); }} disabled={busy} autoFocus />
                                <label className="form-label" htmlFor="class-student-choice" style={{ marginTop: 'var(--space-md)' }}>Registered student</label>
                                <select id="class-student-choice" className="form-input" value={studentUserId} onChange={e => setStudentUserId(e.target.value)} disabled={busy || matchingStudents.length === 0}>
                                    <option value="">Select a student</option>
                                    {matchingStudents.map(member => <option key={member.id} value={member.id}>{[member.firstName, member.surname].filter(Boolean).join(' ') || member.username}{member.username ? ` (@${member.username})` : ''}</option>)}
                                </select>
                                {matchingStudents.length === 0 && <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>{availableStudents.length ? 'No students match your search.' : 'All registered students are already enrolled. Invite new students to create an account, then share the class code.'}</p>}
                            </div>
                            {error && <p role="alert" style={{ color: 'var(--color-red)' }}>{error}</p>}
                            <button className="btn btn-primary w-full" onClick={handleAddStudent} disabled={busy || !studentUserId}>{busy ? 'Adding…' : 'Add Student'}</button>
                        </div>
                    </div>
                )}

                {/* Add Summative Modal */}
                {showAddSummative && (
                    <div className="modal-backdrop" onClick={() => setShowAddSummative(false)}>
                        <div className="modal-content" onClick={e => e.stopPropagation()}>
                            <div className="modal-header">
                                <h3>New Summative</h3>
                                <button className="btn btn-ghost btn-icon" aria-label="Close add summative" onClick={() => setShowAddSummative(false)}><ProductIcon name="close" size={18} /></button>
                            </div>
                            <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                                <label className="form-label">Summative Name</label>
                                <input className="form-input" placeholder="e.g. Unit 1 Test" value={summativeName} onChange={e => setSummativeName(e.target.value)} autoFocus />
                            </div>
                            <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                                <label className="form-label">Total Marks</label>
                                <input type="number" className="form-input" value={summativeMarks} onChange={e => setSummativeMarks(e.target.value)} min="1" />
                            </div>
                            {error && <p role="alert" style={{ color: 'var(--color-red)' }}>{error}</p>}
                            <button className="btn btn-primary w-full" onClick={handleAddSummative} disabled={busy}>{busy ? 'Creating…' : 'Create Summative'}</button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx>{`
        .summative-item:hover { background: var(--bg-glass-strong) !important; }
        @media (max-width: 768px) {
          .overview-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
        </div>
    );
}

function MarksTable({ cls, students, summatives, isTeacher, user }) {
    const { updateStudentMark } = useData();
    const displayStudents = isTeacher ? students : students.filter(s => s.userId === user?.id);

    const getMark = (summative, studentUserId) => {
        if (!canViewExamResults(summative, summative.studentPapers?.[studentUserId], isTeacher)) return '';
        const mark = summative.studentPapers?.[studentUserId]?.mark;
        return (mark !== undefined && mark !== null) ? mark : '';
    };

    const getTotal = (summative, studentUserId) => {
        return summative.studentPapers?.[studentUserId]?.total_marks || summative.total_marks || summative.totalMarks || 100;
    };

    const getStudentAvg = (student) => {
        if (summatives.length === 0) return '—';
        let total = 0, count = 0;
        summatives.forEach(sum => {
            const mark = getMark(sum, student.userId);
            if (mark !== '') {
                const totalM = getTotal(sum, student.userId);
                total += (mark / totalM) * 100;
                count++;
            }
        });
        return count > 0 ? (total / count).toFixed(1) + '%' : '—';
    };

    const getClassAvg = (summative) => {
        let total = 0, count = 0;
        students.forEach(s => {
            const mark = getMark(summative, s.userId);
            if (mark !== '') { total += mark; count++; }
        });
        return count > 0 ? (total / count).toFixed(1) : '—';
    };

    const exportCSV = () => {
        if (!displayStudents.length || !summatives.length) return;

        const headers = ['Student Name', 'Email', ...summatives.map(s => `${s.name} (/${s.totalMarks || s.total_marks})`), 'Overall Average (%)'];

        const rows = displayStudents.map(student => {
            const row = [
                student.name,
                student.email || '',
                ...summatives.map(sum => getMark(sum, student.userId) === '' ? '—' : getMark(sum, student.userId)),
                getStudentAvg(student).replace('%', '')
            ];
            return row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',');
        });

        const csvContent = "data:text/csv;charset=utf-8," + [headers.map(h => `"${h}"`).join(','), ...rows].join('\n');

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${cls.name}_Marks_Export_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="glass-card-static" style={{ padding: 'var(--space-xl)', overflowX: 'auto', borderTop: '4px solid var(--brand-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)', flexWrap: 'wrap', gap: '16px' }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ProductIcon name="chart" size={20} /> Academic Record
                </h3>
                {isTeacher && summatives.length > 0 && (
                    <button className="btn btn-outline btn-sm" onClick={exportCSV} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ProductIcon name="download" size={16} /> Export CSV
                    </button>
                )}
            </div>

            {summatives.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-2xl)' }}>
                    <div className="empty-icon"><ProductIcon name="chart" size={42} /></div>
                    <h4>No Assessments Yet</h4>
                    <p style={{ color: 'var(--text-tertiary)' }}>Create a summative to start tracking student progress</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="data-table" style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--bg-muted)', borderBottom: '2px solid var(--border-light)' }}>
                            <tr>
                                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'left', minWidth: '150px' }}>Student</th>
                                {summatives.map(s => (
                                    <th key={s.id} style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center', minWidth: '100px' }}>
                                        {s.name}
                                        <div style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-tertiary)', marginTop: '4px' }}>
                                            Max: {s.total_marks || s.totalMarks}
                                        </div>
                                    </th>
                                ))}
                                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>Avg Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayStudents.length === 0 ? (
                                <tr><td colSpan={summatives.length + 2} style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--text-tertiary)' }}>No students found.</td></tr>
                            ) : (
                                displayStudents.map(student => (
                                    <tr key={student.userId} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                        <td style={{ padding: '16px', fontWeight: 500 }}>
                                            {student.name}
                                        </td>
                                        {summatives.map(sum => (
                                            <td key={sum.id} style={{ padding: '12px', textAlign: 'center' }}>
                                                {isTeacher ? (
                                                    <input
                                                        type="number"
                                                        key={`${sum.id}-${getMark(sum, student.userId)}`}
                                                        defaultValue={getMark(sum, student.userId)}
                                                        onBlur={async (e) => { const input = e.currentTarget, value = Number(input.value); if (input.value === '' || !Number.isInteger(value) || value < 0 || value > getTotal(sum, student.userId)) { input.value = getMark(sum, student.userId); return; } if (value === getMark(sum, student.userId)) return; try { await updateStudentMark(cls.id, sum.id, student.userId, value); } catch (err) { input.value = getMark(sum, student.userId); alert(err.message); } }}
                                                        placeholder="—"
                                                        min="0"
                                                        max={getTotal(sum, student.userId)}
                                                        style={{
                                                            width: '60px', textAlign: 'center',
                                                            padding: '6px', borderRadius: '4px',
                                                            background: getMark(sum, student.userId) === '' ? 'var(--bg-glass)' : 'var(--bg-main)',
                                                            border: '1px solid var(--border-light)',
                                                            color: 'var(--text-primary)',
                                                            fontWeight: getMark(sum, student.userId) !== '' ? 600 : 400
                                                        }}
                                                    />
                                                ) : (
                                                    <span style={{ fontWeight: 600, color: getMark(sum, student.userId) === '' ? 'var(--text-tertiary)' : 'var(--text-primary)' }}>
                                                        {getMark(sum, student.userId) !== '' ? getMark(sum, student.userId) : '—'}
                                                    </span>
                                                )}
                                            </td>
                                        ))}
                                        <td style={{ padding: '16px', textAlign: 'center' }}>
                                            <span className={`badge ${parseFloat(getStudentAvg(student)) >= 80 ? 'badge-green' : parseFloat(getStudentAvg(student)) >= 50 ? 'badge-amber' : 'badge-coral'}`} style={{ fontWeight: 700 }}>
                                                {getStudentAvg(student)}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        {isTeacher && displayStudents.length > 1 && (
                            <tfoot>
                                <tr style={{ borderTop: '2px solid var(--border-light)', background: 'var(--bg-glass-strong)' }}>
                                    <td style={{ padding: '16px', fontWeight: 700, color: 'var(--text-secondary)' }}>Class Average</td>
                                    {summatives.map(sum => {
                                        const avg = getClassAvg(sum);
                                        const perc = avg !== '—' ? ((parseFloat(avg) / (sum.total_marks || sum.totalMarks)) * 100).toFixed(0) : 0;
                                        return (
                                            <td key={sum.id} style={{ padding: '16px', textAlign: 'center', fontWeight: 700 }}>
                                                {avg !== '—' ? (
                                                    <div>
                                                        <div>{avg}</div>
                                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', fontWeight: 500 }}>{perc}%</div>
                                                    </div>
                                                ) : '—'}
                                            </td>
                                        );
                                    })}
                                    <td></td>
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>
            )}
        </div>
    );
}
