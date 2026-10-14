'use client';
import { useEffect,useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { authFetch } from '../lib/api-client';
import styles from '../components/workspace.module.css';
export default function ParentDashboard() {
    const {user,users,loading:authLoading}=useAuth();
    const router=useRouter();
    const [links,setLinks]=useState([]),[students,setStudents]=useState([]),[query,setQuery]=useState(''),[selected,setSelected]=useState('');
    const [loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState('');
    const load = async () => {
        setError('');setLoading(true);
        try {
            const {data,error}=await supabase.from('parent_student_links').select('*').eq('parent_id',user.id).order('created_at',{ascending:false});
            if(error) throw new Error(error.message);
            const response=await authFetch('/api/parent-data');const result=await response.json();
            if(!response.ok) throw new Error(result.error);
            setLinks(data || []);setStudents(result.students || []);
        } catch(failure) {setError(failure.message);} finally {setLoading(false);}
    };
    useEffect(()=>{if(!authLoading&&user?.role!=='parent')router.replace('/dashboard');if(user?.role==='parent')load();},[user?.id,authLoading]);
    useEffect(()=>{if(!user || user.role!=='parent')return;const channel=supabase.channel('parent-links-'+user.id).on('postgres_changes',{event:'*',schema:'public',table:'parent_student_links',filter:'parent_id=eq.'+user.id},load).subscribe();const focus=()=>{if(document.visibilityState==='visible')load();};window.addEventListener('focus',focus);return()=>{supabase.removeChannel(channel);window.removeEventListener('focus',focus);};},[user?.id]);
    const request=async()=>{if(!selected)return;setBusy(true);setError('');try{const existing=links.find(link=>link.student_id===selected);const mutation=existing?supabase.from('parent_student_links').update({status:'pending'}).eq('id',existing.id):supabase.from('parent_student_links').insert({parent_id:user.id,student_id:selected,status:'pending'});const {error}=await mutation;if(error)throw new Error(error.message);setSelected('');await load();}catch(failure){setError(failure.message);}finally{setBusy(false);}};
    const revoke=async id=>{setBusy(true);try{const {error}=await supabase.from('parent_student_links').update({status:'revoked'}).eq('id',id);if(error)throw new Error(error.message);await load();}catch(failure){setError(failure.message);}finally{setBusy(false);}};
    if(!user || user.role!=='parent') return null;
    const options=users.filter(person=>person.role==='student'&&(!query || (person.firstName+' '+person.surname+' '+person.username).toLowerCase().includes(query.toLowerCase())));
    return <div className={styles.page}><header className={styles.header}><div><p className={styles.eyebrow}>Family progress</p><h1>Parent portal</h1><p className={styles.muted}>See classroom results and course progress after your student approves access.</p></div><button className='btn btn-secondary' onClick={load} disabled={loading}>Refresh</button></header>
        {error&&<p className={styles.error+' '+styles.notice} role='alert'>{error}</p>}
        <section className={styles.card}><h2>Request student access</h2><p>A student can approve or revoke your request from their profile. Their notes and messages stay private.</p><label>Find a student<input className={styles.search} type='search' value={query} onChange={e=>setQuery(e.target.value)} placeholder='Student name or username'/></label><label>Student<select className={styles.search} value={selected} onChange={e=>setSelected(e.target.value)}><option value=''>Choose a student</option>{options.map(person=><option key={person.id} value={person.id}>{person.firstName} {person.surname} (@{person.username})</option>)}</select></label><button className='btn btn-primary' disabled={!selected||busy||links.some(link=>link.student_id===selected&&link.status!=='revoked')} onClick={request}>{busy?'Saving…':'Request access'}</button></section>
        {loading&&<p role='status'>Loading student progress…</p>}
        {links.filter(link=>link.status!=='revoked').map(link=><div className={styles.listRow} key={link.id}><span>{users.find(person=>person.id===link.student_id)?.firstName || 'Student'} · {link.status==='pending'?'Waiting for student approval':'Access approved'}</span><button className='btn btn-ghost' onClick={()=>revoke(link.id)} disabled={busy}>Remove access</button></div>)}
        {students.map(student=><section key={student.id} className={styles.card}><h2>{student.name}</h2><h3>Courses</h3>{student.courses.length?student.courses.map(course=><p key={course.id}>{course.name} · {course.progress || 0}% complete</p>):<p>No course enrollments yet.</p>}<h3>Classrooms</h3>{student.classes.map(cls=><p key={cls.id}>{cls.name} · {cls.teacher_name}</p>)}{!student.classes.length&&<p>No classrooms joined yet.</p>}<h3>Assessment results</h3>{student.exams.map(exam=><div className={styles.listRow} key={exam.id}><span>{exam.name} · {exam.className}</span><strong>{exam.mark==null?'Awaiting grading or teacher release':exam.mark+' / '+exam.totalMarks}</strong></div>)}{!student.exams.length&&<p>No submissions yet.</p>}</section>)}
    </div>;
}
