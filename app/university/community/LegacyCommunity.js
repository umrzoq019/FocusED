'use client';
import { ProductIcon } from '../../components/AppIcons';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useToast } from '../../components/Toast';
import AttachmentList from '../../components/AttachmentList';
import { communityRequest } from '../../lib/community-client';
import { canStartLegacyDiscussion } from '../../lib/legacy-community.mjs';

const EDU_LEVELS = ['All', 'IGCSE', 'SAT', 'IELTS', 'A-levels', 'High School', 'Gap Year', 'Bachelor', 'Masters'];
const POST_TYPES = ['all', 'application', 'essay', 'resource', 'discussion'];

export default function UniversityPage() {
    const { user, users, isAuthenticated, loading } = useAuth();
    const {
        uniPosts, createUniPost, likePost, commentOnPost, adminUpdate, editPost, deletePost, editComment, deleteComment,
        communityGroups, createCommunityGroup, joinCommunityGroup, leaveCommunityGroup, deleteCommunityGroup,
        universities, uploadFile
    } = useData();
    const router = useRouter();
    const toast = useToast();

    const getAuthorBadges = (authorId) => {
        const author = users.find(u => u.id === authorId);
        return author?.badges || [];
    };
    const [viewMode, setViewMode] = useState('feed'); // 'feed', 'explorer' or 'journey'
    const [activeFilter, setActiveFilter] = useState('All');
    const [activeType, setActiveType] = useState('all');
    const [activeGroupId, setActiveGroupId] = useState(null);
    const [showCreatePost, setShowCreatePost] = useState(false);
    const [showCreateGroup, setShowCreateGroup] = useState(false);
    const [postForm, setPostForm] = useState({ type: 'application', title: '', content: '', university: '', status: 'applied', eduLevel: 'Bachelor', groupId: null });
    const [groupForm, setGroupForm] = useState({ name: '', description: '', isPrivate: true, password: '' });
    const [commentTexts, setCommentTexts] = useState({});
    const [mounted, setMounted] = useState(false);
    const [joinPassword, setJoinPassword] = useState('');
    const [pendingGroupId, setPendingGroupId] = useState(null);
    const [groupSearch, setGroupSearch] = useState('');
    const [postAttachment, setPostAttachment] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadedAttachment, setUploadedAttachment] = useState(null);
    const [actionError, setActionError] = useState('');
    const working = useRef(false);
    const [bookmarks, setBookmarks] = useState([]);
    const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
    const [privateGroupId, setPrivateGroupId] = useState('');
    const [editingPost, setEditingPost] = useState(null);
    const sharedPostHandled = useRef('');

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => { if (mounted && !loading && !isAuthenticated) router.push('/login'); }, [mounted, loading, isAuthenticated, router]);
    useEffect(() => {
        setActiveGroupId(null); setShowCreatePost(false); setShowCreateGroup(false); setPostAttachment(null); setUploadedAttachment(null); setCommentTexts({}); setActionError(''); setEditingPost(null); setPendingGroupId(null); setJoinPassword('');
        setPostForm({ type: 'application', title: '', content: '', university: '', status: 'applied', eduLevel: 'Bachelor', groupId: null });
        setGroupForm({ name: '', description: '', isPrivate: true, password: '' });
        let saved = [];
        try { saved = JSON.parse(localStorage.getItem(`focused_post_bookmarks_${user?.id}`) || '[]'); } catch { }
        setBookmarks(Array.isArray(saved) ? saved.filter(id => typeof id === 'string') : []);
        const invitation = new URLSearchParams(window.location.search).get('join');
        if (user && invitation && /^[A-Za-z0-9_-]{1,150}$/.test(invitation)) setPendingGroupId(invitation);
    }, [user?.id]);
    useEffect(() => {
        if (!pendingGroupId || !communityGroups.some(group => group.id === pendingGroupId && group.members.includes(user?.id))) return;
        setActiveGroupId(pendingGroupId); setPendingGroupId(null); setJoinPassword('');
        const invitation = new URL(window.location.href);
        invitation.searchParams.delete('join');
        window.history.replaceState(null, '', invitation.pathname + invitation.search + invitation.hash);
    }, [pendingGroupId, communityGroups, user?.id]);
    useEffect(() => {
        const id = window.location.hash.replace(/^#post-/, '');
        if (!id || sharedPostHandled.current === id) return;
        const post = uniPosts.find(item => item.id === id);
        if (post) { sharedPostHandled.current = id; setActiveGroupId(post.groupId || null); setViewMode('feed'); requestAnimationFrame(() => document.getElementById(`post-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }
    }, [uniPosts]);

    const filteredPosts = useMemo(() => {
        return uniPosts.filter(p => {
            if (activeGroupId && p.groupId !== activeGroupId) return false;
            if (!activeGroupId && p.groupId) return false; // Show only "open community" posts in main feed
            if (activeFilter !== 'All' && p.eduLevel !== activeFilter) return false;
            if (activeType !== 'all' && p.type !== activeType) return false;
            if (bookmarkedOnly && !bookmarks.includes(p.id)) return false;
            return true;
        });
    }, [uniPosts, activeGroupId, activeFilter, activeType, bookmarkedOnly, bookmarks]);
    const contributors = useMemo(() => {
        const people = new Map();
        for (const post of uniPosts) {
            const contributor = people.get(post.authorId) || { id: post.authorId, name: post.authorName || 'Community member', count: 0 };
            contributor.count++; people.set(post.authorId, contributor);
        }
        return [...people.values()].sort((a, b) => b.count - a.count).slice(0, 5);
    }, [uniPosts]);

    if (!mounted || loading || !user) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><div className="spinner" /></div>
    );



    const run = async (action, done, message) => {
        if (working.current) return;
        working.current = true; setIsUploading(true); setActionError('');
        try {
            const result = await action();
            if (result?.success === false) throw new Error(result.error || 'The change could not be saved.');
            done?.(); if (message) toast.success(message);
        } catch (failure) { setActionError(failure.message || 'The request failed. Your draft has been kept. Try again.'); }
        finally { working.current = false; setIsUploading(false); }
    };
    const handleCreatePost = () => run(async () => {
        if (!editingPost && !canStartLegacyDiscussion(activeGroupId)) throw new Error('Start a new public conversation in the community.');
        if (!postForm.title.trim() || (!postForm.content.trim() && !postAttachment && !editingPost?.attachments?.length)) throw new Error('Add a title and post content or attachment.');
        let uploaded = uploadedAttachment;
        if (postAttachment && !uploaded) { uploaded = await uploadFile('attachments', 'community', postAttachment); if (!uploaded?.path) throw new Error('The upload failed. Try again.'); setUploadedAttachment(uploaded); }
        const attachments = [...(editingPost?.attachments || []), ...(uploaded ? [uploaded] : [])];
        if (editingPost) await editPost(editingPost.id, { title: postForm.title.trim(), content: postForm.content.trim(), type: postForm.type, edu_level: postForm.eduLevel, university: postForm.type === 'application' ? postForm.university : null, status: postForm.type === 'application' ? postForm.status : null, attachments });
        else await createUniPost({ ...postForm, title: postForm.title.trim(), content: postForm.content.trim(), groupId: activeGroupId, attachments });
    }, () => {
        setPostForm({ type: 'application', title: '', content: '', university: '', status: 'applied', eduLevel: 'Bachelor', groupId: null });
        setPostAttachment(null); setUploadedAttachment(null); setShowCreatePost(false); setEditingPost(null);
    }, editingPost ? 'Post updated.' : 'Post published.');
    const handleCreateGroup = () => run(async () => {
        if (!groupForm.name.trim()) throw new Error('Group name is required.');
        if (groupForm.isPrivate && groupForm.password.trim().length < 8) throw new Error('Private groups need a password of at least 8 characters.');
        await createCommunityGroup({ ...groupForm, name: groupForm.name.trim() });
    }, () => {
        setGroupForm({ name: '', description: '', isPrivate: true, password: '' });
        setShowCreateGroup(false);
    }, 'Group created.');

    const handleJoinGroup = (groupId) => {
        const group = communityGroups.find(g => g.id === groupId);
        if (!group || group.isPrivate) {
            setPendingGroupId(groupId);
        } else {
            run(() => joinCommunityGroup(groupId), () => setActiveGroupId(groupId), 'You joined the group.');
        }
    };

    const submitJoinRequest = () => run(() => joinCommunityGroup(pendingGroupId, joinPassword), () => { setActiveGroupId(pendingGroupId); setPendingGroupId(null); setJoinPassword(''); setPrivateGroupId(''); }, 'You joined the group.');

    const handleComment = (postId) => {
        const text = commentTexts[postId];
        if (!text?.trim()) return;
        run(() => commentOnPost(postId, text.trim()), () => setCommentTexts(previous => ({ ...previous, [postId]: '' })));
    };
    const copyLink = async url => { try { await navigator.clipboard.writeText(url); toast.success('Link copied.'); } catch { setActionError('The link could not be copied. Enable clipboard access and retry.'); } };
    const bookmark = id => {
        const next = bookmarks.includes(id) ? bookmarks.filter(item => item !== id) : [...bookmarks, id];
        setBookmarks(next); try { localStorage.setItem(`focused_post_bookmarks_${user.id}`, JSON.stringify(next)); } catch { setActionError('Bookmarks could not be stored on this device.'); }
    };

    const getTypeIcon = (type) => {
        const icons = { application: 'target', essay: 'file', resource: 'book', discussion: 'message' };
        return <ProductIcon name={icons[type] || 'pin'} size={15} />;
    };

    const getStatusColor = (status) => {
        const colors = { applied: 'badge-blue', accepted: 'badge-green', rejected: 'badge-coral', studying: 'badge-violet' };
        return colors[status] || 'badge-blue';
    };

    return (
        <div className="university-page page-enter">
            <div className="container" style={{ maxWidth: '1200px', padding: 'var(--space-lg) var(--space-lg) 0' }}>
                <Link href="/community" className="btn btn-ghost btn-sm">← Back to community</Link>
                <h1 style={{ marginTop: 'var(--space-md)' }}>Earlier discussions and classroom groups</h1>
                <p>Find existing posts, replies and classroom groups here. For new study groups and the public conversation, visit the community.</p>
            </div>
            <div className="container community-container" style={{ maxWidth: '1200px', display: 'flex', gap: 'var(--space-xl)', padding: 'var(--space-xl) var(--space-lg)' }}>
                {/* LHS: Side Panel (Groups) */}
                <div style={{ width: '280px', flexShrink: 0 }} className="community-side-panel">
                    <div className="glass-card-static" style={{ padding: 'var(--space-lg)', position: 'sticky', top: '80px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ margin: 0 }}><ProductIcon name="users" size={18} /> My Groups</h4>
                            <Link className="btn btn-ghost btn-icon btn-sm" href="/community" aria-label="Request an approved public group" title="Request an approved public group">+</Link>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: 'var(--space-lg)' }}>
                            <button
                                className={`list-item ${!activeGroupId ? 'active' : ''}`}
                                onClick={() => setActiveGroupId(null)}
                                style={{ width: '100%', textAlign: 'left', border: 'none', background: 'transparent' }}
                            >
                                <ProductIcon name="globe" size={16} /> Open Feed
                            </button>

                            {communityGroups.filter(g => g.members.includes(user.id)).map(g => (
                                <div key={g.id} style={{ position: 'relative' }}>
                                    <button
                                        className={`list-item ${activeGroupId === g.id ? 'active' : ''}`}
                                        onClick={() => setActiveGroupId(g.id)}
                                        style={{ width: '100%', textAlign: 'left', border: 'none', background: 'transparent' }}
                                    >
                                        <span style={{ marginRight: '8px' }}><ProductIcon name={g.isPrivate ? 'lock' : 'users'} size={16} /></span>
                                        {g.name}
                                    </button>
                                    {activeGroupId === g.id && <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                        <button className="btn btn-ghost btn-sm" onClick={() => copyLink(`${window.location.origin}/community/archive?join=${encodeURIComponent(g.id)}`)}>Copy invitation link</button>{g.ownerId === user.id && <button className="btn btn-ghost btn-sm" disabled={isUploading} onClick={() => run(async () => { const result = await communityRequest(`/api/community?view=legacy_invitation&groupId=${encodeURIComponent(g.id)}`, { authenticated: true }); await navigator.clipboard.writeText(result.invitationCode); }, null, "Invitation code copied. Share it privately with the invitation link.")}>Copy invitation code</button>}
                                        {g.ownerId === user.id ? <button className="btn btn-ghost btn-sm" disabled={isUploading} onClick={() => { if (confirm('Permanently delete this group, its posts, and all comments?')) run(() => deleteCommunityGroup(g.id), () => setActiveGroupId(null), 'Group deleted.'); }}>Delete group</button> : <button className="btn btn-ghost btn-sm" disabled={isUploading} onClick={() => run(() => leaveCommunityGroup(g.id), () => setActiveGroupId(null), 'You left the group.')}>Leave group</button>}
                                    </div>}
                                </div>
                            ))}
                        </div>

                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '0.8rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                Community contributors
                            </h4>
                            <div style={{ background: 'var(--bg-glass-heavy)', padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {contributors.map((u, i) => (
                                        <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 8px', borderRadius: '8px', background: i === 0 ? 'rgba(251, 191, 36, 0.05)' : 'transparent' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{
                                                    width: '24px', height: '24px', borderRadius: '50%',
                                                    background: i === 0 ? '#fbbf24' : i === 1 ? '#94a3b8' : i === 2 ? '#92400e' : 'var(--bg-muted)',
                                                    color: i < 3 ? 'white' : 'var(--text-tertiary)',
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 900
                                                }}>
                                                    {i + 1}
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{u.name}</div>
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 800 }}>{u.count}</div>
                                                <div style={{ fontSize: '0.6rem', color: 'var(--text-tertiary)' }}>posts</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '0.8rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Essay discussion</h4>
                            <div className="glass-card-static" style={{ padding: 'var(--space-md)', background: 'var(--brand-primary-bg)', border: '1px dashed var(--brand-primary)' }}>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>Share an essay draft or give feedback to another learner.</div>
                                <button className="btn btn-ghost btn-sm" onClick={() => { setActiveType('essay'); setViewMode('feed'); }}>View essay posts</button>
                            </div>
                        </div>

                        <div style={{ marginBottom: 'var(--space-lg)' }}>
                            <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '0.8rem', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Post topics</h4>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                {POST_TYPES.filter(type => type !== 'all').map(type => (
                                    <button key={type} type="button" className="tag-pill" style={{ fontSize: '0.65rem', padding: '4px 10px', cursor: 'pointer', background: 'var(--bg-glass-heavy)' }} onClick={() => { setActiveType(type); setViewMode('feed'); }}>{type}</button>
                                ))}
                            </div>
                        </div>

                        <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 'var(--space-md)' }}>
                            <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}><ProductIcon name="globe" size={17} /> Your groups</h4>
                            <div style={{ position: 'relative', marginBottom: 'var(--space-md)' }}>
                                <input
                                    className="form-input"
                                    placeholder="Search groups..."
                                    style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                    onChange={(e) => {
                                        const query = e.target.value.toLowerCase();
                                        setGroupSearch(query);
                                    }}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {communityGroups
                                    .filter(g => g.members.includes(user.id))
                                    .filter(g => !groupSearch || g.name.toLowerCase().includes(groupSearch))
                                    .slice(0, 5) // Show top 5 search matches
                                    .map(g => (
                                        <button
                                            key={g.id}
                                            className="list-item"
                                            onClick={() => handleJoinGroup(g.id)}
                                            disabled={isUploading}
                                            style={{ width: '100%', textAlign: 'left', border: 'none', background: 'transparent', fontSize: '0.85rem' }}
                                        >
                                            + {g.name}
                                        </button>
                                    ))
                                }
                                {groupSearch && communityGroups.filter(g => g.members.includes(user.id) && g.name.toLowerCase().includes(groupSearch)).length === 0 && (
                                    <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textAlign: 'center' }}>No groups found</p>
                                )}
                            </div>
                            <label style={{ fontSize: '.8rem', display: 'block', marginTop: 'var(--space-md)' }}>Private group ID<input className="form-input" placeholder="Paste the invited group ID" value={privateGroupId} onChange={e => setPrivateGroupId(e.target.value)} /></label>
                            <button className="btn btn-secondary btn-sm" disabled={isUploading || !privateGroupId.trim()} style={{ marginTop: '8px' }} onClick={() => { setActionError(''); setPendingGroupId(privateGroupId.trim()); }}>Join private group</button>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {actionError && <div className="glass-card-static" role="alert" style={{ color: 'var(--color-red)', padding: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>{actionError}</div>}
                    <div className="animate-fadeInUp" style={{ marginBottom: 'var(--space-xl)' }}>
                        <h1 style={{ marginBottom: 'var(--space-md)' }}>
                            <ProductIcon name="users" size={28} /> {activeGroupId
                                ? communityGroups.find(g => g.id === activeGroupId)?.name
                                : 'Earlier discussions'}
                            <span className="text-gradient"> Hub</span>
                        </h1>

                        {/* HUB NAVIGATION (Premium Toggle) */}
                        <div className="glass-card-static" style={{
                            padding: '4px',
                            display: 'inline-flex',
                            gap: '4px',
                            borderRadius: '16px',
                            background: 'var(--bg-glass-heavy)',
                            marginBottom: 'var(--space-xl)',
                            border: '1px solid var(--border-light)',
                            boxShadow: 'var(--shadow-sm)',
                            maxWidth: '100%', overflowX: 'auto'
                        }}>
                            {[
                                { id: 'feed', icon: 'globe', label: 'Saved discussions & classroom groups' }
                            ].map(mode => (
                                <button
                                    key={mode.id}
                                    onClick={() => setViewMode(mode.id)}
                                    style={{
                                        padding: '10px 20px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        background: viewMode === mode.id ? 'var(--brand-primary)' : 'transparent',
                                        color: viewMode === mode.id ? 'white' : 'var(--text-secondary)',
                                        fontSize: '0.85rem',
                                        fontWeight: 700,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                                        transform: viewMode === mode.id ? 'scale(1.05)' : 'scale(1)'
                                    }}
                                >
                                    <ProductIcon name={mode.icon} size={17} />
                                    <span>{mode.label}</span>
                                </button>
                            ))}
                        </div>

                        {viewMode === 'feed' ? (
                            <p style={{ color: 'var(--text-secondary)' }}>
                                {activeGroupId
                                    ? communityGroups.find(g => g.id === activeGroupId)?.description
                                    : 'These earlier posts remain available. Start new public conversations in the FocusED community.'}
                            </p>
                        ) : viewMode === 'explorer' ? (
                            <p style={{ color: 'var(--text-secondary)' }}>Explore top global universities, rankings, and scholarship opportunities.</p>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>Track your applications, build your profile, and plan your higher education future.</p>
                        )}
                    </div>

                    {viewMode === 'feed' ? (
                        <>
                            {/* Existing classroom groups can continue their discussions. */}
                            {canStartLegacyDiscussion(activeGroupId) ? <button className="btn btn-primary animate-fadeInUp delay-1" disabled={isUploading} onClick={() => { if (editingPost) { setPostForm({ type: 'application', title: '', content: '', university: '', status: 'applied', eduLevel: 'Bachelor', groupId: null }); setPostAttachment(null); setUploadedAttachment(null); setEditingPost(null); } setActionError(''); setShowCreatePost(true); }} style={{ marginBottom: 'var(--space-lg)' }}>
                                + Create Post
                            </button> : <Link href="/community" className="btn btn-primary" style={{ marginBottom: 'var(--space-lg)' }}>Open community</Link>}

                            {/* Filters */}
                            <div className="animate-fadeInUp delay-2" style={{ marginBottom: 'var(--space-lg)' }}>
                                <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', marginBottom: 'var(--space-md)' }}>
                                    <div className="tabs">
                                        {EDU_LEVELS.map(level => (
                                            <button key={level} className={`tab ${activeFilter === level ? 'active' : ''}`} onClick={() => setActiveFilter(level)}>{level}</button>
                                        ))}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                    {POST_TYPES.map(type => (
                                        <button key={type} className={`btn btn-sm ${activeType === type ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setActiveType(type)}>
                                            {type === 'all' ? 'All' : <>{getTypeIcon(type)} {type.charAt(0).toUpperCase() + type.slice(1)}</>}
                                        </button>
                                    ))}
                                    <button className={`btn btn-sm ${bookmarkedOnly ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setBookmarkedOnly(!bookmarkedOnly)}><ProductIcon name="save" size={16} /> {bookmarkedOnly ? 'Show all posts' : 'Saved on this device'}</button>
                                </div>
                            </div>

                            {/* Posts Feed */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                {filteredPosts.length === 0 ? (
                                    <div className="empty-state glass-card-static">
                                        <div className="empty-icon"><ProductIcon name="graduation" size={42} /></div>
                                        <h4>No posts yet</h4>
                                        <p>Be the first to share your university journey!</p>
                                    </div>
                                ) : (
                                    filteredPosts.map((post, i) => {
                                        const isAdmit = getAuthorBadges(post.authorId).includes('ADMIT');
                                        const isEssay = post.type === 'essay';

                                        return (
                                            <div id={`post-${post.id}`} key={post.id} className={`glass-card-static animate-fadeInUp delay-${Math.min(i + 1, 6)}`} style={{ padding: 'var(--space-lg)', position: 'relative', scrollMarginTop: '100px', border: isAdmit ? '2px solid var(--color-green)' : '1px solid var(--border-light)' }}>
                                                {isAdmit && <div style={{ position: 'absolute', top: -10, right: 20, background: 'var(--color-green)', color: 'white', padding: '2px 10px', borderRadius: '20px', fontSize: '0.65rem', fontWeight: 800 }}>COMMUNITY EXPERT</div>}

                                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                                                    <div className="avatar avatar-sm" style={{ background: 'var(--brand-primary-bg)', color: 'var(--brand-primary)' }}>{post.authorAvatar}</div>
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                            <strong style={{ fontSize: '0.9rem' }}>{post.authorName}</strong>
                                                            {isAdmit && <span className="badge badge-green" style={{ fontSize: '10px' }}>ADMIT</span>}
                                                        </div>
                                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{new Date(post.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 'var(--space-xs)' }}>
                                                        <span className={`badge ${post.type === 'essay' ? 'badge-violet' : 'badge-blue'}`}>{getTypeIcon(post.type)} {post.type}</span>
                                                        {post.eduLevel && <span className="badge badge-violet">{post.eduLevel}</span>}
                                                    </div>
                                                </div>

                                                <h3 style={{ fontSize: '1.15rem', marginBottom: 'var(--space-sm)' }}>{post.title}</h3>

                                                {isEssay && (
                                                    <div style={{ padding: '12px', background: 'var(--bg-glass-heavy)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)', border: '1px dotted var(--border-light)' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <span style={{ fontSize: '0.75rem', fontWeight: 600 }}><ProductIcon name="file" size={14} /> Essay Feedback Requested</span>
                                                            <span className="badge badge-orange" style={{ fontSize: '10px' }}>{post.comments?.length ? 'Community feedback' : 'Open for feedback'}</span>
                                                        </div>
                                                    </div>
                                                )}

                                                {post.university && (
                                                    <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                                                        <ProductIcon name="university" size={16} />
                                                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{post.university}</span>
                                                        {post.status && <span className={`badge ${getStatusColor(post.status)}`} style={{ fontSize: '10px' }}>{post.status}</span>}
                                                    </div>
                                                )}

                                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 'var(--space-md)', whiteSpace: 'pre-wrap' }}>
                                                    {(() => {
                                                        const parts = String(post.content || '').split(/(\[.*?\]\(.*?\))/);
                                                        return parts.map((part, i) => {
                                                            const match = part.match(/\[(.*?)\]\((.*?)\)/);
                                                            if (match) { try { const url = new URL(match[2]); if (['https:', 'http:'].includes(url.protocol)) return <a key={i} href={url.href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)', textDecoration: 'underline', fontWeight: 500 }}>{match[1]}</a>; } catch { } }
                                                            return <span key={i}>{part}</span>;
                                                        });
                                                    })()}
                                                </p>
                                                <AttachmentList attachments={post.attachments} />

                                                {/* Actions */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border-subtle)' }}>
                                                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                                        <button className="btn btn-ghost btn-sm" disabled={isUploading} aria-pressed={(post.likes || []).includes(user.id)} onClick={() => run(() => likePost(post.id))} style={{ padding: '4px 8px', fontSize: '0.8rem', background: (post.likes || []).includes(user.id) ? 'var(--brand-primary-bg)' : 'transparent' }}><ProductIcon name="checkCircle" size={14} /> Helpful · {(post.likes || []).length}</button>
                                                    </div>
                                                    <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                                        {post.authorId !== user.id && <Link className="btn btn-ghost btn-sm" href={`/messages?to=${encodeURIComponent(post.authorId)}`}>Message author</Link>}
                                                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                                            <button className="btn btn-ghost btn-icon btn-sm" aria-label="Save on this device" aria-pressed={bookmarks.includes(post.id)} title="Save on this device" onClick={() => bookmark(post.id)}><ProductIcon name={bookmarks.includes(post.id) ? 'check' : 'save'} size={16} /></button>
                                                            <button className="btn btn-ghost btn-icon btn-sm" aria-label="Share post" title="Share post" onClick={() => copyLink(`${window.location.origin}/community/archive#post-${encodeURIComponent(post.id)}`)}><ProductIcon name="link" size={16} /></button>
                                                            {(post.authorId === user.id || user.role === 'admin') && <><button className="btn btn-ghost btn-sm" disabled={isUploading} onClick={() => { setEditingPost(post); setPostForm({ ...post, type: post.type || 'discussion', eduLevel: post.eduLevel || 'Bachelor', university: post.university || '', status: post.status || 'applied', title: post.title || '', content: post.content || '' }); setPostAttachment(null); setUploadedAttachment(null); setActionError(''); setShowCreatePost(true); }}>Edit</button><button className="btn btn-ghost btn-sm" disabled={isUploading} onClick={() => { if (confirm('Delete this post?')) run(() => deletePost(post.id), undefined, 'Post deleted.'); }}>Delete</button></>}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Comments Thread */}
                                                {post.comments.length > 0 && (
                                                    <div style={{ marginTop: 'var(--space-md)', display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', borderLeft: '2px solid var(--border-light)', paddingLeft: '12px' }}>
                                                        {post.comments.map(cmt => (
                                                            <div key={cmt.id} style={{ display: 'flex', gap: 'var(--space-sm)', fontSize: '0.82rem' }}>
                                                                <strong style={{ fontSize: '0.8rem' }}>{cmt.authorName}</strong>
                                                                <span style={{ color: 'var(--text-secondary)' }}>{cmt.text}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-md)' }}>
                                                    <input className="form-input" aria-label={`Comment on ${post.title || 'post'}`} disabled={isUploading} placeholder="Join the discussion..." value={commentTexts[post.id] || ''} onChange={e => setCommentTexts(previous => ({ ...previous, [post.id]: e.target.value }))} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); handleComment(post.id); } }} style={{ flex: 1, height: '32px', fontSize: '0.8rem' }} />
                                                    <button className="btn btn-primary btn-sm" disabled={isUploading || !commentTexts[post.id]?.trim()} onClick={() => handleComment(post.id)}>Post</button>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </>
                    ) : viewMode === 'explorer' ? (
                        <Link href="/university">Open the university hub</Link>
                    ) : (
                        <Link href="/university">Open your admissions workspace</Link>
                    )}
                </div>

                {/* Create Post Modal */}
                {showCreatePost && (
                    <div className="modal-backdrop" onClick={() => { if (!isUploading) setShowCreatePost(false); }}>
                        <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="community-post-editor" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>
                            <div className="modal-header">
                                <h3 id="community-post-editor">{editingPost ? 'Edit post' : 'Create post'}</h3>
                                <button className="btn btn-ghost btn-icon" aria-label="Close post editor" disabled={isUploading} onClick={() => setShowCreatePost(false)}><ProductIcon name="close" size={18} /></button>
                            </div>
                            {actionError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-md)' }}>{actionError}</p>}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="community-post-type">Post Type</label>
                                    <select id="community-post-type" className="form-input" disabled={isUploading} value={postForm.type} onChange={e => setPostForm({ ...postForm, type: e.target.value })}>
                                        <option value="application">Application</option>
                                        <option value="essay">Essay</option>
                                        <option value="resource">Resource</option>
                                        <option value="discussion">Discussion</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="community-post-level">Education Level</label>
                                    <select id="community-post-level" className="form-input" disabled={isUploading} value={postForm.eduLevel} onChange={e => setPostForm({ ...postForm, eduLevel: e.target.value })}>
                                        {EDU_LEVELS.filter(l => l !== 'All').map(l => <option key={l} value={l}>{l}</option>)}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="community-post-title">Title</label>
                                    <input id="community-post-title" className="form-input" disabled={isUploading} maxLength={200} placeholder="Post title" value={postForm.title} onChange={e => setPostForm({ ...postForm, title: e.target.value })} />
                                </div>

                                {postForm.type === 'application' && (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="community-post-university">University</label>
                                            <input id="community-post-university" className="form-input" disabled={isUploading} placeholder="e.g. Harvard University" value={postForm.university} onChange={e => setPostForm({ ...postForm, university: e.target.value })} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label" htmlFor="community-post-status">Status</label>
                                            <select id="community-post-status" className="form-input" disabled={isUploading} value={postForm.status} onChange={e => setPostForm({ ...postForm, status: e.target.value })}>
                                                <option value="applied">Applied</option>
                                                <option value="accepted">Accepted</option>
                                                <option value="rejected">Rejected</option>
                                                <option value="studying">Currently Studying</option>
                                            </select>
                                        </div>
                                    </>
                                )}

                                <div className="form-group">
                                    <label className="form-label" htmlFor="community-post-content">Content</label>
                                    <textarea id="community-post-content" className="form-input" rows={5} maxLength={20000} placeholder="Write your post..." value={postForm.content} onChange={e => setPostForm({ ...postForm, content: e.target.value })} disabled={isUploading} />
                                </div>

                                <div className="form-group">
                                    <label className="form-label" htmlFor="community-post-attachment">Attachment (Optional, up to 10 MB)</label>
                                    <AttachmentList attachments={editingPost?.attachments} />
                                    {postAttachment && (
                                        <div style={{ fontSize: '0.8rem', padding: '4px 8px', background: 'var(--bg-glass)', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span><ProductIcon name="attachment" size={15} /> {postAttachment.name}</span>
                                            <button disabled={isUploading} aria-label="Remove new attachment" onClick={() => { setPostAttachment(null); setUploadedAttachment(null); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-red)' }}><ProductIcon name="close" size={16} /></button>
                                        </div>
                                    )}
                                    <input id="community-post-attachment" type="file" className="form-input" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.webp" onChange={e => { setPostAttachment(e.target.files?.[0] || null); setUploadedAttachment(null); e.target.value = ''; }} disabled={isUploading} />
                                </div>

                                <button className="btn btn-primary w-full" onClick={handleCreatePost} disabled={isUploading}>
                                    {isUploading ? 'Saving…' : editingPost ? 'Save post' : 'Publish post'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {/* Create Group Modal */}
                {showCreateGroup && (
                    <div className="modal-backdrop" onClick={() => { if (!isUploading) setShowCreateGroup(false); }}>
                        <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="community-group-editor" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                            <div className="modal-header">
                                <h3 id="community-group-editor">Create Community Group</h3>
                                <button className="btn btn-ghost btn-icon" disabled={isUploading} aria-label="Close group editor" onClick={() => setShowCreateGroup(false)}><ProductIcon name="close" size={18} /></button>
                            </div>
                            {actionError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-md)' }}>{actionError}</p>}
                            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                                <label htmlFor="community-group-name">Group name</label><input id="community-group-name" className="form-input" disabled={isUploading} maxLength={120} placeholder="Group Name" value={groupForm.name} onChange={e => setGroupForm({ ...groupForm, name: e.target.value })} />
                                <label htmlFor="community-group-description">Description</label><textarea id="community-group-description" className="form-input" disabled={isUploading} placeholder="Description" rows={3} value={groupForm.description} onChange={e => setGroupForm({ ...groupForm, description: e.target.value })} />

                                <label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                    <input type="checkbox" disabled={isUploading} checked readOnly />
                                    Make Private Group
                                </label>

                                {groupForm.isPrivate && (
                                    <label htmlFor="community-group-password">Group password<input id="community-group-password" className="form-input" disabled={isUploading} type="password" autoComplete="new-password" placeholder="At least 8 characters" value={groupForm.password} onChange={e => setGroupForm({ ...groupForm, password: e.target.value })} /></label>
                                )}

                                <button className="btn btn-primary w-full" disabled={isUploading} onClick={handleCreateGroup}>{isUploading ? 'Creating…' : 'Create Group'}</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Join Password Modal */}
                {pendingGroupId && (
                    <div className="modal-backdrop" onClick={() => { if (!isUploading) setPendingGroupId(null); }}>
                        <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="community-group-invitation" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
                            <div className="modal-header">
                                <h3 id="community-group-invitation">Join invited group</h3>
                                <button className="btn btn-ghost btn-icon" disabled={isUploading} aria-label="Close invitation" onClick={() => setPendingGroupId(null)}><ProductIcon name="close" size={18} /></button>
                            </div>
                            <div style={{ padding: 'var(--space-md) 0' }}>
                                <p style={{ marginBottom: 'var(--space-md)', color: 'var(--text-secondary)' }}>Enter the invitation code supplied by the group owner. All additional groups are private.</p>
                                {actionError && <p role="alert" style={{ color: 'var(--color-red)', marginBottom: 'var(--space-md)' }}>{actionError}</p>}
                                <label htmlFor="community-join-password">Group password</label>
                                <input
                                    id="community-join-password"
                                    className="form-input"
                                    type="password"
                                    disabled={isUploading}
                                    placeholder="Enter password"
                                    value={joinPassword}
                                    onChange={e => setJoinPassword(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); submitJoinRequest(); } }}
                                    autoFocus
                                />
                                <button className="btn btn-primary w-full" disabled={isUploading} style={{ marginTop: 'var(--space-md)' }} onClick={submitJoinRequest}>{isUploading ? 'Joining…' : 'Join group'}</button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
            <style jsx>{`@media(max-width: 900px) { .community-container { flex-direction: column; } .community-side-panel { width: 100% !important; } }`}</style>
        </div>
    );
}

