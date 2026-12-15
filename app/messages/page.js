'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import AttachmentList from '../components/AttachmentList';
import { ProductIcon } from '../components/AppIcons';
import { authFetch, apiRequest } from '../lib/api-client';
import { exactMessageUsername, visibleConversations, messageAttachmentName } from '../lib/message-conversations.mjs';

export default function MessagesPage() {
    const { user, isAuthenticated, loading } = useAuth();
    const { getConversations, getConversation, sendMessage, editMessage, deleteMessage, uploadFile, messages = [], communityGroups = [] } = useData();
    const router = useRouter();
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [messageText, setMessageText] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedAttachment, setUploadedAttachment] = useState(null);
    const [error, setError] = useState('');
    const sending = useRef(false);
    const drafts = useRef(new Map());
    const linkedRecipient = useRef(null);
    const [showNewChat, setShowNewChat] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef(null);
    const [mounted, setMounted] = useState(false);
    const [hidden, setHidden] = useState([]);
    const [contact, setContact] = useState(null);
    const [knownContacts, setKnownContacts] = useState([]);
    const [administrator, setAdministrator] = useState(null);
    const [lookingUp, setLookingUp] = useState(false);
    const [contactError, setContactError] = useState('');
    const [preferencesError, setPreferencesError] = useState('');
    const currentActor = useRef(user?.id);
    currentActor.current = user?.id;

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => { if (mounted && !loading && !isAuthenticated) router.push('/login'); }, [mounted, loading, isAuthenticated, router]);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [getConversation, selectedUserId]);
    useEffect(() => {
        drafts.current.clear(); sending.current = false; setIsUploading(false); setLookingUp(false); setSelectedUserId(null); setMessageText(''); setAttachment(null); setUploadedAttachment(null); setError('');
        setHidden([]); setContact(null); setKnownContacts([]); setAdministrator(null); setContactError(''); setPreferencesError('');
        linkedRecipient.current = new URLSearchParams(window.location.search).get('to');
        if (!user?.id) return;
        const controller = new AbortController();
        const load = async (url, accept) => {
            try {
                const response = await authFetch(url, { signal: controller.signal });
                const result = await response.json();
                if (!response.ok) throw new Error(result.error || 'Contacts could not be loaded.');
                if (!controller.signal.aborted) accept(result);
            } catch (failure) { if (!controller.signal.aborted) setPreferencesError(failure.message); }
        };
        load('/api/conversations', result => setHidden(result.hidden || []));
        load('/api/message-directory', result => { const admin = result.contacts?.[0] || null; setAdministrator(admin); if (admin && new URLSearchParams(window.location.search).get('support') === '1') setSelectedUserId(admin.id); });
        load('/api/message-directory?view=conversations', result => setKnownContacts(previous => [...previous, ...(result.contacts || []).filter(person => !previous.some(existing => existing.id === person.id))]));
        if (linkedRecipient.current) load('/api/message-directory?recipientId=' + encodeURIComponent(linkedRecipient.current), result => { const person = result.contacts?.[0]; if (person) { setKnownContacts(previous => [...previous.filter(existing => existing.id !== person.id), person]); setSelectedUserId(person.id); } linkedRecipient.current = null; });
        return () => controller.abort();
    }, [user?.id]);
    useEffect(() => {
        if (!user?.id || !selectedUserId || selectedUserId === contact?.id || selectedUserId === administrator?.id || communityGroups.some(group => group.id === selectedUserId) || knownContacts.some(person => person.id === selectedUserId)) return;
        const controller = new AbortController();
        authFetch('/api/message-directory?recipientId=' + encodeURIComponent(selectedUserId), { signal: controller.signal }).then(response => response.ok ? response.json() : { contacts: [] }).then(result => {
            if (!controller.signal.aborted && result.contacts?.[0]) setKnownContacts(rows => [...rows.filter(person => person.id !== result.contacts[0].id), result.contacts[0]]);
        }).catch(() => {});
        return () => controller.abort();
    }, [user?.id, selectedUserId, contact?.id, administrator?.id, communityGroups, knownContacts]);

    if (!mounted || loading || !user) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><div className="spinner" /></div>
    );

    const baseConversations = getConversations();
    const groupConversations = communityGroups.filter(group => (group.members || []).includes(user.id) && !baseConversations.some(conversation => conversation.userId === group.id)).map(group => ({
        userId: group.id, name: `${group.name} (Group)`, isGroup: true, avatar: null,
        lastMessage: [...messages].filter(message => message.toId === group.id).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || { text: 'Group conversation', timestamp: group.createdAt },
    }));
    const conversations = visibleConversations([...baseConversations, ...groupConversations], hidden, selectedUserId).sort((a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp));
    const selectedGroup = communityGroups.some(group => group.id === selectedUserId) || baseConversations.some(conversation => conversation.userId === selectedUserId && conversation.isGroup);
    const activeConv = selectedUserId ? selectedGroup ? messages.filter(message => message.toId === selectedUserId).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)) : getConversation(selectedUserId) : [];
    const selectedUserInfo = [contact, administrator, ...knownContacts].find(person => person?.id === selectedUserId) || conversations.find(c => c.userId === selectedUserId);

    const handleSend = async () => {
        if (sending.current || !selectedUserId || (!messageText.trim() && !attachment)) return;
        const ownerId = user.id, target = selectedUserId;
        sending.current = true; setIsUploading(true); setError('');
        try {
            let uploaded = uploadedAttachment;
            if (attachment && !uploaded) {
                uploaded = await uploadFile('attachments', 'messages', attachment);
                if (!uploaded?.path) throw new Error('The file could not be uploaded. Try again.');
                if (currentActor.current !== ownerId) return;
                setUploadedAttachment(uploaded);
            }
            if (currentActor.current !== ownerId) return;
            await sendMessage(target, messageText.trim(), uploaded ? [uploaded] : []);
            if (currentActor.current !== ownerId) return;
            setHidden(rows => rows.filter(row => row.conversation_id !== target));
            setMessageText(''); setAttachment(null); setUploadedAttachment(null); drafts.current.delete(target);
        } catch (failure) { if (currentActor.current === ownerId) setError(failure.message || 'The message could not be sent. Your draft is ready to retry.'); }
        finally { if (currentActor.current === ownerId) { sending.current = false; setIsUploading(false); } }
    };
    const changeChat = userId => {
        if (sending.current) return;
        if (selectedUserId) drafts.current.set(selectedUserId, { text: messageText, attachment, uploaded: uploadedAttachment });
        const draft = drafts.current.get(userId);
        setSelectedUserId(userId); setMessageText(draft?.text || ''); setAttachment(draft?.attachment || null); setUploadedAttachment(draft?.uploaded || null); setError('');
    };
    const mutateMessage = async action => {
        if (sending.current) return;
        const ownerId = user.id;
        sending.current = true; setIsUploading(true); setError('');
        try { await action(); }
        catch (failure) { if (currentActor.current === ownerId) setError(failure.message || 'The message could not be updated. Try again.'); }
        finally { if (currentActor.current === ownerId) { sending.current = false; setIsUploading(false); } }
    };
    const startChat = (userId) => {
        changeChat(userId);
        setShowNewChat(false);
        setSearchQuery('');
        if (hidden.some(row => row.conversation_id === userId)) {
            const ownerId = user.id;
            apiRequest('/api/conversations', { action: 'restore', conversationId: userId }).then(() => {
                if (currentActor.current === ownerId) setHidden(rows => rows.filter(row => row.conversation_id !== userId));
            }).catch(failure => { if (currentActor.current === ownerId) setPreferencesError(failure.message); });
        }
    };
    const findContact = async event => {
        event.preventDefault();
        if (lookingUp) return;
        setContactError(''); setContact(null);
        let username;
        try { username = exactMessageUsername(searchQuery); } catch (failure) { setContactError(failure.message); return; }
        const ownerId = user.id;
        setLookingUp(true);
        try {
            const response = await authFetch('/api/message-directory?username=' + encodeURIComponent(username));
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Contact lookup failed.');
            if (currentActor.current !== ownerId) return;
            if (!result.contacts?.length) throw new Error('No active account has that exact username.');
            setContact(result.contacts[0]);
        } catch (failure) { if (currentActor.current === ownerId) setContactError(failure.message); }
        finally { if (currentActor.current === ownerId) setLookingUp(false); }
    };
    const hideConversation = async () => {
        if (sending.current || !selectedUserId) return;
        if (!window.confirm('Remove this conversation from your list? The other person keeps their messages. New messages make the chat appear again.')) return;
        const target = selectedUserId, ownerId = user.id;
        sending.current = true; setIsUploading(true); setError('');
        try {
            const result = await apiRequest('/api/conversations', { action: 'hide', conversationId: target });
            if (currentActor.current !== ownerId) return;
            setHidden(rows => [...rows.filter(row => row.conversation_id !== target), { conversation_id: target, hidden_through: result.hiddenThrough }]);
            drafts.current.delete(target); setSelectedUserId(null); setMessageText(''); setAttachment(null); setUploadedAttachment(null);
        } catch (failure) { if (currentActor.current === ownerId) setError(failure.message); }
        finally { sending.current = false; if (currentActor.current === ownerId) setIsUploading(false); }
    };

    return (
        <div className="messages-page page-enter">
            <div className="messages-container">
                {/* Sidebar */}
                <div className="msg-sidebar">
                    <div style={{ padding: 'var(--space-lg)', borderBottom: '1px solid var(--border-subtle)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                            <h2 style={{ fontSize: '1.3rem' }}><ProductIcon name="message" size={22} /> Messages</h2>
                            <button className="btn btn-primary btn-sm" aria-label={showNewChat ? 'Close conversation search' : 'Start a new conversation'} disabled={isUploading} onClick={() => setShowNewChat(!showNewChat)}>
                                {showNewChat ? <ProductIcon name="close" size={18} /> : '+'}
                            </button>
                        </div>
                    </div>

                    {/* New Chat Search */}
                    {showNewChat && (
                        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-glass)' }}>
                            <form onSubmit={findContact} style={{ display: 'flex', gap: 6 }}><input className="form-input" aria-label="Exact username" placeholder="Enter full @username" value={searchQuery} onChange={e => { setSearchQuery(e.target.value); setContact(null); setContactError(''); }} autoFocus maxLength={21} style={{ fontSize: '0.85rem', minWidth: 0 }} /><button className="btn btn-secondary btn-sm" disabled={lookingUp || !searchQuery.trim()}>{lookingUp ? 'Finding…' : 'Find'}</button></form>
                            <p style={{ fontSize: '.75rem', color: 'var(--text-secondary)', marginTop: 8 }}>Enter someone’s exact username to message them.</p>
                            {contactError && <p role="alert" style={{ color: 'var(--color-red)', fontSize: '.8rem' }}>{contactError}</p>}
                            <div style={{ maxHeight: '200px', overflowY: 'auto', marginTop: 'var(--space-sm)' }}>
                                {(contact ? [contact] : administrator ? [administrator] : []).map(u => (
                                    <button key={u.id} onClick={() => startChat(u.id)} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: '8px', width: '100%', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: '0.85rem', borderRadius: 'var(--radius-sm)', transition: 'background var(--transition-fast)' }}>
                                        <div className="avatar avatar-sm" style={{ background: 'var(--gradient-primary)' }}>{u.avatar}</div>
                                        <span>{u.firstName} {u.surname}<small style={{ display: 'block', opacity: .7 }}>@{u.username}</small></span>
                                        <span className="badge badge-blue" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>{contact ? 'Open chat' : 'Contact admin'}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {preferencesError && <p role="alert" style={{ padding: '8px 16px', color: 'var(--color-red)', fontSize: '.8rem' }}>{preferencesError}</p>}

                    {/* Conversations List */}
                    <div style={{ flex: 1, overflowY: 'auto' }}>
                        {conversations.length === 0 && !showNewChat ? (
                            <div style={{ padding: 'var(--space-xl)', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
                                <p>No conversations yet</p>
                                <p style={{ marginTop: '4px' }}>Click + to start a new chat</p>
                            </div>
                        ) : (
                            conversations.map(conv => (
                                <button
                                    key={conv.userId}
                                    onClick={() => changeChat(conv.userId)}
                                    disabled={isUploading}
                                    style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', padding: 'var(--space-md)', width: '100%', background: selectedUserId === conv.userId ? 'rgba(79,142,247,0.1)' : 'transparent', border: 'none', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', textAlign: 'left', transition: 'background var(--transition-fast)' }}
                                >
                                    <div className="avatar avatar-sm" style={{ background: 'var(--gradient-secondary)' }}>
                                        {conv.isGroup ? <ProductIcon name="users" size={18} /> : (conv.lastMessage?.fromAvatar || conv.name?.[0] || '?')}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{(() => { const person = [contact, administrator, ...knownContacts].find(member => member?.id === conv.userId); return person ? `${person.firstName} ${person.surname}` : conv.name || conv.lastMessage?.fromName || 'User'; })()}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {conv.lastMessage?.text || (conv.lastMessage?.attachments?.length ? <><ProductIcon name="attachment" size={12} /> Attachment</> : '')}
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-tertiary)' }}>
                                        {new Date(conv.lastMessage?.timestamp).toLocaleTimeString(uiLocale(), { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </button>
                            ))
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="msg-chat">
                    {selectedUserId ? (
                        <>
                            <div className="chat-header">
                                <button className="btn btn-ghost btn-sm chat-back" disabled={isUploading} onClick={() => changeChat(null)} aria-label="Back to conversations">← Back</button>
                                <div className="avatar avatar-sm" style={{ background: 'var(--gradient-secondary)' }}>
                                    {selectedGroup ? <ProductIcon name="users" size={18} /> : (selectedUserInfo?.avatar || selectedUserInfo?.name?.[0] || '?')}
                                </div>
                                <div>
                                    <strong>{selectedUserInfo?.firstName ? `${selectedUserInfo.firstName} ${selectedUserInfo.surname}` : selectedUserInfo?.name || 'User'}</strong>
                                </div>
                                {(activeConv.length > 0 || selectedGroup) && <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} disabled={isUploading} onClick={hideConversation} title="Remove from your conversation list; other members keep their messages" aria-label="Remove conversation"><ProductIcon name="delete" size={17} /> Remove chat</button>}
                            </div>

                            <div className="chat-messages">
                                {activeConv.length === 0 ? (
                                    <div style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: 'var(--space-2xl)', fontSize: '0.9rem' }}>
                                        Start the conversation
                                    </div>
                                ) : (
                                    activeConv.map(msg => {
                                         const parseMarkdown = (text) => {
                                             const safeUrl = (url) => {
                                                 try { const u = new URL(url); return u.protocol === 'http:' || u.protocol === 'https:'; } catch { return false; }
                                             };
                                             const parts = String(text || '').split(/(\[.*?\]\(.*?\))/);
                                             return parts.map((part, i) => {
                                                 const match = part.match(/\[(.*?)\]\((.*?)\)/);
                                                 if (match) {
                                                     const href = safeUrl(match[2]) ? match[2] : '#';
                                                     return <a key={i} href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{match[1]}</a>;
                                                 }
                                                 return <span key={i}>{part}</span>;
                                             });
                                         };

                                        return (
                                            <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.fromId === user.id ? 'flex-end' : 'flex-start', marginBottom: 'var(--space-sm)', position: 'relative' }} className="chat-msg-wrapper">
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: msg.fromId === user.id ? 'row-reverse' : 'row' }}>
                                                    <div className={`chat-bubble ${msg.fromId === user.id ? 'sent' : 'received'}`} style={{ position: 'relative', whiteSpace: 'pre-wrap' }}>
                                                        {parseMarkdown(msg.text)}
                                                        <AttachmentList attachments={msg.attachments} />
                                                        {msg.edited && <span style={{ fontSize: '10px', opacity: 0.7, fontStyle: 'italic', display: 'block', marginTop: '4px' }}>(edited)</span>}
                                                    </div>

                                                    {msg.fromId === user.id && (
                                                        <div className="msg-actions">
                                                            <button disabled={isUploading} onClick={() => {
                                                                const txt = prompt('Edit message:', msg.text);
                                                                if (txt?.trim()) mutateMessage(() => editMessage(msg.id, txt.trim()));
                                                            }} aria-label="Edit message" title="Edit"><ProductIcon name="edit" size={16} /></button>
                                                            <button disabled={isUploading} onClick={() => {
                                                                if (confirm('Delete message?')) mutateMessage(() => deleteMessage(msg.id));
                                                            }} aria-label="Delete message" title="Delete"><ProductIcon name="delete" size={16} /></button>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="chat-time" style={{ textAlign: msg.fromId === user.id ? 'right' : 'left', marginTop: '2px' }}>
                                                    {new Date(msg.timestamp).toLocaleTimeString(uiLocale(), { hour: '2-digit', minute: '2-digit' })}
                                                    {(msg.pending || msg.pendingOperation) && <span role="status"> · {msg.pending ? 'Sending…' : 'Saving…'}</span>}
                                                </div>
                                            </div>
                                        )
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="chat-input-area" style={{ flexWrap: 'wrap' }}>
                                {error && <div role="alert" style={{ width: '100%', color: 'var(--color-red)', fontSize: '0.85rem' }}>{error}</div>}
                                {attachment && (
                                    <div style={{ width: '100%', fontSize: '0.8rem', padding: '4px 8px', background: 'var(--bg-glass)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between' }}>
                                        <span><ProductIcon name="attachment" size={14} /> {attachment.name}</span>
                                        <button disabled={isUploading} aria-label="Remove attachment" onClick={() => { setAttachment(null); setUploadedAttachment(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-red)' }}><ProductIcon name="close" size={16} /></button>
                                    </div>
                                )}
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', width: '100%' }}>
                                    <label className="btn btn-ghost" style={{ cursor: 'pointer', padding: '8px', display: 'flex', alignItems: 'center' }}>
                                        <ProductIcon name="attachment" size={18} /> <span style={{ marginLeft: 4 }}>Attach</span>
                                        <input type="file" aria-label="Attach a file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.webp" style={{ display: 'none' }} disabled={isUploading} onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; try { messageAttachmentName(file); setError(''); setAttachment(file); setUploadedAttachment(null); } catch (failure) { setError(failure.message); } }} />
                                    </label>
                                    <input
                                        className="form-input"
                                        placeholder="Type a message..."
                                        value={messageText}
                                        onChange={e => setMessageText(e.target.value)}
                                        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); handleSend(); } }}
                                        style={{ flex: 1 }}
                                        disabled={isUploading}
                                    />
                                    <button className="btn btn-primary" onClick={handleSend} disabled={(!messageText.trim() && !attachment) || isUploading}>
                                        {isUploading ? 'Working…' : error ? 'Retry send' : 'Send'}
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-tertiary)' }}>
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ color: 'var(--brand-primary)', marginBottom: 'var(--space-md)' }}><ProductIcon name="message" size={44} /></div>
                                <h3 style={{ color: 'var(--text-secondary)' }}>Select a conversation</h3>
                                <p style={{ fontSize: '0.9rem' }}>or start a new chat</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .messages-page { height: calc(100vh - var(--navbar-height)); overflow: hidden; }
        .messages-container {
          display: flex;
          height: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }
        .msg-sidebar {
          width: 340px;
          flex-shrink: 0;
          border-right: 1px solid var(--border-subtle);
          display: flex;
          flex-direction: column;
          background: var(--bg-card);
        }
        .msg-chat {
          flex: 1;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .chat-header {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          padding: var(--space-md) var(--space-lg);
          border-bottom: 1px solid var(--border-subtle);
          background: var(--bg-card);
        }
        .chat-back { display: none; }
        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: var(--space-lg);
        }
        .chat-input-area {
          display: flex;
          gap: var(--space-sm);
          padding: var(--space-md) var(--space-lg);
          border-top: 1px solid var(--border-subtle);
          background: var(--bg-card);
        }
        .msg-actions {
          display: flex;
          gap: 4px;
          opacity: 0;
          transition: opacity 0.2s;
        }
        .chat-msg-wrapper:hover .msg-actions {
          opacity: 1;
        }
        .chat-msg-wrapper:focus-within .msg-actions { opacity: 1; }
        .msg-actions button {
          background: none;
          border: none;
          cursor: pointer;
          font-size: 14px;
          padding: 2px;
          border-radius: 4px;
        }
        .msg-actions button:hover {
          background: var(--bg-muted);
        }
        @media (max-width: 768px) {
          .chat-back { display: inline-flex; }
          .msg-actions { opacity: 1; }
          .msg-sidebar { width: 100%; display: ${selectedUserId ? 'none' : 'flex'}; }
          .msg-chat { display: ${selectedUserId ? 'flex' : 'none'}; }
        }
      `}</style>
        </div>
    );
}
