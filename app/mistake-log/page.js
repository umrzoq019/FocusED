'use client';
import { uiLocale } from '../lib/ui-locale.mjs';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {useAuth} from '../contexts/AuthContext';
import {useData} from '../contexts/DataContext';
import PracticeRecall from './PracticeRecall';
import DrillWeakTopics from '../components/DrillWeakTopics';
import { ERROR_TAXONOMY, errorTaxonomyKey, getTaxonomyMeta, readTaxonomyMap, summarizeErrorTaxonomy } from '../lib/error-taxonomy.mjs';

const emptyDraft = () => ({subject:'',category:'',question:'',yourAnswer:'',correctAnswer:''});
const fieldStyle = {marginBottom:'var(--space-md)'};

export default function MistakeLogPage() {
    const {user,isAuthenticated,loading:authLoading}=useAuth();
    const {mistakeLogs,addMistake,updateMistake,deleteMistake,loading:dataLoading}=useData();
    const router=useRouter();
    const [mounted,setMounted]=useState(false);
    const [filterSubject,setFilterSubject]=useState('All');
    const [filterTax,setFilterTax]=useState('All');
    const [taxMap,setTaxMap]=useState({});
    const [draftTax,setDraftTax]=useState('');
    const [search,setSearch]=useState('');
    const [expandedId,setExpandedId]=useState(null);
    const [editorOpen,setEditorOpen]=useState(false);
    const [editingId,setEditingId]=useState(null);
    const [draft,setDraft]=useState(emptyDraft);
    const [busy,setBusy]=useState(false);
    const [error,setError]=useState('');
    const [status,setStatus]=useState('');

    useEffect(()=>{setMounted(true);},[]);
    useEffect(()=>{if(mounted&&!authLoading&&!isAuthenticated)router.push('/login');},[mounted,authLoading,isAuthenticated,router]);
    useEffect(()=>{setEditorOpen(false);setEditingId(null);setDraft(emptyDraft());setDraftTax('');setError('');setStatus('');if(!user?.id){setTaxMap({});return;}try{setTaxMap(readTaxonomyMap(window.localStorage.getItem(errorTaxonomyKey(user.id))));}catch{setTaxMap({});}},[user?.id]);

    if(!mounted||authLoading||!user)return <div className="spinner-container" style={{display:'flex',justifyContent:'center',margin:'80px'}}><div className="spinner"/></div>;

    const ownMistakes=mistakeLogs.filter(mistake=>mistake.userId===user.id);
    const subjects=[...new Set(ownMistakes.map(mistake=>mistake.subject||'General'))].sort();
    const topics=[...new Set(ownMistakes.map(mistake=>mistake.category||'General'))];
    const taxSummary=summarizeErrorTaxonomy(ownMistakes.map(m=>m.id),taxMap);
    const persistTax=(next)=>{setTaxMap(next);try{window.localStorage.setItem(errorTaxonomyKey(user.id),JSON.stringify(next));}catch{}};
    const filtered=ownMistakes.filter(mistake=>(filterSubject==='All'||(mistake.subject||'General')===filterSubject)&&(filterTax==='All'||(filterTax==='untagged'?!taxMap[mistake.id]:taxMap[mistake.id]===filterTax))&&`${mistake.question} ${mistake.subject||''} ${mistake.category||''}`.toLowerCase().includes(search.trim().toLowerCase()));
    const setField=(field,value)=>setDraft(previous=>({...previous,[field]:value}));
    const openEditor=mistake=>{
        setEditingId(mistake?.id??null);
        setDraft(mistake?{subject:mistake.subject||'',category:mistake.category||'',question:mistake.question||'',yourAnswer:mistake.yourAnswer||'',correctAnswer:mistake.correctAnswer||''}:emptyDraft());
        setDraftTax(mistake?taxMap[mistake.id]||'':'');
        setError('');setStatus('');setEditorOpen(true);
    };
    const save=async event=>{
        event.preventDefault();if(busy)return;
        setBusy(true);setError('');setStatus('');
        try{
            const saved=editingId===null?await addMistake(draft):await updateMistake(editingId,draft);
            const nextTax={...taxMap}; if(draftTax) nextTax[saved.id]=draftTax; else delete nextTax[saved.id]; persistTax(nextTax);
            setExpandedId(saved.id);setFilterSubject('All');setFilterTax('All');setSearch('');setEditorOpen(false);setDraft(emptyDraft());setDraftTax('');setEditingId(null);setStatus('Mistake saved to your log.');
        }catch(saveError){setError(saveError.message||'Your mistake could not be saved. Your draft is still here; try again.');}
        finally{setBusy(false);}
    };
    const remove=async mistake=>{
        if(busy||!window.confirm('Delete this mistake from your log?'))return;
        setBusy(true);setError('');setStatus('');
        try{
            await deleteMistake(mistake.id);
            if(taxMap[mistake.id]){const nextTax={...taxMap};delete nextTax[mistake.id];persistTax(nextTax);}
            if(editingId===mistake.id){setEditorOpen(false);setEditingId(null);setDraft(emptyDraft());}
            if(expandedId===mistake.id)setExpandedId(null);
            setFilterSubject('All');setStatus('Mistake deleted.');
        }catch(deleteError){setError(deleteError.message||'Your mistake could not be deleted. Try again.');}
        finally{setBusy(false);}
    };

    return <div className="container-fluid page-enter">
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:'var(--space-md)',flexWrap:'wrap',marginBottom:'var(--space-xl)'}}>
            <div><h1 className="text-gradient" style={{marginBottom:'4px'}}>Mistake Log</h1><p style={{color:'var(--text-secondary)'}}>Record a question, review your correction, and practice the topics you find difficult.</p></div>
            <button className="btn btn-primary" onClick={()=>openEditor()} disabled={busy}>+ Add mistake</button>
        </div>
        {ownMistakes.length > 0 && <DrillWeakTopics compact />}
        <PracticeRecall key={user.id} actor={user.id} />
        {error&&<p role="alert" style={{color:'var(--color-red)',...fieldStyle}}>{error}</p>}
        {status&&<p role="status" style={{color:'var(--color-green)',...fieldStyle}}>{status}</p>}
        {editorOpen&&<form className="dashboard-widget" onSubmit={save} style={{marginBottom:'var(--space-xl)',padding:'var(--space-lg)'}} aria-label={editingId===null?'Add mistake':'Edit mistake'}>
            <h2 style={{fontSize:'1.2rem',...fieldStyle}}>{editingId===null?'Add a mistake':'Edit your mistake'}</h2>
            <fieldset disabled={busy} style={{border:0,padding:0,margin:0}}>
                <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:'var(--space-md)'}}>
                    <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-subject">Subject</label><input id="mistake-subject" className="form-input" value={draft.subject} onChange={event=>setField('subject',event.target.value)} placeholder="e.g. Mathematics or Biology" required maxLength={100} list="mistake-subjects"/><datalist id="mistake-subjects">{subjects.map(subject=><option key={subject} value={subject}/>)}</datalist></div>
                    <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-topic">Topic (optional)</label><input id="mistake-topic" className="form-input" value={draft.category} onChange={event=>setField('category',event.target.value)} placeholder="e.g. Quadratic equations" maxLength={160}/></div>
                </div>
                <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-taxonomy">Why did you miss this? (optional)</label><select id="mistake-taxonomy" className="form-input" value={draftTax} onChange={event=>setDraftTax(event.target.value)}><option value="">Untagged</option>{ERROR_TAXONOMY.map(item=><option key={item.id} value={item.id}>{item.label} — {item.description}</option>)}</select></div>
                <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-question">Question or problem</label><textarea id="mistake-question" className="form-input" value={draft.question} onChange={event=>setField('question',event.target.value)} required maxLength={5000} rows={3}/></div>
                <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-your-answer">Your original answer (optional)</label><textarea id="mistake-your-answer" className="form-input" value={draft.yourAnswer} onChange={event=>setField('yourAnswer',event.target.value)} maxLength={5000} rows={2}/></div>
                <div className="form-group" style={fieldStyle}><label className="form-label" htmlFor="mistake-correction">Correction or worked solution</label><textarea id="mistake-correction" className="form-input" value={draft.correctAnswer} onChange={event=>setField('correctAnswer',event.target.value)} required maxLength={5000} rows={4}/></div>
                <div style={{display:'flex',gap:'var(--space-sm)',flexWrap:'wrap'}}><button className="btn btn-primary" type="submit">{busy?'Saving…':'Save mistake'}</button><button className="btn btn-secondary" type="button" onClick={()=>{setEditorOpen(false);setError('');}}>Cancel</button></div>
            </fieldset>
        </form>}
        <div className="dashboard-stats-row" style={{marginBottom:'var(--space-lg)'}}>
            {[['Mistakes recorded',ownMistakes.length],['Subjects',subjects.length],['Topics to review',topics.length]].map(([label,count])=><div className="stat-card" key={label}><div><div className="stat-value">{count}</div><div className="stat-label">{label}</div></div></div>)}
        </div>
        {ownMistakes.length>0&&<div role="group" aria-label="Filter by error type" style={{display:'flex',flexWrap:'wrap',gap:'var(--space-xs)',marginBottom:'var(--space-lg)'}}>
            <button type="button" className={`btn btn-sm ${filterTax==='All'?'btn-primary':'btn-secondary'}`} aria-pressed={filterTax==='All'} onClick={()=>setFilterTax('All')}>All ({taxSummary.total})</button>
            {ERROR_TAXONOMY.map(item=>{const count=taxSummary.counts[item.id]||0;const active=filterTax===item.id;return <button key={item.id} type="button" className="btn btn-sm" aria-pressed={active} onClick={()=>setFilterTax(active?'All':item.id)} title={item.description} style={{background:active?item.color:item.bg,color:active?'#ffffff':item.color,border:`1px solid ${item.color}55`}}>{item.label} ({count})</button>;})}
            {taxSummary.untagged>0&&<button type="button" className={`btn btn-sm ${filterTax==='untagged'?'btn-primary':'btn-secondary'}`} aria-pressed={filterTax==='untagged'} onClick={()=>setFilterTax(filterTax==='untagged'?'All':'untagged')}>Untagged ({taxSummary.untagged})</button>}
        </div>}
        <div style={{display:'flex',gap:'var(--space-md)',flexWrap:'wrap',marginBottom:'var(--space-xl)'}}>
            <div style={{flex:'1 1 240px'}}><label className="form-label" htmlFor="mistake-search">Search your log</label><input id="mistake-search" className="form-input" placeholder="Search question, subject, or topic" value={search} onChange={event=>setSearch(event.target.value)}/></div>
            <div style={{flex:'0 1 220px'}}><label className="form-label" htmlFor="mistake-filter">Filter by subject</label><select id="mistake-filter" className="form-input" value={filterSubject} onChange={event=>setFilterSubject(event.target.value)}><option value="All">All subjects</option>{subjects.map(subject=><option key={subject} value={subject}>{subject}</option>)}</select></div>
            <div style={{flex:'0 1 220px'}}><label className="form-label" htmlFor="mistake-tax-filter">Filter by error type</label><select id="mistake-tax-filter" className="form-input" value={filterTax} onChange={event=>setFilterTax(event.target.value)}><option value="All">All error types</option>{ERROR_TAXONOMY.map(item=><option key={item.id} value={item.id}>{item.label} ({taxSummary.counts[item.id]})</option>)}<option value="untagged">Untagged ({taxSummary.untagged})</option></select></div>
        </div>
        {dataLoading&&<p role="status" style={{color:'var(--text-secondary)',...fieldStyle}}>Loading your mistake log…</p>}
        <div style={{display:'grid',gap:'var(--space-lg)'}}>
            {filtered.map(mistake=>{
                const expanded=expandedId===mistake.id;
                const date=mistake.createdAt?new Date(mistake.createdAt):null;
                return <article key={mistake.id} className="dashboard-widget" style={{padding:'clamp(16px, 3vw, 28px)',borderLeft:'4px solid var(--color-red)'}}>
                    <p style={{fontWeight:600,fontSize:'0.95rem',marginBottom:'var(--space-sm)',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{mistake.question}</p>
                    <div style={{display:'flex',gap:'var(--space-sm)',flexWrap:'wrap',alignItems:'center',...fieldStyle}}><span className="badge badge-brand">{mistake.subject||'General'}</span><span className="badge badge-blue">{mistake.category||'General'}</span>{(()=>{const t=getTaxonomyMeta(taxMap[mistake.id]);return t?<span className="badge" style={{background:t.bg,color:t.color,border:`1px solid ${t.color}33`}}>{t.label}</span>:null;})()}{date&&!Number.isNaN(date.getTime())&&<time dateTime={mistake.createdAt} style={{fontSize:'0.75rem',color:'var(--text-tertiary)'}}>{date.toLocaleDateString(uiLocale())}</time>}</div>
                    <div style={{display:'flex',gap:'var(--space-sm)',flexWrap:'wrap'}}>
                        <button className="btn btn-secondary btn-sm" aria-expanded={expanded} aria-controls={'mistake-details-'+mistake.id} onClick={()=>setExpandedId(expanded?null:mistake.id)}>{expanded?'Hide correction':'Review correction'}</button>
                        <button className="btn btn-ghost btn-sm" onClick={()=>openEditor(mistake)} disabled={busy} aria-label={'Edit mistake: '+mistake.question.slice(0,80)}>Edit</button>
                        <button className="btn btn-ghost btn-sm" onClick={()=>remove(mistake)} disabled={busy} aria-label={'Delete mistake: '+mistake.question.slice(0,80)}>Delete</button>
                    </div>
                    {expanded&&<div id={'mistake-details-'+mistake.id} style={{marginTop:'var(--space-lg)',display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,260px),1fr))',gap:'var(--space-lg)'}}>
                        <div><h3 style={{fontSize:'0.8rem',color:'var(--color-red)',marginBottom:'var(--space-sm)'}}>Your original answer</h3><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{mistake.yourAnswer||'No original answer recorded.'}</p></div>
                        <div><h3 style={{fontSize:'0.8rem',color:'var(--color-green)',marginBottom:'var(--space-sm)'}}>Correction or worked solution</h3><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{mistake.correctAnswer||'No correction recorded yet. Edit this mistake to add one.'}</p></div>
                    </div>}
                </article>;
            })}
        </div>
        {!dataLoading&&filtered.length===0&&<div className="dashboard-widget" style={{textAlign:'center',padding:'var(--space-2xl)',marginTop:'var(--space-md)'}}><h2 style={{fontSize:'1.2rem'}}>{ownMistakes.length?'No mistakes match your filters':'Start your mistake log'}</h2><p style={{color:'var(--text-secondary)',marginTop:'var(--space-sm)'}}>{ownMistakes.length?'Try another subject or search phrase.':'Add a question you missed and the correction you want to remember.'}</p>{!ownMistakes.length&&<button className="btn btn-primary" style={{marginTop:'var(--space-md)'}} onClick={()=>openEditor()} disabled={busy}>Add your first mistake</button>}</div>}
    </div>;
}
