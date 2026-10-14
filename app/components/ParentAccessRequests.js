'use client';
import {useEffect,useState} from 'react';
import {useAuth} from '../contexts/AuthContext';
import {supabase} from '../lib/supabase';
export default function ParentAccessRequests(){
    const {user,users}=useAuth();const [links,setLinks]=useState([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
    const load=async()=>{const {data,error}=await supabase.from('parent_student_links').select('*').eq('student_id',user.id).neq('status','revoked');if(error)setError('Family access requests could not be loaded.');else{setLinks(data || []);setError('');}};
    useEffect(()=>{if(user?.role==='student')load();},[user?.id]);
    const respond=async(id,status)=>{setBusy(true);setError('');try{const {error}=await supabase.from('parent_student_links').update({status}).eq('id',id).select('id').single();if(error)throw new Error(error.message);await load();}catch(failure){setError(failure.message);}finally{setBusy(false);}};
    if(user?.role!=='student')return null;
    return <section className='card' style={{padding:'24px',marginTop:'24px'}}><h2>Family access</h2><p style={{margin:'12px 0',color:'var(--text-secondary)'}}>You choose who can see your courses and released classroom results. Your messages, notes and drafts stay private.</p>{error&&<p role='alert'>{error} <button className='btn btn-ghost' onClick={load}>Retry</button></p>}{!links.length&&!error&&<p>No family access requests.</p>}{links.map(link=><div key={link.id} style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center',marginTop:12}}><span>{users.find(person=>person.id===link.parent_id)?.firstName || 'Parent'} · {link.status}</span>{link.status==='pending'&&<button className='btn btn-primary' disabled={busy} onClick={()=>respond(link.id,'approved')}>Approve access</button>}<button className='btn btn-secondary' disabled={busy} onClick={()=>respond(link.id,'revoked')}>{link.status==='approved'?'Revoke access':'Decline'}</button></div>)}</section>;
}
