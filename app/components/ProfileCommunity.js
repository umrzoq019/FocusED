'use client';
import { useCommunityLocale } from '../lib/community-locale';
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { SOCIAL_FIELDS } from '../lib/community-validation.mjs';
import { useCommunityResource, useCommunityAction } from '../lib/community-client';
import { UserTag, ProfileLinks } from './CommunityIdentity';
import styles from './community.module.css';
export default function ProfileCommunity() {
  const c = useCommunityLocale();
  const {user}=useAuth(), resource=useCommunityResource(user?'/api/community?view=profile':null), action=useCommunityAction();
  const [editing,setEditing]=useState(false),[links,setLinks]=useState({}),[share,setShare]=useState(false),[label,setLabel]=useState(''),[reason,setReason]=useState('');
  useEffect(()=>{setEditing(false);setLabel('');setReason('');},[user?.id]);
  useEffect(()=>{if(resource.data&&!editing){setLinks(Object.fromEntries(Object.entries(resource.data.profile.social_links||{}).map(([key,value])=>[key,key==='phone'?value.replace(/^tel:/,''):value])));setShare(resource.data.profile.share_links);}},[resource.data,editing]);
  const pending=resource.data?.requests.find(request=>request.status==='pending');
  async function save(event){
    event.preventDefault();
    const result = await action.run({action:'profile',socialLinks:links,shareLinks:share},{method:'PATCH',success:'Your contact links were saved.'});
    if(result){
      resource.apply(previous => previous ? {...previous,profile:{...previous.profile,social_links:result.socialLinks,share_links:result.shareLinks}} : previous);
      setLinks(Object.fromEntries(Object.entries(result.socialLinks||{}).map(([key,value])=>[key,key==='phone'?value.replace(/^tel:/,''):value])));
      setShare(result.shareLinks);setEditing(false);resource.refresh();
    }
  }
  async function requestTag(event){event.preventDefault();if(await action.run({kind:'tag',payload:{label,reason}},{success:'Your tag request was sent to the administrators.'})){setLabel('');setReason('');resource.refresh();}}
  return <section className={`${styles.section} ${styles.profileExtras}`}><div className={styles.row}><div><h2>{c("Your community profile")}</h2><p className={styles.muted}>{c("A short bio, approved tag, and the contact links you choose to share.")}</p></div>{!editing&&<button className="btn btn-outline btn-sm" disabled={!resource.data} onClick={()=>{action.clear();setEditing(true);}}>{c("Edit contact links")}</button>}</div>
    {resource.loading&&!resource.data&&<p role="status">{c("Loading profile details…")}</p>}{resource.error&&<p className={styles.error} role="alert">{resource.error} <button className="btn btn-ghost btn-sm" onClick={resource.refresh}>{c("Retry")}</button></p>}{(action.error||action.notice)&&<p role={action.error?'alert':'status'} className={`${styles.status} ${action.error?styles.error:''}`} style={{marginTop:16}}>{action.error||action.notice}</p>}
    {editing?<form className={styles.form} onSubmit={save}><div className={styles.twoColumns}>{SOCIAL_FIELDS.map(([key,name])=><label key={key}>{c(name)}<input className="form-input" type={key==='phone'?'tel':'text'} maxLength={1000} value={links[key]||''} placeholder={key==='phone'?'+998…':key==='website'?'https://…':'Username or HTTPS profile link'} onChange={event=>setLinks({...links,[key]:event.target.value})}/></label>)}</div><label className={styles.checkbox}><input type="checkbox" checked={share} onChange={event=>setShare(event.target.checked)}/><span>{c("Show these links on my community profile. This makes every saved link, including phone numbers, visible to people viewing my profile.")}</span></label><p className={styles.muted}>{c("Your admissions documents, certificates, essays, email address, and other account records remain private. Sharing is optional.")}</p><div className={styles.actions}><button className="btn btn-primary btn-sm" disabled={action.busy}>{action.busy?'Saving…':'Save contact links'}</button><button type="button" className="btn btn-ghost btn-sm" disabled={action.busy} onClick={()=>setEditing(false)}>{c("Cancel")}</button></div></form>:<><p className={styles.muted} style={{marginTop:14}}>{resource.data?.profile.share_links?'These links are visible on your community profile.':'Your saved contact links are private.'}</p><ProfileLinks links={resource.data?.profile.social_links}/></>}
    <div style={{borderTop:'1px solid var(--border-light)',marginTop:24,paddingTop:22}}><div className={styles.row}><h3>{c("Your profile tag")}</h3><UserTag tag={resource.data?.profile.tag}/></div><p className={styles.muted} style={{marginTop:8}}>{c("Request a tag that describes your contribution or study goal. Administrators choose its final name and appearance.")}</p>{pending?<p className={styles.status} style={{marginTop:14}}>Requested “{pending.payload.label}” · Waiting for administrator review.</p>:<form className={styles.form} onSubmit={requestTag}><div className={styles.twoColumns}><label>{c("Requested tag")}<input className="form-input" required maxLength={32} value={label} placeholder="e.g. SAT study mentor" onChange={event=>setLabel(event.target.value)}/></label><label>{c("Why this tag? (optional)")}<input className="form-input" maxLength={1000} value={reason} onChange={event=>setReason(event.target.value)}/></label></div><button className="btn btn-outline btn-sm" style={{alignSelf:'flex-start'}} disabled={action.busy||!label.trim()}>{c("Request tag")}</button></form>}
      {resource.data?.requests.filter(request=>request.status!=='pending').slice(0,3).map(request=><div className={styles.request} key={request.id}><div className={styles.row}><span>{request.payload.label}</span><span className={styles.chip}>{request.status}</span></div>{request.review_note&&<p className={styles.muted}>{request.review_note}</p>}</div>)}
    </div>
  </section>;
}
