'use client';
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { sanitize, validatePassword, validateEmail, validateUsername } from '../lib/security';
import { supabase, authVerification } from '../lib/supabase';
import { normalizeSchoolName, profileSchoolName, validSchoolName } from '../lib/teacher-school.mjs';

const AuthContext = createContext(null);
const PROFILE_COLUMNS = 'id,auth_user_id,first_name,surname,username,email,role,badges,streak,last_login_date,avatar,is_premium,language,vision_mode,created_at,telegram_id,admin_permissions,xp,level,study_plans,bio,disabled_at,is_primary_admin';
const sessionChanged = () => Object.assign(new Error('Your session changed. Please sign in again.'), { code: 'AUTH_CHANGED' });

async function verifiedUser() {
  const { data, error } = await supabase.auth.getSession();
  if (error) return { data: { user: null }, error };
  if (!data.session?.access_token) return { data: { user: null }, error: null };
  // Verify with Auth without holding the browser's session lock during the network request.
  return authVerification.auth.getUser(data.session.access_token);
}

function normaliseUser(row) {
  return { id: row.id, authUserId: row.auth_user_id, firstName: row.first_name || '', surname: row.surname || '', username: row.username || '', email: row.email || '', role: row.role || 'student', badges: row.badges || [], streak: row.streak || 1, lastLoginDate: row.last_login_date, avatar: row.avatar || '', isPremium: !!row.is_premium, language: row.language || 'en', visionMode: row.vision_mode || 'normal', createdAt: row.created_at, telegramId: row.telegram_id || null, adminPermissions: row.admin_permissions ?? null, isPrimaryAdmin: row.is_primary_admin === true && row.role === 'admin' && !row.disabled_at, credits: row.credits || 0, bio: row.bio || '', xp: row.xp || 0, level: row.level || 1, studyPlans: row.study_plans || {}, disabledAt: row.disabled_at || null };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const userRef = useRef(null);
  const mounted = useRef(false);
  const authGeneration = useRef(0);
  const authIdentity = useRef(undefined);
  const authIntent = useRef(0);
  const logoutPending = useRef(false);
  const isCurrentAuth = useCallback((generation, authId) => mounted.current && !logoutPending.current
    && generation === authGeneration.current
    && (authId === undefined || authIdentity.current === undefined || authIdentity.current === authId), []);
  const requireCurrentAuth = useCallback((generation, authId) => {
    if (!isCurrentAuth(generation, authId)) throw sessionChanged();
  }, [isCurrentAuth]);

  const fetchAllUsers = useCallback(async (activeUser, generation = authGeneration.current) => {
    const target = activeUser || userRef.current;
    if (!isCurrentAuth(generation, target?.authUserId)) return;
    if (!target) { setUsers([]); return; }
    const canManageUsers = target.role === 'admin' && (target.isPrimaryAdmin || target.adminPermissions == null || target.adminPermissions.can_manage_users === true);
    if (!canManageUsers) { setUsers([target]); return; }
    const { data, error } = await supabase.from('users').select(PROFILE_COLUMNS).order('created_at', { ascending: false });
    if (!isCurrentAuth(generation, target.authUserId)) return;
    if (error) throw new Error('The member directory could not be loaded.');
    let rows = data || [];
    if (canManageUsers) {
      const { data: creditRows, error: creditError } = await supabase.from('user_credits').select('user_id,credits');
      if (!isCurrentAuth(generation, target.authUserId)) return;
      if (creditError) throw new Error('Member credit balances could not be loaded.');
      const balances = new Map((creditRows || []).map(row => [row.user_id, row.credits]));
      rows = rows.map(row => ({ ...row, credits: balances.get(row.id) ?? 30 }));
    }
    const current = userRef.current;
    const stillCanManage = current?.role === 'admin' && (current.isPrimaryAdmin || current.adminPermissions == null || current.adminPermissions.can_manage_users === true);
    if (isCurrentAuth(generation, target.authUserId) && current?.id === target.id && stillCanManage === canManageUsers) setUsers(rows.map(normaliseUser));
  }, [isCurrentAuth]);

  const loadProfile = useCallback(async (authUser, generation = authGeneration.current) => {
    requireCurrentAuth(generation, authUser?.id ?? null);
    if (!authUser) { userRef.current = null; setUser(null); setUsers([]); return null; }
    const { data, error } = await supabase.from('users').select(PROFILE_COLUMNS).eq('auth_user_id', authUser.id).single();
    requireCurrentAuth(generation, authUser.id);
    if (error || !data || data.disabled_at) throw new Error('Your account profile is unavailable. Please contact an administrator.');
    const profile = { ...normaliseUser(data), schoolName: data.role === 'teacher' ? profileSchoolName(authUser) : '' };
    if (mounted.current) {
      if (userRef.current?.id !== profile.id) setUsers([profile]);
      userRef.current = profile; setUser(profile); setAuthError('');
    }
    // An optional directory query must not invalidate an authenticated profile.
    fetchAllUsers(profile, generation).catch(() => {});
    requireCurrentAuth(generation, authUser.id);
    return profile;
  }, [fetchAllUsers, requireCurrentAuth]);

  useEffect(() => {
    mounted.current = true;
    localStorage.removeItem('focused_current_user');
    let disposed = false, running = false, queued = false, timer;
    const refresh = async () => {
      if (disposed) return;
      if (running) { queued = true; return; }
      running = true;
      const generation = authGeneration.current;
      try {
        const { data, error } = await verifiedUser();
        if (disposed) return;
        requireCurrentAuth(generation);
        if (error && error.name !== 'AuthSessionMissingError') throw error;
        await loadProfile(data?.user || null, generation);
      } catch (error) {
        if (!disposed && isCurrentAuth(generation) && error.code !== 'AUTH_CHANGED') { userRef.current = null; setUser(null); setUsers([]); setAuthError(error.message); }
      } finally {
        running = false;
        if (!disposed && isCurrentAuth(generation)) setLoading(false);
        if (queued && !disposed) { queued = false; timer = setTimeout(refresh, 250); }
      }
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (disposed) return;
      const nextIdentity = session?.user?.id ?? null;
      const changed = authIdentity.current !== undefined && authIdentity.current !== nextIdentity;
      if (changed || ['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) authGeneration.current++;
      authIdentity.current = nextIdentity;
      // Run requests after the Auth callback releases its internal session lock.
      if (event === 'SIGNED_OUT') {
        logoutPending.current = false;
        userRef.current = null; setUser(null); setUsers([]); setAuthError(''); setLoading(false);
      } else if (!logoutPending.current && ['INITIAL_SESSION', 'SIGNED_IN', 'USER_UPDATED', 'TOKEN_REFRESHED'].includes(event)) {
        if (changed) { userRef.current = null; setUser(null); setUsers([]); setLoading(true); }
        clearTimeout(timer); timer = setTimeout(refresh, 0);
      }
    });
    refresh();
    return () => { disposed = true; clearTimeout(timer); mounted.current = false; authGeneration.current++; subscription.unsubscribe(); };
  }, [loadProfile, isCurrentAuth, requireCurrentAuth]);

  const canManageUsers = user?.role === 'admin' && (user.isPrimaryAdmin || user.adminPermissions == null || user.adminPermissions.can_manage_users === true);
  useEffect(() => {
    if (!user?.authUserId) return;
    const authUserId = user.authUserId;
    let disposed = false, timer = null, running = false, queued = false, profileChanged = false;
    const refresh = async () => {
      if (disposed) return;
      if (running) { queued = true; return; }
      running = true;
      const generation = authGeneration.current;
      const refreshProfile = profileChanged;
      profileChanged = false;
      try {
        if (refreshProfile) {
          const { data, error } = await verifiedUser();
          if (disposed || userRef.current?.authUserId !== authUserId) return;
          requireCurrentAuth(generation, authUserId);
          if (error || !data.user) throw new Error('Your session is unavailable. Please sign in again.');
          await loadProfile(data.user, generation);
        } else await fetchAllUsers(undefined, generation);
      } catch (error) {
        if (!disposed && isCurrentAuth(generation, authUserId) && error.code !== 'AUTH_CHANGED' && userRef.current?.authUserId === authUserId) {
          if (refreshProfile) { userRef.current = null; setUser(null); setUsers([]); }
          setAuthError(error.message);
        }
      } finally {
        running = false;
        if (queued && !disposed) { queued = false; schedule(profileChanged); }
      }
    };
    const schedule = (ownProfile = false) => {
      if (disposed) return;
      profileChanged ||= ownProfile;
      clearTimeout(timer);
      timer = setTimeout(refresh, 250);
    };
    const channels = [supabase.channel('focused:account:' + authUserId, { config: { private: true } })
      .on('broadcast', { event: 'profile_changed' }, () => schedule(true))];
    if (canManageUsers) channels.push(supabase.channel('focused:admin:users', { config: { private: true } })
      .on('broadcast', { event: 'profile_changed' }, () => schedule())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_credits' }, () => schedule()));
    supabase.realtime.setAuth().then(() => {
      if (!disposed) channels.forEach(channel => channel.subscribe(status => { if (status === 'SUBSCRIBED') schedule(true); }));
    }).catch(() => { if (!disposed) schedule(true); });
    const onFocus = () => schedule(true);
    const onVisible = () => { if (document.visibilityState === 'visible') schedule(true); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      disposed = true;
      clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
      channels.forEach(channel => supabase.removeChannel(channel));
    };
  }, [user?.authUserId, canManageUsers, fetchAllUsers, loadProfile, isCurrentAuth, requireCurrentAuth]);

  const authorizedRequest = async (url, options = {}) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) return { success: false, error: 'Please sign in again.' };
    try {
      const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token, ...options.headers } });
      const data = await response.json();
      return response.ok ? { success: true, ...data } : { success: false, error: data.error || 'The change could not be saved.' };
    } catch { return { success: false, error: 'Cannot connect to the server. Please try again.' }; }
  };

  const register = async ({ firstName, surname, username, password, email, role = 'student', adminPermissions, schoolName }) => {
    const values = { firstName: sanitize(firstName), surname: sanitize(surname), username: sanitize(username), email: sanitize(email)?.toLowerCase(), role, password, adminPermissions, ...(role === 'teacher' ? { schoolName: normalizeSchoolName(schoolName) } : {}) };
    if (!values.firstName || !values.surname) return { success: false, error: 'First name and surname are required.' };
    if (!validateEmail(values.email)) return { success: false, error: 'Enter a valid email address.' };
    if (!validateUsername(values.username)) return { success: false, error: 'Username must be 3–20 letters, numbers or underscores.' };
    if (!validatePassword(password)) return { success: false, error: 'Password must have 8–128 characters, one uppercase letter and one number.' };
    if (role === 'teacher' && userRef.current?.role !== 'admin' && !validSchoolName(schoolName)) return { success: false, error: 'Enter your school or teaching institution name using 2–160 characters.' };
    if (userRef.current?.role === 'admin') {
      const result = await authorizedRequest('/api/admin/users', { method: 'POST', body: JSON.stringify(values) });
      if (result.success) await fetchAllUsers();
      return result;
    }
    if (!['student', 'teacher', 'parent'].includes(role)) return { success: false, error: 'Select a valid account type.' };
    const intent = ++authIntent.current;
    try {
      const response = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const result = await response.json();
      if (!mounted.current || intent !== authIntent.current) throw sessionChanged();
      if (!response.ok) return { success: false, error: result.error || 'Registration could not be completed. Please retry.' };
      const signedIn = await login(values.email, password);
      return signedIn.success ? signedIn : { success: false, error: 'Your account was created. Automatic sign-in could not finish; sign in with your email and password.' };
    } catch (error) { return { success: false, error: error.code === 'AUTH_CHANGED' ? error.message : 'Registration could not be completed. Please try again.' }; }
  };

  const login = async (identifier, password) => {
    const intent = ++authIntent.current;
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier: identifier.trim(), password }) });
      const result = await response.json();
      if (!mounted.current || intent !== authIntent.current) throw sessionChanged();
      if (!response.ok) return { success: false, error: result.error || 'Invalid username/email or password.' };
      const { data, error } = await supabase.auth.setSession(result.session);
      if (!mounted.current || intent !== authIntent.current) throw sessionChanged();
      if (error) return { success: false, error: error.message };
      if (!data.user) throw new Error('Your account session is unavailable. Please sign in again.');
      logoutPending.current = false;
      const generation = authGeneration.current;
      const profile = await loadProfile(data.user, generation);
      requireCurrentAuth(generation, data.user.id);
      if (intent !== authIntent.current) throw sessionChanged();
      setLoading(false);
      return { success: true, user: profile };
    } catch (error) { return { success: false, error: error.code === 'AUTH_CHANGED' ? error.message : 'Cannot sign in. Check your connection and try again.' }; }
  };
  const logout = async () => {
    const intent = ++authIntent.current;
    authGeneration.current++;
    authIdentity.current = null;
    logoutPending.current = true;
    userRef.current = null; setUser(null); setUsers([]);
    localStorage.removeItem('focused_current_user');
    try { await supabase.auth.signOut(); }
    finally { if (intent === authIntent.current) logoutPending.current = false; }
  };
  const refreshUser = async () => {
    const generation = authGeneration.current;
    try {
      const { data, error } = await verifiedUser();
      requireCurrentAuth(generation);
      if (error) return { success: false, error: error.message };
      if (!data.user) return { success: false, error: 'Please sign in again.' };
      const profile = await loadProfile(data.user, generation);
      requireCurrentAuth(generation, data.user.id);
      return { success: true, user: profile };
    } catch (error) { return { success: false, error: error.message }; }
  };
  const deleteAccount = async (password, confirmation) => {
    const intent = ++authIntent.current;
    const result = await authorizedRequest('/api/auth/account', { method: 'DELETE', body: JSON.stringify({ password, confirmation }) });
    if (result.success && mounted.current && intent === authIntent.current) {
      await logout().catch(() => {});
    }
    return result;
  };
  const updateUser = async updates => {
    const result = await authorizedRequest('/api/auth/profile', { method: 'PATCH', body: JSON.stringify(updates) });
    if (result.success) await refreshUser();
    return result;
  };
  const adminUpdateUser = async (targetId, updates) => {
    const result = await authorizedRequest('/api/admin/users', { method: 'PATCH', body: JSON.stringify({ targetId, updates }) });
    if (result.success) {
      try {
        await fetchAllUsers();
        if (targetId === userRef.current?.id) {
          const refreshed = await refreshUser();
          if (!refreshed.success) return { ...result, warning: 'The account change was saved, but your profile could not be refreshed. Reload to check the latest details.' };
        }
      } catch { return { ...result, warning: 'The account change was saved, but the member directory could not be refreshed. Reload to check the latest details.' }; }
    }
    return result;
  };
  const adminDeleteUser = async (targetId, confirmation, confirmedUsername) => {
    const result = await authorizedRequest('/api/admin/users', { method: 'DELETE', body: JSON.stringify({ targetId, confirmation, confirmedUsername }) });
    if (result.success) {
      try { await fetchAllUsers(); }
      catch { return { ...result, warning: 'Account deleted, but the member directory could not be refreshed. Reload to check the latest directory.' }; }
    }
    return result;
  };
  const awardFocusPoints = async amount => {
    const result = await authorizedRequest('/api/auth/profile', { method: 'POST', body: JSON.stringify({ amount }) });
    if (result.success) await refreshUser();
    return result;
  };
  return <AuthContext.Provider value={{ user, users, loading, authError, register, login, logout, updateUser, refreshUser, deleteAccount, isAuthenticated: !!user, getAllUsers: () => users, adminUpdateUser, adminDeleteUser, awardFocusPoints }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

