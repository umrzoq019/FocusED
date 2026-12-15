'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import {useState} from 'react';
import {useAuth} from '../contexts/AuthContext';
import {useData} from '../contexts/DataContext';
import styles from '../components/workspace.module.css';
export default function BinPage(){
    const {user}=useAuth();const {bin,restoreFromBin,permanentDelete,loading}=useData();const [busy,setBusy]=useState(null),[error,setError]=useState('');
    const action=async(id,remove)=>{if(remove&&!window.confirm('Permanently delete this archive? It cannot be restored afterward.'))return;setBusy(id);setError('');try{await (remove?permanentDelete(id):restoreFromBin(id));}catch(failure){setError(failure.message);}finally{setBusy(null);}};
    if(!user)return null;const items=bin.filter(item=>item.owner_id===user.id);
    return <div className={styles.page}><header><h1>Recycle bin</h1><p className={styles.muted}>Restore your archived classrooms, exams and preparation resources. Classroom archives preserve assessments, enrolled members and private discussion groups. Older archives may reopen an empty discussion.</p></header>{error&&<p className={styles.notice+' '+styles.error} role='alert'>{error}</p>}{loading&&!items.length?<p role='status'>Loading archives…</p>:!items.length?<div className={styles.empty}><h2>Your recycle bin is empty</h2><p>Archived items appear here.</p></div>:items.map(item=><article className={styles.card} key={item.id}><span className={styles.badge}>{item.type}</span><h2>{item.name||item.title||item.question||item.front||'Untitled'}</h2><p className={styles.muted}>{item.deletedAt?new Date(item.deletedAt).toLocaleString(uiLocale()):'Archived'}</p><div className={styles.row}><button className='btn btn-primary' disabled={Boolean(busy)} onClick={()=>action(item.id,false)}>{busy===item.id?'Saving…':'Restore'}</button><button className='btn btn-secondary' disabled={Boolean(busy)} onClick={()=>action(item.id,true)}>Delete permanently</button></div></article>)}</div>;
}
