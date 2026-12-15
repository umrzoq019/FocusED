'use client';
import { uiLocale } from '../lib/ui-locale.mjs';
import { ProductIcon } from '../components/AppIcons';
import ParentAccessRequests from '../components/ParentAccessRequests';
import ProfileCommunity from '../components/ProfileCommunity';
import AppearanceControls from '../components/AppearanceControls';
import DeleteAccountPanel from '../components/DeleteAccountPanel';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { SCHOOL_NAME_MAX_LENGTH, teacherSchoolCopy, validSchoolName } from '../lib/teacher-school.mjs';

export default function ProfilePage() {
    const { user, isAuthenticated, loading, updateUser, logout } = useAuth();
    const { getMyClasses, redeemPromocode, uploadFile, systemSettings } = useData();
    const { t, language } = useLanguage();
    const schoolCopy = teacherSchoolCopy[language] || teacherSchoolCopy.en;
    const router = useRouter();
    const configuredContact = systemSettings.find(setting => setting.key === 'subscription_contact_url')?.value;
    const contactURL = typeof configuredContact === 'string' && /^https:\/\//.test(configuredContact) ? configuredContact : null;
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ firstName: '', surname: '', email: '', username: '', avatarUrl: '', bio: '', schoolName: '' });
    const [mounted, setMounted] = useState(false);
    const [promoInput, setPromoInput] = useState('');
    const [promoStatus, setPromoStatus] = useState({ msg: '', type: '' });
    const [redeeming, setRedeeming] = useState(false);
    const [avatarFile, setAvatarFile] = useState(null);
    const [profileStatus, setProfileStatus] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (mounted && !loading && !isAuthenticated) router.push('/login');
        if (user) setForm({
            firstName: user.firstName || '',
            surname: user.surname || '',
            email: user.email || '',
            username: user.username || '',
            avatarUrl: (user.avatar && user.avatar.length > 2) ? user.avatar : '',
            bio: user.bio || '',
            schoolName: user.schoolName || ''
        });
    }, [mounted, loading, isAuthenticated, router, user]);

    if (!mounted || loading || !user) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><div className="spinner" /></div>
    );

    const myClasses = getMyClasses();

    const handleSave = async () => {
        if (!form.firstName.trim() || !form.surname.trim()) return;
        if (user.role === 'teacher' && !validSchoolName(form.schoolName)) { setProfileStatus(schoolCopy.error); return; }
        setSaving(true);
        setProfileStatus('');
        try {

        let finalAvatar = form.avatarUrl.trim() || `${form.firstName.trim()[0]}${form.surname.trim()[0]}`.toUpperCase();

        if (avatarFile) {
            const uploadedUrl = await uploadFile('avatars', user.id, avatarFile);
            if (uploadedUrl) finalAvatar = uploadedUrl;
        }

        const result = await updateUser({
            firstName: form.firstName.trim(),
            surname: form.surname.trim(),
            email: form.email.trim(),
            username: form.username.trim(),
            avatar: finalAvatar,
            bio: form.bio.trim(),
            ...(user.role === 'teacher' ? { schoolName: form.schoolName } : {})
        });
        if (!result?.success) { setProfileStatus(result?.error || 'Your profile could not be saved. Please try again.'); return; }
        if (result.emailConfirmation) setProfileStatus('Profile saved. Check your new email address to confirm the email change.');
        setEditing(false);
        setAvatarFile(null);
        } catch (error) { setProfileStatus(error.message || 'Your profile could not be saved.'); }
        finally { setSaving(false); }
    };

    const handleRedeem = async () => {
        if (!promoInput.trim()) return;
        setRedeeming(true);
        setPromoStatus({ msg: '', type: '' });
        const res = await redeemPromocode(promoInput.trim());
        if (res.success) {
            setPromoStatus({ msg: res.message, type: 'success' });
            setPromoInput('');
        } else {
            setPromoStatus({ msg: res.error, type: 'error' });
        }
        setRedeeming(false);
    };

    return (
        <div className="profile-page page-enter">
            <div className="container-sm" style={{ padding: 'var(--space-xl) var(--space-lg)' }}>
                {profileStatus && <p role="status" className="glass-card-static" style={{ padding: 16, marginBottom: 16 }}>{profileStatus}</p>}
                {/* Profile Card */}
                <div className="glass-card-static animate-fadeInUp" style={{ padding: 0, textAlign: 'center', marginBottom: 'var(--space-lg)', overflow: 'hidden' }}>
                    {/* Dynamic Banner */}
                    <div style={{ height: '140px', background: 'var(--brand-gradient)', opacity: 0.8, position: 'relative' }}>
                        <div className="shimmer" style={{ position: 'absolute', inset: 0, opacity: 0.2 }} />
                    </div>

                    <div style={{ padding: '0 var(--space-2xl) var(--space-2xl)', marginTop: '-60px', position: 'relative' }}>
                        <div className="avatar avatar-xl float-slow" style={{ background: 'var(--bg-primary)', padding: '6px', margin: '0 auto var(--space-md)', width: '120px', height: '120px', boxShadow: 'var(--shadow-lg)' }}>
                            <div style={{ background: 'var(--brand-gradient)', width: '100%', height: '100%', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', overflow: 'hidden', color: 'white' }}>
                                {user.avatar && user.avatar.startsWith('http') ? (
                                    <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    user.avatar
                                )}
                            </div>
                        </div>

                        {editing ? (
                            <div className="animate-pop" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', textAlign: 'left', marginTop: 'var(--space-lg)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                                    <div className="form-group">
                                        <label className="form-label">{t.firstName}</label>
                                        <input className="form-input" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{t.surname}</label>
                                        <input className="form-input" value={form.surname} onChange={e => setForm({ ...form, surname: e.target.value })} />
                                    </div>
                                </div>
                                {user.role === 'teacher' && <div className="form-group">
                                    <label className="form-label" htmlFor="profile-school-name">{schoolCopy.label}</label>
                                    <input id="profile-school-name" className="form-input" autoComplete="organization" required maxLength={SCHOOL_NAME_MAX_LENGTH} value={form.schoolName} aria-describedby="profile-school-help" onChange={e => setForm({ ...form, schoolName: e.target.value })} />
                                    <small id="profile-school-help" style={{ color: 'var(--text-secondary)' }}>{schoolCopy.help}</small>
                                </div>}
                                <div className="form-group">
                                    <label className="form-label">Bio (Tell your story)</label>
                                    <textarea className="form-input" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} maxLength={200} />
                                </div>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                    <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
                                    <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div style={{ marginBottom: 'var(--space-md)' }}>
                                    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, marginBottom: '2px' }}>{user.firstName} {user.surname}</h2>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                        <span style={{ color: 'var(--text-tertiary)', fontSize: '0.9rem' }}>@{user.username || 'user'}</span>
                                        <div className="badge badge-brand" style={{ fontSize: '10px', background: 'var(--accent-violet)', color: 'white' }}>{user.role}</div>
                                    </div>
                                </div>

                                {user.role === 'teacher' && <p style={{ color: 'var(--text-secondary)', fontSize: '.9rem', marginBottom: 'var(--space-lg)' }}>{user.schoolName || schoolCopy.missing}</p>}
                                {user.bio && <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', maxWidth: '500px', margin: '0 auto var(--space-lg)', fontStyle: 'italic' }}>"{user.bio}"</p>}

                                <div style={{ display: 'flex', gap: 'var(--space-sm)', justifyContent: 'center', marginBottom: 'var(--space-lg)' }}>
                                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>Edit Profile</button>
                                    <button className="btn btn-outline btn-sm" onClick={() => { logout(); router.push('/'); }}>Logout</button>
                                </div>

                                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-lg)' }}>
                                    <h4 style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: 'var(--space-md)', letterSpacing: '0.05em' }}>Unlocked Badges</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
                                        {(user.badges && user.badges.length > 0) ? user.badges.map(b => {
                                            const isGold = b.includes('ADMIT') || b.includes('FIRST');
                                            return (
                                                <div key={b} className="animate-pop" style={{ 
                                                    padding: '8px 16px', 
                                                    borderRadius: '12px', 
                                                    background: isGold ? 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)' : 'var(--bg-glass-heavy)', 
                                                    color: isGold ? 'white' : 'var(--text-primary)',
                                                    border: '1px solid var(--border-light)',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 700,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    boxShadow: isGold ? '0 10px 20px -5px rgba(217, 119, 6, 0.4)' : 'none'
                                                }}>
                                                    <ProductIcon name={isGold ? 'trophy' : 'star'} size={18} />
                                                    {b.replace(/_/g, ' ')}
                                                </div>
                                            );
                                        }) : <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>No badges unlocked yet. Start your journey!</span>}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <ProfileCommunity />
                {/* Settings Card */}
                <div className="glass-card-static animate-fadeInUp delay-1" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}><ProductIcon name="settings" size={20} /> {t.settings}</h3>
                    <AppearanceControls showLabels />
                </div>

                {/* Promocode Redeem Card */}
                <div className="glass-card-static animate-fadeInUp delay-1" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)', border: '1px dashed var(--brand-primary)', background: 'var(--brand-primary-light-bg, rgba(99, 102, 241, 0.03))' }}>
                    <h3 style={{ marginBottom: 'var(--space-sm)' }}><ProductIcon name="gift" size={20} /> Redeem Promocode</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>Got a free premium or credits promo code? Enter it below.</p>
                    <div style={{ display: 'flex', gap: '8px', maxWidth: '400px' }}>
                        <input
                            className="form-input"
                            placeholder="Enter code..."
                            value={promoInput}
                            onChange={e => setPromoInput(e.target.value.toUpperCase())}
                            onKeyDown={e => e.key === 'Enter' && handleRedeem()}
                            style={{ textTransform: 'uppercase' }}
                        />
                        <button className="btn btn-primary" onClick={handleRedeem} disabled={redeeming || !promoInput.trim()}>
                            {redeeming ? '...' : 'Redeem'}
                        </button>
                    </div>
                    {promoStatus.msg && (
                        <div style={{ marginTop: '12px', fontSize: '0.85rem', color: promoStatus.type === 'success' ? 'var(--accent-green, #10b981)' : 'var(--accent-red, #ef4444)' }}>
                            <ProductIcon name={promoStatus.type === 'success' ? 'checkCircle' : 'warning'} size={16} /> {promoStatus.msg}
                        </div>
                    )}
                </div>

                {/* Info Cards */}
                <div className="glass-card-static animate-fadeInUp delay-2" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}><ProductIcon name="profile" size={20} /> {t.accountDetails}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border-subtle)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{t.email}</span>
                            <span>{user.email}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border-subtle)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{t.username}</span>
                            <span>{user.username}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0', borderBottom: '1px solid var(--border-subtle)' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>Role</span>
                            <span style={{ textTransform: 'capitalize' }}>{user.role}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: 'var(--space-sm) 0' }}>
                            <span style={{ color: 'var(--text-secondary)' }}>{t.memberSince}</span>
                            <span>{new Date(user.createdAt).toLocaleDateString(uiLocale())}</span>
                        </div>
                    </div>
                </div>

                {/* Activity Summary */}
                <div className="glass-card-static animate-fadeInUp delay-3" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                    <h3 style={{ marginBottom: 'var(--space-md)' }}><ProductIcon name="chart" size={20} /> Engagement Stats</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-md)' }}>
                        <div className="stat-card" style={{ textAlign: 'center', background: 'var(--bg-glass-heavy)' }}>
                            <div className="stat-value" style={{ color: 'var(--brand-primary)' }}>{myClasses.length}</div>
                            <div className="stat-label">Classes</div>
                        </div>
                        <div className="stat-card" style={{ textAlign: 'center', background: 'var(--bg-glass-heavy)' }}>
                            <div className="stat-value" style={{ color: 'var(--accent-violet)' }}>
                                {myClasses.reduce((s, c) => s + (c.summatives?.length || 0), 0)}
                            </div>
                            <div className="stat-label">Tasks</div>
                        </div>
                        <div className="stat-card" style={{ textAlign: 'center', background: 'var(--bg-glass-heavy)' }}>
                            <div className="stat-value" style={{ color: 'var(--color-green)' }}>
                                {user.xp || 0}
                            </div>
                            <div className="stat-label">Global XP</div>
                        </div>
                    </div>
                </div>

                {/* Support & Contact Section */}
                <div className="glass-card-static animate-fadeInUp delay-3" style={{ padding: 'var(--space-lg)', border: '1px solid var(--border-light)', background: 'var(--bg-glass-strong)' }}>
                    <h3 style={{ marginBottom: 'var(--space-sm)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ProductIcon name="message" size={20} /> Support & Contact
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
                        Need help with your account, premium status, or have feedback? Reach out to our admins.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                        {contactURL && <a href={contactURL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                            <div className="card hover-lift" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', background: '#0088cc15', border: '1px solid #0088cc30' }}>
                                <ProductIcon name="send" size={24} />
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0088cc' }}>Telegram</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Contact administrator</div>
                                </div>
                            </div>
                        </a>}
                        <button onClick={() => router.push('/messages?support=1')} style={{ background: 'none', border: 'none', padding: 0, textAlign: 'left', width: '100%', cursor: 'pointer' }}>
                            <div className="card hover-lift" style={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--brand-primary-bg)', border: '1px solid var(--brand-primary-light)' }}>
                                <ProductIcon name="mail" size={24} />
                                <div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--brand-primary)' }}>Platform DM</div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Message an administrator</div>
                                </div>
                            </div>
                        </button>
                    </div>
                </div>
                <ParentAccessRequests />
                <DeleteAccountPanel />
            </div>
        </div>
    );
}
