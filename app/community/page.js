'use client';
import { useCommunityLocale } from '../lib/community-locale';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { communityRequest, useCommunityAction, useCommunityResource } from '../lib/community-client';
import { IdentityButton, PublicProfile, profileName } from '../components/CommunityIdentity';
import CommunityDialog from '../components/CommunityDialog';
import styles from '../components/community.module.css';

function time(value) { return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); }
export default function CommunityPage() {
  const c = useCommunityLocale();
  const { user } = useAuth();
  const [selected, setSelected] = useState(''), [search, setSearch] = useState(''), [query, setQuery] = useState(''), [page, setPage] = useState(1);
  const [create, setCreate] = useState(false), [groupForm, setGroupForm] = useState({ name: '', description: '' });
  const [access, setAccess] = useState(false), [reason, setReason] = useState('');
  const [draft, setDraft] = useState(''), [reply, setReply] = useState(null), [editing, setEditing] = useState(null), [remove, setRemove] = useState(null), [viewProfile, setViewProfile] = useState(null);
  const [older, setOlder] = useState([]), [olderProfiles, setOlderProfiles] = useState([]), [olderCursor, setOlderCursor] = useState(null), [olderMore, setOlderMore] = useState(null), [olderBusy, setOlderBusy] = useState(false), [olderError, setOlderError] = useState('');
  const currentGroup = useRef(selected); currentGroup.current = selected;
  const feed = useRef(null), bottom = useRef(null);
  const groups = useCommunityResource(`/api/community?view=groups&page=${page}&search=${encodeURIComponent(query)}`, { poll: 20000, realtime: true });
  const chat = useCommunityResource(selected ? `/api/community?view=messages&groupId=${encodeURIComponent(selected)}` : null, { poll: 8000, realtime: true });
  const action = useCommunityAction();
  useEffect(() => { const id = new URLSearchParams(window.location.search).get('group'); if (id && /^[a-zA-Z0-9_-]{1,200}$/.test(id)) setSelected(id); }, []);
  useEffect(() => { const timer = setTimeout(() => { setQuery(search); setPage(1); }, 250); return () => clearTimeout(timer); }, [search]);
  useEffect(() => { if (!selected && groups.data?.groups?.length) setSelected(groups.data.groups[0].id); }, [groups.data, selected]);
  useEffect(() => { if (selected) window.history.replaceState(null, '', `/community?group=${encodeURIComponent(selected)}`); setOlder([]); setOlderProfiles([]); setOlderCursor(null); setOlderMore(null); setOlderBusy(false); setOlderError(''); setDraft(''); setReply(null); setEditing(null); setAccess(false); }, [selected, user?.id]);
  const people = new Map([...olderProfiles, ...(chat.data?.profiles || [])].map(person => [person.id, person]));
  const messages = [...new Map([...older, ...(chat.data?.messages || [])].map(message => [message.id, message])).values()].sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const lastMessage = messages.at(-1)?.id;
  useEffect(() => { const element = feed.current; if (!element) return; if (!older.length || element.scrollHeight - element.scrollTop - element.clientHeight < 160) bottom.current?.scrollIntoView({ block: 'nearest' }); }, [lastMessage, selected]);
  async function loadOlder() {
    if (olderBusy || !chat.data?.before) return;
    const expected = selected, scroll = feed.current?.scrollHeight || 0; setOlderBusy(true); setOlderError('');
    try {
      const result = await communityRequest(`/api/community?view=messages&groupId=${encodeURIComponent(selected)}&before=${encodeURIComponent(olderCursor || chat.data.before)}`, { authenticated: Boolean(user) });
      if (currentGroup.current !== expected) return;
      setOlder(value => [...result.messages, ...value]); setOlderProfiles(value => [...value, ...result.profiles]); setOlderCursor(result.before); setOlderMore(result.hasMore);
      requestAnimationFrame(() => { if (feed.current && currentGroup.current === expected) feed.current.scrollTop += feed.current.scrollHeight - scroll; });
    } catch (error) { if (currentGroup.current === expected) setOlderError(error.message); }
    finally { if (currentGroup.current === expected) setOlderBusy(false); }
  }
  async function send(event) {
    event?.preventDefault(); if (!draft.trim()) return;
    const expected = selected;
    const result = await action.run(editing ? { action: 'message_edit', id: editing.id, body: draft } : { action: 'send', groupId: selected, body: draft, replyTo: reply?.id || null }, { method: editing ? 'PATCH' : 'POST' });
    if (result && currentGroup.current === expected) {
      const saved = result.message;
      if (saved?.id) {
        chat.apply(previous => previous ? { ...previous, messages: [...previous.messages.filter(message => message.id !== saved.id), saved] } : previous);
        setOlder(rows => rows.map(message => message.id === saved.id ? saved : message));
      } else chat.refresh();
      setDraft(''); setReply(null); setEditing(null); setTimeout(() => bottom.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 150);
    }
  }
  async function createGroup(event) {
    event.preventDefault(); const result = await action.run({ kind: 'group_create', payload: groupForm }, { success: groups.data?.canModerate ? 'Group opened.' : 'Your group request was sent to the administrators.' });
    if (result) { setCreate(false); setGroupForm({ name: '', description: '' }); if (result.createdId) setSelected(result.createdId); groups.refresh(); }
  }
  async function removeMessage() {
    if (!remove) return;
    const expected = selected, id = remove.id;
    const result = await action.run({ action: 'message_remove', id }, { method: 'PATCH', success: 'Message removed.' });
    if (!result || currentGroup.current !== expected) return;
    chat.apply(previous => previous ? { ...previous, messages: previous.messages.filter(message => message.id !== id) } : previous);
    setOlder(rows => rows.filter(message => message.id !== id)); setRemove(null);
  }
  async function requestAccess(event) {
    event.preventDefault(); const result = await action.run({ kind: 'group_join', groupId: selected, payload: { reason } }, { success: 'Your access request is waiting for administrator review.' });
    if (result) { setAccess(false); setReason(''); chat.refresh(); groups.refresh(); }
  }
  const membershipIds = new Set(groups.data?.memberships?.map(item => item.group_id));
  const joinPending = chat.data?.accessRequest?.status === 'pending';
  return <div className={styles.page}>
    <header className={styles.heading}><div><p className={styles.eyebrow}>{c("FocusED community")}</p><h1>{c("Learn better, together.")}</h1><p className={styles.muted}>{c("Open study groups, useful conversations, and a place to ask for help.")}</p></div><div className={styles.actions}><Link className="btn btn-outline btn-sm" href="/notices">{c("Community notices")}</Link>{user ? <button className="btn btn-primary btn-sm" onClick={() => { action.clear(); setCreate(true); }}>{groups.data?.canModerate ? c("Open a group") : c("Request a group")}</button> : <Link className="btn btn-primary btn-sm" href="/login">{c("Sign in to participate")}</Link>}</div></header>
    {(action.error || action.notice) && <p role={action.error ? 'alert' : 'status'} className={`${styles.status} ${action.error ? styles.error : ''}`}>{action.error || action.notice}</p>}
    <div className={styles.messenger}>
      <aside className={styles.sidebar} aria-label={c("Study groups")}><div className={styles.search}><label className="sr-only" htmlFor="group-search">{c("Search study groups")}</label><input id="group-search" className="form-input" placeholder={c("Search study groups")} value={search} onChange={event => setSearch(event.target.value)} /></div><nav className={styles.groupList}>
        {groups.loading && !groups.data && <p className={styles.muted}>{c("Loading groups…")}</p>}{groups.error && <p role="alert">{groups.error}<button className="btn btn-ghost btn-sm" onClick={groups.refresh}>{c("Retry")}</button></p>}
        {groups.data?.groups.map(group => <button key={group.id} className={`${styles.group} ${selected === group.id ? styles.selected : ''}`} onClick={() => setSelected(group.id)} aria-pressed={selected === group.id}><span className={styles.groupIcon}>{group.name[0]?.toUpperCase() || '#'}</span><span className={styles.groupText}><strong>{group.name}</strong><small>{membershipIds.has(group.id) ? 'Member · open group' : 'Open to read · request to post'}</small></span></button>)}
        {groups.data && !groups.data.groups.length && <p className={styles.muted}>{query ? c("No groups match your search.") : c("No groups are open yet. Request the first study group.")}</p>}
        {(page > 1 || groups.data?.hasMore) && <div className={styles.actions}><button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(value => value - 1)}>{c("Previous")}</button><button className="btn btn-ghost btn-sm" disabled={!groups.data?.hasMore} onClick={() => setPage(value => value + 1)}>{c("Next")}</button></div>}
      </nav><div className={styles.search}><Link className={styles.muted} href="/university/community">{c("Previous discussions & classroom groups")}</Link></div></aside>
      <section className={styles.chat} aria-label="Group conversation">
        {!selected ? <div className={styles.empty}><h2>{c("Your study circle starts here.")}</h2><p className={styles.muted}>{c("Choose an open group to read its conversation. Membership lets you reply and share your own questions.")}</p></div> : <>
          <header className={styles.chatHeader}><div className={styles.row}><h2>{chat.data?.group.name || c("Study group")}</h2><div className={styles.actions}><button className="btn btn-ghost btn-sm" disabled={chat.loading} onClick={chat.refresh}>{c("Refresh")}</button>{chat.data?.membership && <button className="btn btn-ghost btn-sm" disabled={action.busy} onClick={async () => { if (await action.run({ action: 'leave', groupId: selected }, { method: 'PATCH', success: 'You left the group.' })) { chat.refresh(); groups.refresh(); } }}>{c("Leave group")}</button>}</div></div>{chat.data?.group.description && <p className={styles.muted}>{chat.data.group.description}</p>}</header>
          <div className={styles.feed} ref={feed} role="log" aria-live="polite" aria-label="Group messages">
            {chat.error && <p role="alert" className={`${styles.status} ${styles.error}`}>{chat.error}</p>}{chat.loading && !chat.data && <p role="status" className={styles.muted}>{c("Loading messages…")}</p>}
            {(olderMore ?? chat.data?.hasMore) && <button className="btn btn-ghost btn-sm" disabled={olderBusy} onClick={loadOlder}>{olderBusy ? c("Loading…") : c("Load earlier messages")}</button>}{olderError && <p role="alert">{olderError}</p>}
            {chat.data && !messages.length && <div className={styles.empty}><h2>{c("Start a useful conversation.")}</h2><p className={styles.muted}>{c("Share a question, study technique, or resource that helps the group.")}</p></div>}
            {messages.map(message => { const quoted = messages.find(item => item.id === message.reply_to); const mine = user?.id === message.author_id; return <article key={message.id} className={`${styles.message} ${mine ? styles.own : ''}`}><IdentityButton profile={people.get(message.author_id)} onOpen={setViewProfile} />{message.reply_to && <div className={styles.quote}>{quoted ? `${profileName(people.get(quoted.author_id))}: ${quoted.body.slice(0,180)}` : 'Reply to an earlier message'}</div>}<p className={styles.body}>{message.body}</p><div className={styles.messageMeta}><time dateTime={message.created_at}>{time(message.created_at)}{message.updated_at ? ' · edited' : ''}</time>{chat.data?.canPost && <div className={styles.messageActions}><button onClick={() => { setReply(message); setEditing(null); }}>{c("Reply")}</button>{mine && <button onClick={() => { setEditing(message); setReply(null); setDraft(message.body); }}>{c("Edit")}</button>}{(mine || chat.data.canModerate) && <button onClick={() => { action.clear(); setRemove(message); }}>{c("Remove")}</button>}</div>}</div></article>; })}<div ref={bottom} />
          </div>
          <div className={styles.composer}>{chat.data?.canPost ? <form onSubmit={send}>{(reply || editing) && <div className={`${styles.quote} ${styles.row}`}><span>{editing ? 'Editing your message' : `Replying to ${profileName(people.get(reply.author_id))}`}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setReply(null); setEditing(null); if (editing) setDraft(''); }}>{c("Cancel")}</button></div>}<div className={styles.composerRow}><label className="sr-only" htmlFor="community-message">{c("Message")}</label><textarea id="community-message" className="form-input" rows={2} maxLength={4000} value={draft} disabled={action.busy} onChange={event => setDraft(event.target.value)} placeholder={c("Write a message…")} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} /><button className="btn btn-primary" disabled={action.busy || !draft.trim()}>{action.busy ? 'Sending…' : editing ? 'Save' : 'Send'}</button></div><p className={styles.composerNote}>Enter to send · Shift + Enter for a new line · {draft.length}/4000</p></form> : <div className={styles.row}><p className={styles.muted}>{!user ? 'Sign in and request membership to join the conversation.' : joinPending ? 'Your access request is waiting for an administrator.' : 'This group is open to read. Request access to post.'}</p>{user ? <button className="btn btn-primary btn-sm" disabled={action.busy || joinPending || !chat.data} onClick={() => { action.clear(); setAccess(true); }}>{joinPending ? 'Request pending' : 'Request access'}</button> : <Link className="btn btn-primary btn-sm" href="/login">{c("Sign in")}</Link>}</div>}</div>
        </>}
      </section>
    </div>
    {groups.data?.requests.some(request => request.kind === 'group_create') && <section className={styles.section} style={{ marginTop:20 }}><h2>{c("Your group requests")}</h2>{groups.data.requests.filter(request => request.kind === 'group_create').slice(0,5).map(request => <div key={request.id} className={styles.request}><div className={styles.row}><strong>{request.payload.name}</strong><span className={styles.chip}>{request.status}</span></div>{request.review_note && <p className={styles.muted}>{request.review_note}</p>}</div>)}</section>}
    {create && <CommunityDialog title={groups.data?.canModerate ? c("Open a study group") : c("Request a study group")} busy={action.busy} onClose={() => setCreate(false)}><p className={styles.muted}>{c("Approved groups are open for everyone to read. Administrators approve who may post.")}</p><form className={styles.form} onSubmit={createGroup}><label>{c("Group name")}<input className="form-input" required maxLength={80} value={groupForm.name} onChange={event => setGroupForm({ ...groupForm, name:event.target.value })} /></label><label>{c("Description")}<textarea className="form-input" rows={4} maxLength={2000} value={groupForm.description} onChange={event => setGroupForm({ ...groupForm, description:event.target.value })} /></label>{action.error && <p role="alert" className={styles.error}>{action.error}</p>}<button className="btn btn-primary" disabled={action.busy}>{action.busy ? c("Sending…") : groups.data?.canModerate ? c("Open group") : c("Send group request")}</button></form></CommunityDialog>}
    {access && <CommunityDialog title={c("Request group access")} busy={action.busy} onClose={() => setAccess(false)}><form className={styles.form} onSubmit={requestAccess}><p className={styles.muted}>{c("An administrator will review your membership. You can keep reading while you wait.")}</p><label>{c("Message to the administrators (optional)")}<textarea className="form-input" rows={3} maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} /></label>{action.error && <p role="alert" className={styles.error}>{action.error}</p>}<button className="btn btn-primary" disabled={action.busy}>{action.busy ? c("Sending…") : c("Send access request")}</button></form></CommunityDialog>}
    {remove && <CommunityDialog title={c("Remove message")} busy={action.busy} onClose={() => setRemove(null)}><p className={styles.muted}>{c("This message will disappear from the open conversation.")}</p>{action.error && <p role="alert" className={styles.error}>{action.error}</p>}<div className={styles.actions} style={{ marginTop:18 }}><button className="btn btn-outline" disabled={action.busy} onClick={() => setRemove(null)}>{c("Keep message")}</button><button className="btn btn-primary" disabled={action.busy} onClick={removeMessage}>{c("Confirm remove")}</button></div></CommunityDialog>}
    {viewProfile && <PublicProfile userId={viewProfile} onClose={() => setViewProfile(null)} />}
  </div>;
}
