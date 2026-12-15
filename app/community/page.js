'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { useCommunityLocale } from '../lib/community-locale';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { communityRequest, useCommunityAction, useCommunityResource } from '../lib/community-client';
import { IdentityButton, PublicProfile, profileName } from '../components/CommunityIdentity';
import CommunityDialog from '../components/CommunityDialog';
import styles from '../components/community.module.css';

function time(value) { return new Date(value).toLocaleString(uiLocale(), { dateStyle: 'medium', timeStyle: 'short' }); }
export default function CommunityPage() {
  const c = useCommunityLocale();
  const { user } = useAuth();
  const [selected, setSelected] = useState(''), [search, setSearch] = useState(''), [query, setQuery] = useState(''), [page, setPage] = useState(1);
  const [create, setCreate] = useState(false), [groupForm, setGroupForm] = useState({ name: '', description: '' });
  const [joinOpen, setJoinOpen] = useState(false), [inviteCode, setInviteCode] = useState('');
  const [draft, setDraft] = useState(''), [reply, setReply] = useState(null), [editing, setEditing] = useState(null), [remove, setRemove] = useState(null), [viewProfile, setViewProfile] = useState(null);
  const [older, setOlder] = useState([]), [olderProfiles, setOlderProfiles] = useState([]), [olderCursor, setOlderCursor] = useState(null), [olderMore, setOlderMore] = useState(null), [olderBusy, setOlderBusy] = useState(false), [olderError, setOlderError] = useState('');
  const currentGroup = useRef(selected); currentGroup.current = selected;
  const currentActor = useRef(user?.id); currentActor.current = user?.id;
  const historyActor = useRef(user?.id);
  const feed = useRef(null), bottom = useRef(null);
  const groups = useCommunityResource(`/api/community?view=groups&page=${page}&search=${encodeURIComponent(query)}`, { poll: 20000, realtime: true });
  const chat = useCommunityResource(selected ? `/api/community?view=messages&groupId=${encodeURIComponent(selected)}` : null, { poll: 8000, realtime: true });
  const action = useCommunityAction();
  const selectedGroup = chat.data?.group || groups.data?.groups.find(group => group.id === selected);
  useEffect(() => { const id = new URLSearchParams(window.location.search).get('group'); if (id && /^[a-zA-Z0-9_-]{1,200}$/.test(id)) setSelected(id); }, []);
  useEffect(() => { const timer = setTimeout(() => { setQuery(search); setPage(1); }, 250); return () => clearTimeout(timer); }, [search]);
  useEffect(() => { if (!selected && groups.data?.groups?.length) setSelected((groups.data.groups.find(group => group.is_public) || groups.data.groups[0]).id); }, [groups.data, selected]);
  useEffect(() => { if (selected) window.history.replaceState(null, '', `/community?group=${encodeURIComponent(selected)}`); historyActor.current = user?.id; setOlder([]); setOlderProfiles([]); setOlderCursor(null); setOlderMore(null); setOlderBusy(false); setOlderError(''); setDraft(''); setReply(null); setEditing(null); }, [selected, user?.id]);
  useEffect(() => { setJoinOpen(false); setInviteCode(''); setCreate(false); setGroupForm({ name: '', description: '' }); setRemove(null); setViewProfile(null); }, [user?.id]);
  const historyVisible = historyActor.current === user?.id;
  const people = new Map([...(historyVisible ? olderProfiles : []), ...(chat.data?.profiles || [])].map(person => [person.id, person]));
  const messages = [...new Map([...(historyVisible ? older : []), ...(chat.data?.messages || [])].map(message => [message.id, message])).values()].sort((a,b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
  const lastMessage = messages.at(-1)?.id;
  useEffect(() => { const element = feed.current; if (!element) return; if (!older.length || element.scrollHeight - element.scrollTop - element.clientHeight < 160) bottom.current?.scrollIntoView({ block: 'nearest' }); }, [lastMessage, selected]);
  async function loadOlder() {
    if (olderBusy || !chat.data?.before) return;
    const expected = selected, expectedActor = user?.id, scroll = feed.current?.scrollHeight || 0; setOlderBusy(true); setOlderError('');
    const live = () => currentGroup.current === expected && currentActor.current === expectedActor;
    try {
      const result = await communityRequest(`/api/community?view=messages&groupId=${encodeURIComponent(selected)}&before=${encodeURIComponent(olderCursor || chat.data.before)}`, { authenticated: Boolean(user) });
      if (!live()) return;
      setOlder(value => [...result.messages, ...value]); setOlderProfiles(value => [...value, ...result.profiles]); setOlderCursor(result.before); setOlderMore(result.hasMore);
      requestAnimationFrame(() => { if (feed.current && live()) feed.current.scrollTop += feed.current.scrollHeight - scroll; });
    } catch (error) { if (live()) setOlderError(error.message); }
    finally { if (live()) setOlderBusy(false); }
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
  async function joinGroup(event) {
    event.preventDefault();
    const result = await action.run({ action: 'join_code', code: inviteCode }, { success: 'You joined the private group.' });
    if (result) { setJoinOpen(false); setInviteCode(''); setSelected(result.groupId); groups.refresh(); }
  }
  return <div className={styles.page}>
    <header className={styles.heading}><div><p className={styles.eyebrow}>{c("FocusED community")}</p><h1>{c("Learn better, together.")}</h1><p className={styles.muted}>{c("One public community for everyone. Private study groups are visible only to their members.")}</p></div><div className={styles.actions}><button className="btn btn-outline btn-sm" onClick={() => { action.clear(); setJoinOpen(true); }}>Join with a code</button><Link className="btn btn-outline btn-sm" href="/notices">{c("Community notices")}</Link>{user ? <button className="btn btn-primary btn-sm" onClick={() => { action.clear(); setCreate(true); }}>{groups.data?.canModerate ? c("Open a group") : c("Request a group")}</button> : <Link className="btn btn-primary btn-sm" href="/login">{c("Sign in to participate")}</Link>}</div></header>
    {(action.error || action.notice) && <p role={action.error ? 'alert' : 'status'} className={`${styles.status} ${action.error ? styles.error : ''}`}>{action.error || action.notice}</p>}
    <div className={styles.messenger}>
      <aside className={styles.sidebar} aria-label={c("Study groups")}><div className={styles.search}><label className="sr-only" htmlFor="group-search">{c("Search study groups")}</label><input id="group-search" className="form-input" placeholder={c("Search study groups")} value={search} onChange={event => setSearch(event.target.value)} /></div><nav className={styles.groupList}>
        {groups.loading && !groups.data && <p className={styles.muted}>{c("Loading groups…")}</p>}{groups.error && <p role="alert">{groups.error}<button className="btn btn-ghost btn-sm" onClick={groups.refresh}>{c("Retry")}</button></p>}
        {groups.data?.groups.map(group => <button key={group.id} className={`${styles.group} ${selected === group.id ? styles.selected : ''}`} onClick={() => setSelected(group.id)} aria-pressed={selected === group.id}><span className={styles.groupIcon}>{group.name[0]?.toUpperCase() || '#'}</span><span className={styles.groupText}><strong>{group.name}</strong><small>{group.is_public ? 'Public community · everyone can read' : 'Private group · members only'}</small></span></button>)}
        {groups.data && !groups.data.groups.length && <p className={styles.muted}>{query ? c("No groups match your search.") : c("No groups are open yet. Request the first study group.")}</p>}
        {(page > 1 || groups.data?.hasMore) && <div className={styles.actions}><button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage(value => value - 1)}>{c("Previous")}</button><button className="btn btn-ghost btn-sm" disabled={!groups.data?.hasMore} onClick={() => setPage(value => value + 1)}>{c("Next")}</button></div>}
      </nav></aside>
      <section className={styles.chat} aria-label="Group conversation">
        {!selected ? <div className={styles.empty}><h2>{c("Your study circle starts here.")}</h2><p className={styles.muted}>{c("Read the public community or join a private study group with an invitation code.")}</p></div> : <>
          <header className={styles.chatHeader}><div className={styles.row}><h2>{selectedGroup?.name || c("Study group")}</h2><div className={styles.actions}><button className="btn btn-ghost btn-sm" disabled={chat.loading} onClick={chat.refresh}>{c("Refresh")}</button>{chat.data?.membership && <button className="btn btn-ghost btn-sm" disabled={action.busy} onClick={async () => { if (await action.run({ action: 'leave', groupId: selected }, { method: 'PATCH', success: 'You left the group.' })) { if (!chat.data?.group.is_public) setSelected(groups.data?.groups.find(group => group.is_public)?.id || ''); chat.refresh(); groups.refresh(); } }}>{c("Leave group")}</button>}</div></div>{chat.data?.group.description && <p className={styles.muted}>{chat.data.group.description}</p>}{chat.data?.invitationCode && <details><summary>Group invitation</summary><p>Share this code only with people you want to join.</p><code>{chat.data.invitationCode}</code><button className="btn btn-ghost btn-sm" disabled={action.busy} onClick={async () => { if (!window.confirm("Replace this invitation code? The old code will stop working; existing members keep access.")) return; const result = await action.run({ action: "rotate_invite", groupId: selected }); if (result) chat.refresh(); }}>Replace code</button></details>}</header>
          <div className={styles.feed} ref={feed} role="log" aria-live="polite" aria-label="Group messages">
            {chat.error && <p role="alert" className={`${styles.status} ${styles.error}`}>{chat.error}</p>}{chat.loading && !chat.data && <p role="status" className={styles.muted}>{c("Loading messages…")}</p>}
            {(olderMore ?? chat.data?.hasMore) && <button className="btn btn-ghost btn-sm" disabled={olderBusy} onClick={loadOlder}>{olderBusy ? c("Loading…") : c("Load earlier messages")}</button>}{olderError && <p role="alert">{olderError}</p>}
            {chat.data && !messages.length && <div className={styles.empty}><h2>{c("Start a useful conversation.")}</h2><p className={styles.muted}>{c("Share a question, study technique, or resource that helps the group.")}</p></div>}
            {messages.map(message => { const quoted = messages.find(item => item.id === message.reply_to); const mine = user?.id === message.author_id; return <article key={message.id} className={`${styles.message} ${mine ? styles.own : ''}`}><IdentityButton profile={people.get(message.author_id)} onOpen={setViewProfile} />{message.reply_to && <div className={styles.quote}>{quoted ? `${profileName(people.get(quoted.author_id))}: ${quoted.body.slice(0,180)}` : 'Reply to an earlier message'}</div>}<p className={styles.body}>{message.body}</p><div className={styles.messageMeta}><time dateTime={message.created_at}>{time(message.created_at)}{message.updated_at ? ' · edited' : ''}</time>{chat.data?.canPost && <div className={styles.messageActions}><button onClick={() => { setReply(message); setEditing(null); }}>{c("Reply")}</button>{mine && <button onClick={() => { setEditing(message); setReply(null); setDraft(message.body); }}>{c("Edit")}</button>}{(mine || chat.data.canModerate) && <button onClick={() => { action.clear(); setRemove(message); }}>{c("Remove")}</button>}</div>}</div></article>; })}<div ref={bottom} />
          </div>
          <div className={styles.composer}>{!selectedGroup || chat.error && !chat.data ? null : chat.data?.canPost ? <form onSubmit={send}>{(reply || editing) && <div className={`${styles.quote} ${styles.row}`}><span>{editing ? 'Editing your message' : `Replying to ${profileName(people.get(reply.author_id))}`}</span><button type="button" className="btn btn-ghost btn-sm" onClick={() => { setReply(null); setEditing(null); if (editing) setDraft(''); }}>{c("Cancel")}</button></div>}<div className={styles.composerRow}><label className="sr-only" htmlFor="community-message">{c("Message")}</label><textarea id="community-message" className="form-input" rows={2} maxLength={4000} value={draft} disabled={action.busy} onChange={event => setDraft(event.target.value)} placeholder={c("Write a message…")} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} /><button className="btn btn-primary" disabled={action.busy || !draft.trim()}>{action.busy ? 'Sending…' : editing ? 'Save' : 'Send'}</button></div><p className={styles.composerNote}>Enter to send · Shift + Enter for a new line · {draft.length}/4000</p></form> : <div className={styles.row}><p className={styles.muted}>{!selectedGroup ? c('Loading messages…') : selectedGroup.is_public ? c(user ? 'Join the public community to send messages.' : 'Sign in to join the public conversation.') : c('Use an invitation code to join this private group.')}</p>{user ? <button className="btn btn-primary btn-sm" disabled={action.busy || !chat.data} onClick={async () => { action.clear(); if (chat.data?.group.is_public) { if (await action.run({ action: "join_public" })) { chat.refresh(); groups.refresh(); } } else setJoinOpen(true); }}>{c(selectedGroup?.is_public ? 'Join community' : 'Enter invitation code')}</button> : <Link className="btn btn-primary btn-sm" href="/login">{c("Sign in")}</Link>}</div>}</div>
        </>}
      </section>
    </div>
    {groups.data?.requests.some(request => request.kind === 'group_create') && <section className={styles.section} style={{ marginTop:20 }}><h2>{c("Your group requests")}</h2>{groups.data.requests.filter(request => request.kind === 'group_create').slice(0,5).map(request => <div key={request.id} className={styles.request}><div className={styles.row}><strong>{request.payload.name}</strong><span className={styles.chip}>{request.status}</span></div>{request.review_note && <p className={styles.muted}>{request.review_note}</p>}</div>)}</section>}
    {joinOpen && <CommunityDialog title="Join a private group" busy={action.busy} onClose={() => setJoinOpen(false)}>{user ? <form className={styles.form} onSubmit={joinGroup}><p className={styles.muted}>Ask the group owner for the complete invitation code. Private groups do not appear in public search.</p><label htmlFor="community-invite-code">Invitation code<input id="community-invite-code" className="form-input" value={inviteCode} onChange={event => setInviteCode(event.target.value)} maxLength={50} autoComplete="off" autoCapitalize="characters" required disabled={action.busy}/></label>{action.error && <p className={styles.error} role="alert">{action.error}</p>}<button className="btn btn-primary" disabled={action.busy || !inviteCode.trim()}>{action.busy ? "Joining…" : "Join group"}</button></form> : <p><Link href="/login?next=%2Fcommunity">Sign in</Link> before using an invitation code.</p>}</CommunityDialog>}
    {create && <CommunityDialog title={groups.data?.canModerate ? c("Open a study group") : c("Request a study group")} busy={action.busy} onClose={() => setCreate(false)}><p className={styles.muted}>{c("Administrators approve new private groups. Once approved, only members can find or read the group. The owner receives an invitation code.")}</p><form className={styles.form} onSubmit={createGroup}><label>{c("Group name")}<input className="form-input" required maxLength={80} value={groupForm.name} onChange={event => setGroupForm({ ...groupForm, name:event.target.value })} /></label><label>{c("Description")}<textarea className="form-input" rows={4} maxLength={2000} value={groupForm.description} onChange={event => setGroupForm({ ...groupForm, description:event.target.value })} /></label>{action.error && <p role="alert" className={styles.error}>{action.error}</p>}<button className="btn btn-primary" disabled={action.busy}>{action.busy ? c("Sending…") : groups.data?.canModerate ? c("Open group") : c("Send group request")}</button></form></CommunityDialog>}
    {remove && <CommunityDialog title={c("Remove message")} busy={action.busy} onClose={() => setRemove(null)}><p className={styles.muted}>{c("This message will disappear from the open conversation.")}</p>{action.error && <p role="alert" className={styles.error}>{action.error}</p>}<div className={styles.actions} style={{ marginTop:18 }}><button className="btn btn-outline" disabled={action.busy} onClick={() => setRemove(null)}>{c("Keep message")}</button><button className="btn btn-primary" disabled={action.busy} onClick={removeMessage}>{c("Confirm remove")}</button></div></CommunityDialog>}
    {viewProfile && <PublicProfile userId={viewProfile} onClose={() => setViewProfile(null)} />}
  </div>;
}
