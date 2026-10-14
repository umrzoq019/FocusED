'use client';
import { ProductIcon } from '../components/AppIcons';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { supabase } from '../lib/supabase';
import { useRouter } from 'next/navigation';
import { mergeNotes, normalizeNotes } from '../lib/notes-sync.mjs';

export default function NotesPage() {
    const { user, isAuthenticated, loading } = useAuth();
    const router = useRouter();
    useEffect(() => {
        if (!loading && !isAuthenticated) {
            const shared = new URLSearchParams(window.location.search).get('shared');
            if (shared && shared.length <= 100000) { try { sessionStorage.setItem('focused_pending_shared_note', shared); } catch { } }
            router.replace('/login');
        }
    }, [loading, isAuthenticated, router]);
    if (loading || !user) return <div className="spinner-container"><div className="spinner" /></div>;
    return <NotesWorkspace key={user.id} user={user} />;
}

function NotesWorkspace({ user }) {
    const toast = useToast();
    const [mounted, setMounted] = useState(false);
    const [notes, setNotes] = useState([]);
    const [selectedNote, setSelectedNote] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState('');
    const [editContent, setEditContent] = useState('');
    const [editSubject, setEditSubject] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterSubject, setFilterSubject] = useState('All');
    const [shareMessage, setShareMessage] = useState('');
    const [syncStatus, setSyncStatus] = useState('local');
    const [syncError, setSyncError] = useState('');
    const [busy, setBusy] = useState(false);
    const notesRef = useRef([]);
    const deletedRef = useRef([]);
    const active = useRef(true);
    const working = useRef(false);
    const cacheKey = `focused_notes_${user.id}`;
    const deletedKey = `${cacheKey}_deleted`;
    const storeNotes = next => {
        notesRef.current = next; setNotes(next);
        try { localStorage.setItem(cacheKey, JSON.stringify(next)); } catch { setSyncError('Device storage is unavailable. Keep this page open until cloud sync finishes.'); }
    };
    const storeDeleted = ids => {
        deletedRef.current = ids;
        try { localStorage.setItem(deletedKey, JSON.stringify(ids)); } catch { }
    };
    const syncNotes = async () => {
        if (working.current) return false;
        working.current = true; setBusy(true); setSyncStatus('syncing'); setSyncError('');
        try {
            for (const note of notesRef.current.filter(n => n.pending)) {
                const { error } = await supabase.from('user_notes').upsert({ id: note.id, user_id: user.id, title: note.title, content: note.content, subject: note.subject, date: note.date, updated_at: note.updatedAt }).select('id').single();
                if (error) throw error;
                if (!active.current) return false;
                storeNotes(notesRef.current.map(n => n.id === note.id ? { ...n, pending: false } : n));
            }
            for (const id of [...deletedRef.current]) {
                const { error } = await supabase.from('user_notes').delete().eq('id', id).eq('user_id', user.id);
                if (error) throw error;
                if (!active.current) return false;
                storeDeleted(deletedRef.current.filter(deleted => deleted !== id));
            }
            const { data, error } = await supabase.from('user_notes').select('*').eq('user_id', user.id).order('updated_at', { ascending: false });
            if (error) throw error;
            if (!active.current) return false;
            storeNotes(mergeNotes(data || [], notesRef.current, deletedRef.current));
            setSyncStatus('synced'); return true;
        } catch (failure) {
            if (active.current) { setSyncStatus('local'); setSyncError(`Cloud sync failed: ${failure.message || 'Check your connection and retry.'} Your changes remain on this device.`); }
            return false;
        } finally { working.current = false; if (active.current) setBusy(false); }
    };

    // Each signed-in profile has an isolated workspace and an offline change queue.
    useEffect(() => {
        active.current = true;
        try {
            const saved = normalizeNotes(JSON.parse(localStorage.getItem(cacheKey) || '[]'));
            const deleted = JSON.parse(localStorage.getItem(deletedKey) || '[]');
            notesRef.current = saved; setNotes(saved);
            deletedRef.current = Array.isArray(deleted) ? deleted.map(String) : [];
        } catch { notesRef.current = []; setNotes([]); }
        setMounted(true); syncNotes();
        return () => { active.current = false; };
    }, [user.id]);

    // Check for shared notes in the URL
    useEffect(() => {
        if (!mounted) return;
        const urlParams = new URLSearchParams(window.location.search);
        let sharedData = urlParams.get('shared');
        if (!sharedData) { try { sharedData = sessionStorage.getItem('focused_pending_shared_note'); } catch { } }
        if (sharedData) {
            try {
                if (sharedData.length > 100000) throw new Error();
                const decoded = JSON.parse(decodeURIComponent(escape(atob(sharedData))));
                if (!decoded || typeof decoded.title !== 'string' || typeof decoded.content !== 'string') throw new Error();
                setSelectedNote(decoded);
                setEditTitle(decoded.title || 'Shared Note');
                setEditContent(decoded.content || '');
                setEditSubject(decoded.subject || 'Shared');
                setIsEditing(false);
                // Clear the URL so it doesn't stay
                window.history.replaceState({}, document.title, '/notes');
                sessionStorage.removeItem('focused_pending_shared_note');
            } catch (e) {
                console.error('Failed to parse shared note');
            }
        }
    }, [mounted]);

    const subjects = ['All', ...new Set(notes.map(n => n.subject).filter(Boolean))];

    const filtered = notes.filter(n => {
        const matchesSearch = !searchQuery || n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesSubject = filterSubject === 'All' || n.subject === filterSubject;
        return matchesSearch && matchesSubject;
    });

    const openNote = (note) => {
        setSelectedNote(note);
        setEditTitle(note.title);
        setEditContent(note.content);
        setEditSubject(note.subject || '');
        setIsEditing(false);
        setShareMessage('');
    };

    const createNote = () => {
        if (busy) return;
        const newNote = { id: crypto.randomUUID(), title: 'Untitled Note', content: '', subject: '', date: new Date().toLocaleDateString('sv-SE'), updatedAt: new Date().toISOString(), pending: true };
        const newNotes = [newNote, ...notes];
        storeNotes(newNotes); setSyncStatus('local');
        openNote(newNote);
        setIsEditing(true);
    };

    const saveNote = async () => {
        if (working.current || !selectedNote) return;
        const existing = notes.find(n => n.id === selectedNote?.id);
        const noteId = existing ? String(selectedNote.id) : crypto.randomUUID();
        const savedNote = { id: noteId, title: editTitle.trim() || 'Untitled Note', content: editContent, subject: editSubject.trim(), date: new Date().toLocaleDateString('sv-SE'), updatedAt: new Date().toISOString(), pending: true };

        const newNotes = existing
            ? notes.map(n => n.id === selectedNote.id ? savedNote : n)
            : [savedNote, ...notes];

        storeNotes(newNotes);
        setSelectedNote(savedNote);
        if (await syncNotes()) { setIsEditing(false); toast.success('Note saved to your cloud account.'); }
        else toast.info('Saved on this device. Retry cloud sync when you are connected.');
    };

    const deleteNote = async (id) => {
        if (working.current || !id || !confirm('Delete this note?')) return;
        const strId = String(id);
        const newNotes = notes.filter(n => String(n.id) !== strId);
        storeNotes(newNotes); storeDeleted([...new Set([...deletedRef.current, strId])]);
        setSelectedNote(null);
        if (await syncNotes()) toast.info('Note deleted from your cloud account.');
        else toast.info('Removed on this device. Cloud deletion will retry when you sync.');
    };

    const exportNote = (note) => {
        if (!note) return;
        const content = `# ${note.title}\nSubject: ${note.subject || 'General'}\nDate: ${note.date}\n\n${note.content || ''}`;
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(note.title || 'note').replace(/[^a-z0-9_-]/gi, '_')}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.info('Note exported as Markdown!');
    };

    // Keyboard shortcut: Ctrl+S or Cmd+S to save while editing
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                if (isEditing) {
                    e.preventDefault();
                    saveNote();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isEditing, editTitle, editContent, editSubject, selectedNote, notes]);

    const shareLink = async (note) => {
        if (!note) return;
        // Strip out the ID, share title and content
        const payload = { title: note.title, content: note.content, subject: note.subject, date: note.date };
        const base64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
        const url = `${window.location.origin}/notes?shared=${encodeURIComponent(base64)}`;
        try {
            await navigator.clipboard.writeText(url);
            setShareMessage('Link copied to clipboard!');
            setTimeout(() => setShareMessage(''), 3000);
            toast.info('Share link copied to clipboard!');
        } catch { toast.error('The link could not be copied. Enable clipboard access and try again.'); }
    };

    if (!mounted) return <div className="spinner-container"><div className="spinner" /></div>;
    return (
        <div className="container-fluid page-enter">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <div>
                    <h1 className="text-gradient" style={{ marginBottom: '4px' }}>My Notes</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Capture ideas, formulas, and study notes{' '}
                        <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: syncStatus === 'synced' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)', color: syncStatus === 'synced' ? '#10B981' : '#3B82F6', fontWeight: 600, marginLeft: '8px' }}>
                            <ProductIcon name={syncStatus === 'synced' ? 'cloud' : syncStatus === 'syncing' ? 'refresh' : 'save'} size={14} /> {syncStatus === 'synced' ? 'Cloud Synced' : syncStatus === 'syncing' ? 'Syncing…' : 'Saved on this device'}
                        </span>
                    </p>
                </div>
                <button className="btn btn-primary" disabled={busy} onClick={createNote}>+ New Note</button>
            </div>
            {syncError && <div className="glass-card-static" role="alert" style={{ padding: 'var(--space-md)', marginBottom: 'var(--space-lg)', color: 'var(--color-orange)' }}>
                <p>{syncError}</p><button className="btn btn-secondary btn-sm" disabled={busy} onClick={syncNotes} style={{ marginTop: '8px' }}>Retry cloud sync</button>
            </div>}

            {/* Search & Filter */}
            <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
                <input
                    className="form-input"
                    style={{ flex: 1, minWidth: '200px' }}
                    placeholder="Search notes..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                />
                <select className="form-input" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: '160px' }}>
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {selectedNote ? (
                /* Note Detail View */
                <div className="dashboard-widget animate-fadeInUp" style={{ maxWidth: '800px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setSelectedNote(null)}>← Back to Notes</button>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                            {shareMessage && <span style={{ fontSize: '0.8rem', color: 'var(--color-green)' }}>{shareMessage}</span>}
                            {!isEditing && (
                                <>
                                    <button className="btn btn-ghost btn-sm" onClick={() => exportNote(selectedNote)}><ProductIcon name="download" size={16} /> Export</button>
                                    <button className="btn btn-ghost btn-sm" onClick={() => shareLink(selectedNote)}><ProductIcon name="link" size={16} /> Share</button>
                                </>
                            )}
                            {isEditing ? (
                                <button className="btn btn-primary btn-sm" disabled={busy} onClick={saveNote}><ProductIcon name="save" size={16} /> {busy ? 'Saving…' : 'Save'}</button>
                            ) : (
                                <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(true)}><ProductIcon name="edit" size={16} /> Edit</button>
                            )}
                            {selectedNote.id && <button className="btn btn-ghost btn-sm" disabled={busy} aria-label="Delete note" style={{ color: 'var(--color-red)' }} onClick={() => deleteNote(selectedNote.id)}><ProductIcon name="delete" size={16} /></button>}
                        </div>
                    </div>

                    {isEditing ? (
                        <>
                            <input
                                className="form-input"
                                style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)', marginBottom: 'var(--space-md)', width: '100%', border: 'none', borderBottom: '2px solid var(--border-light)', borderRadius: 0, paddingLeft: 0 }}
                                value={editTitle}
                                disabled={busy}
                                onChange={e => setEditTitle(e.target.value)}
                                placeholder="Note title..."
                            />
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                                <input className="form-input" placeholder="Subject tag..." value={editSubject} disabled={busy} onChange={e => setEditSubject(e.target.value)} style={{ width: '180px' }} />
                            </div>
                            <textarea
                                className="form-input"
                                value={editContent}
                                disabled={busy}
                                onChange={e => setEditContent(e.target.value)}
                                placeholder="Write your notes here..."
                                style={{ minHeight: '300px', fontSize: '0.95rem', lineHeight: 1.8 }}
                            />
                        </>
                    ) : (
                        <>
                            <h2 style={{ marginBottom: 'var(--space-sm)' }}>{selectedNote.title}</h2>
                            <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-lg)' }}>
                                {selectedNote.subject && <span className="badge badge-brand">{selectedNote.subject}</span>}
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{selectedNote.date}</span>
                            </div>
                            <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                {selectedNote.content || 'Empty note. Click Edit to start writing.'}
                            </div>
                        </>
                    )}
                </div>
            ) : (
                /* Notes Grid */
                filtered.length > 0 ? (
                    <div className="notes-grid">
                        {filtered.map(note => (
                            <div key={note.id} className="note-card" onClick={() => openNote(note)}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-sm)' }}>
                                    {note.subject && <span className="badge badge-brand">{note.subject}</span>}
                                </div>
                                <h4>{note.title}</h4>
                                <p>{note.content}</p>
                                <div className="note-card-meta">
                                    <span>{note.date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '60px', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-light)' }}>
                        <p style={{ color: 'var(--brand-primary)', marginBottom: 'var(--space-md)' }}><ProductIcon name="notes" size={44} /></p>
                        <h3>No notes yet</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>Create your first note to get started.</p>
                        <button className="btn btn-primary" disabled={busy} style={{ marginTop: 'var(--space-lg)' }} onClick={createNote}>+ Create Note</button>
                    </div>
                )
            )}
        </div>
    );
}
