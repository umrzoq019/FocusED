'use client';
import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import { sanitize } from '../lib/security';
import { usePathname } from 'next/navigation';
import { apiRequest, authFetch } from '../lib/api-client';
import { universityJourneyPayload } from '../lib/university-journey.mjs';
import { isGuestPreparationRoute, isSharedWorkspaceRoute } from '../lib/workspace-routes.mjs';
import { createScopedReadCache, dataReadDependencies } from '../lib/scoped-read-cache.mjs';
import { canManageClassroom } from '../lib/classroom-controls.mjs';

const DataContext = createContext(null);

/**
 * Generates a 6-character alphanumeric class join code using crypto RNG.
 */
function generateCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const buf = crypto.getRandomValues(new Uint8Array(6));
        return Array.from(buf).map(b => chars[b % chars.length]).join('');
    }
    // Fallback
    let code = '';
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
}

/**
 * Generates a short collision-resistant ID using the Web Crypto API.
 * Falls back to Math.random() in environments where crypto is unavailable.
 */
function uid(prefix = 'id') {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        // crypto.randomUUID() is available in Node 19+ and all modern browsers
        return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
    }
    // Fallback for older runtimes
    return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function DataProvider({ children }) {
     const { user, loading: authLoading } = useAuth();
    const pathname = usePathname() || '/';
    const permissionsFingerprint = JSON.stringify([user?.isPrimaryAdmin === true, user?.adminPermissions || null]);
    const cache = useRef(null);
    if (!cache.current) cache.current = createScopedReadCache();
    const loadVersion = useRef(0);
    const actor = useRef(null);
    const actorGeneration = useRef(0);
    const [connectionStatus, setConnectionStatus] = useState('checking');
    const [dataErrors, setDataErrors] = useState([]);
    const [lastSyncedAt, setLastSyncedAt] = useState(null);
    const [loadedScope, setLoadedScope] = useState(null);
    const dataReady = loadedScope?.pathname === pathname && loadedScope?.actorKey ===
        (user?.id || 'public') + ':' + (user?.role || 'guest') + ':' + permissionsFingerprint;

     // Exam / generation server-side constraints (mirrors generate-exam/route.js)
     const MAX_QUESTIONS        = 30;
     const ALLOWED_CURRICULA    = new Set(['IGCSE', 'A-level', 'SAT', 'IB', 'AP', 'IELTS', 'Duolingo', 'Other']);
     const ALLOWED_DIFFICULTIES = new Set(['easy', 'medium', 'hard']);

     const [classes, setClasses] = useState([]);
     const [classSessions, setClassSessions] = useState([]);
     const [messages, setMessages] = useState([]);
     const [uniPosts, setUniPosts] = useState([]);
     const [communityGroups, setCommunityGroups] = useState([]);
     const [prepMaterials, setPrepMaterials] = useState([]);
     const [prepQuestions, setPrepQuestions] = useState([]);
     const [prepSubjects, setPrepSubjects] = useState([]);
     const [prepUnits, setPrepUnits] = useState([]);
     const [prepFlashcards, setPrepFlashcards] = useState([]);
     const [coursePrepSubjects, setCoursePrepSubjects] = useState([]);
     const [flashcardProgress, setFlashcardProgress] = useState([]);
     const [universities, setUniversities] = useState([]);
     const [universityFacts, setUniversityFacts] = useState([]);
     const [bin, setBin] = useState([]);
     const [exams, setExams] = useState([]);
     const [studySessions, setStudySessions] = useState([]);
     const [mistakeLogs, setMistakeLogs] = useState([]);
     const [loading, setLoading] = useState(true);

    // Upload helper
    const uploadFile = async (bucket, folder, file) => {
        if (!user) throw new Error('Please sign in before uploading.');
        if (!file || file.size > 10 * 1024 * 1024) throw new Error('Select a file smaller than 10 MB.');
        const ext = (file.name.split('.').pop() || 'bin').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const path = (user?.id || 'public') + '/' + folder + '/' + uid('file') + '.' + ext;
        const { error } = await supabase.storage.from(bucket).upload(path, file);
        if (error) throw new Error('Upload failed: ' + error.message);
        if (bucket === 'attachments') return { bucket, path, name: file.name, type: file.type || 'application/octet-stream', size: file.size };
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
    };

    // Courses
    const [courses, setCourses] = useState([]);
    const [courseSubtopics, setCourseSubtopics] = useState([]);
    const [courseLectures, setCourseLectures] = useState([]);
    const [userCourses, setUserCourses] = useState([]);
    const [userCredits, setUserCredits] = useState([]);
    const [rolePermissions, setRolePermissions] = useState([]);
    const [systemSettings, setSystemSettings] = useState([]);
    const [uniJourneys, setUniJourneys] = useState([]);
    const [parentLinks, setParentLinks] = useState([]);

// Load the catalog separately from heavy lesson/question content. Cache rows per
    // authenticated profile, never use bundled samples as replacement cloud records.
    const loadAll = useCallback(async (force = true, background = false, changedTables = null) => {
        if (authLoading) return;
        const version = ++loadVersion.current;
        const actorKey = (user?.id || 'public') + ':' + (user?.role || 'guest') + ':' + permissionsFingerprint;
        const admin = user?.role === 'admin';
        const manage = admin && pathname.startsWith('/admin');
        if (actor.current !== actorKey) {
            actorGeneration.current += 1;
            cache.current.clear(); actor.current = actorKey;
            [setClasses, setClassSessions, setUniversityFacts, setMessages, setUniPosts, setCommunityGroups, setStudySessions,
                setMistakeLogs, setExams, setBin, setUserCourses, setUserCredits,
                setRolePermissions, setSystemSettings, setUniJourneys, setPrepFlashcards, setCoursePrepSubjects, setFlashcardProgress, setParentLinks].forEach(set => set([]));
        }
        if (force) cache.current.invalidate(changedTables);
        const appPage = !['/', '/login', '/register', '/reset', '/forgot-password', '/reset-password', '/auth/callback'].includes(pathname) && !isSharedWorkspaceRoute(pathname) && !pathname.startsWith('/members/');
        if ((!user && !isGuestPreparationRoute(pathname)) || (!appPage && !isSharedWorkspaceRoute(pathname))) {
            setDataErrors([]); setConnectionStatus('checking'); setLoading(false); return;
        }
        if (!background) { setLoading(true); setConnectionStatus('checking'); }
        const failures = [];
        const live = () => version === loadVersion.current;
        const read = async (table, build = query => query, key = table) => {
            const cacheKey = actorKey + ':' + key;
            try {
                return await cache.current.read(cacheKey, dataReadDependencies(table), async () => {
                const bounded = ['messages','uni_posts'].includes(table);
                const rows = [];
                let offset = 0;
                do {
                    const columns = table === 'course_lectures' ? 'id,subtopic_id,title,video_url,ord,created_at' : table === 'prep_materials' ? 'id,unit_id,title,type,sort_order,created_at' : '*';
                    let query = build(supabase.from(table).select(columns));
                    if (!bounded) query = query.order(table === 'flashcard_progress' ? 'flashcard_id' : table === 'course_prep_subjects' ? 'course_id' : table === 'system_settings' ? 'key' : table === 'uni_journeys' || table === 'user_courses' || table === 'user_credits' ? 'user_id' : 'id').range(offset, offset + 499);
                    const { data, error } = await query;
                    if (error) throw error;
                    rows.push(...(data || []));
                    if (bounded || (data || []).length < 500) break;
                    offset += 500;
                } while (true);
                return rows;
                });
            } catch (error) {
                failures.push({ table, message: error.message || 'Could not load data.' });
                return cache.current.peek(cacheKey) || [];
            }
        };
        const camel = row => Object.fromEntries(Object.entries(row).map(([key, value]) =>
            [key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
        const assign = (set, rows, map = camel) => { if (live()) set(rows.map(map)); };
        if (!appPage) {
            // The public question bank lists every topic, so it needs the
            // subject/unit catalogue and course links even for guests.
            if (pathname === '/question-bank') await Promise.all([
                read('prep_subjects').then(rows => assign(setPrepSubjects, rows)),
                read('prep_units').then(rows => assign(setPrepUnits, rows)),
                read('course_prep_subjects', query => query.order('subject_id')).then(rows => assign(setCoursePrepSubjects, rows)),
                ...(user ? [read('user_courses', q => q.eq('user_id', user.id)).then(rows => assign(setUserCourses, rows))] : [])]);
            const permissions = await read('role_permissions');
            if (!live()) return;
            setRolePermissions(permissions); setDataErrors(failures); setLoadedScope({ pathname, actorKey });
            setConnectionStatus(failures.length ? 'error' : 'connected');
            if (!failures.length) setLastSyncedAt(new Date().toISOString());
            setLoading(false); return;
        }
        const wantPrep = manage || pathname.startsWith('/exam-prep');
        const wantCourses = manage || pathname.startsWith('/courses');
        const wantMessages = manage || pathname.startsWith('/messages');
        const onRoute = route => pathname === route || pathname.startsWith(route + '/');
        const wantCards = manage || onRoute('/flashcards');
        const wantCourseCatalog = wantCourses || wantCards || onRoute('/dashboard');
        const wantPrepCatalog = wantPrep || wantCourses || wantCards;
        const wantSettings = manage || onRoute('/dashboard') || onRoute('/profile');
        const wantClassrooms = manage || ['/dashboard', '/classes', '/classroom', '/messages', '/exam-creator', '/study-plans', '/profile'].some(onRoute);
        const wantStudySessions = manage || ['/dashboard', '/metrics', '/study-room', '/study-archive'].some(onRoute);
        const wantMistakes = manage || ['/metrics', '/mistake-log'].some(onRoute);
        const wantExams = manage || onRoute('/exam-creator');
        // Read only collections consumed by this route. Account-level access,
        // enrollment and credit rows remain shared; teaching and private classroom
        // summaries must not delay unrelated notes, practice or admissions pages.
        const tasks = [];
        if (wantCourseCatalog) tasks.push(
            read('courses').then(rows => assign(setCourses, rows, row => ({ ...camel(row), title: row.name || row.title || 'Untitled course' }))));
        if (wantPrepCatalog) tasks.push(
            read('prep_subjects').then(rows => assign(setPrepSubjects, rows)),
            read('prep_units').then(rows => assign(setPrepUnits, rows)));
        if (wantSettings) tasks.push(read('system_settings').then(rows => { if (live()) setSystemSettings(rows); }));
        if (manage) tasks.push(
            read('universities', q => q.order('rank', { ascending: true })).then(rows => assign(setUniversities, rows)));
        if (wantCourses) tasks.push(
            read('course_subtopics', q => q.order('ord')).then(rows => assign(setCourseSubtopics, rows)),
            read('course_lectures', q => q.order('ord')).then(rows => assign(setCourseLectures, rows)));
        if (manage) tasks.push(read('class_sessions').then(rows => assign(setClassSessions, rows)));
        if (manage) tasks.push(read('university_facts').then(rows => assign(setUniversityFacts, rows)));
        // Courses linked to a preparation subject read its units and lessons (one catalogue).
        if (wantPrep || wantCourses) tasks.push(
            read('prep_materials').then(rows => assign(setPrepMaterials, rows)));
        // Topic practice reads its selected unit directly. Flashcards and the
        // paper creator do not consume the complete answer bank.
        if (manage) tasks.push(read('prep_questions').then(rows => assign(setPrepQuestions, rows)));
        if (wantCards) tasks.push(
            read('prep_flashcards').then(rows => assign(setPrepFlashcards, rows)));
        if (user && (manage || pathname.startsWith('/courses') || pathname.startsWith('/flashcards') || pathname.startsWith('/exam-prep'))) tasks.push(
            read('course_prep_subjects', query => query.order('subject_id')).then(rows => assign(setCoursePrepSubjects, rows)));
        if (user) {
            if (pathname === '/flashcards') tasks.push(read('flashcard_progress', q => q.eq('user_id', user.id)).then(rows => assign(setFlashcardProgress, rows)));
            tasks.push(
                read('user_courses', q => q.eq('user_id', user.id)).then(rows => assign(setUserCourses, rows)),
                read('user_credits', q => admin ? q : q.eq('user_id', user.id)).then(rows => assign(setUserCredits, rows)),
                read('role_permissions').then(rows => { if (live()) setRolePermissions(rows); }));
            // RLS returns only owned/enrolled classrooms; admins can manage all.
            if (wantClassrooms) tasks.push((async () => {
                // Retain the former bot test classroom for administrators to review.
                const rows = (await read('classes')).filter(row => manage || row.id !== 'cls_1772542791656c1zd1n');
                const ids = rows.map(row => row.id);
                if (!ids.length) { if (live()) setClasses([]); return; }
                const [students, protectedData] = await Promise.all([
                    read('class_students', q => q.in('class_id', ids), 'class_students:' + [...ids].sort().join(',')),
                    (async () => {
                        try {
                            const selectedClass = pathname.match(/^\/classroom\/([^/]+)/)?.[1];
                            const query = new URLSearchParams();
                            if (!manage && !selectedClass) query.set('summary', '1');
                            if (selectedClass) query.set('classId', decodeURIComponent(selectedClass));
                            return await cache.current.read(actorKey + ':classroom:' + query.toString(),
                                ['classes', 'class_students', 'class_teachers', 'parent_student_links', 'summatives', 'student_papers'], async () => {
                                    const response = await authFetch('/api/classroom-data?' + query.toString());
                                    const result = await response.json();
                                    if (!response.ok) throw new Error(result.error || 'Classroom data could not be loaded.');
                                    return result;
                                });
                        } catch (error) { failures.push({ table:'classroom', message:error.message }); return {summatives:[],studentPapers:[]}; }
                    })(),
                ]);
                const summatives = protectedData.summatives || [], papers = protectedData.studentPapers || [];
                const members = new Map(), assignments = new Map(), submissions = new Map();
                for (const row of students) {
                    if (!members.has(row.class_id)) members.set(row.class_id, []);
                    members.get(row.class_id).push({ userId: row.user_id, name: row.name, joinedAt: row.joined_at });
                }
                for (const row of papers) {
                    if (!submissions.has(row.summative_id)) submissions.set(row.summative_id, {});
                    submissions.get(row.summative_id)[row.student_id] = { ...camel(row), ...row,
                        isAIExamSubmission: row.is_ai_submission, grading_results: row.grading_results };
                }
                for (const row of summatives) {
                    if (!assignments.has(row.class_id)) assignments.set(row.class_id, []);
                    assignments.get(row.class_id).push({ ...row, ...camel(row), isAIExam: row.is_ai_exam,
                        studentPapers: submissions.get(row.id) || {} });
                }
                assign(setClasses, rows, row => ({ ...camel(row), students: members.get(row.id) || [], teachers: (protectedData.teachers || []).filter(member => member.class_id === row.id).map(camel), summatives: assignments.get(row.id) || [] }));
            })());
            if (wantStudySessions) tasks.push(read('study_sessions', q => q.eq('user_id', user.id).order('created_at', { ascending: false })).then(rows => assign(setStudySessions, rows)));
            if (wantMistakes) tasks.push(read('mistake_logs', q => q.eq('user_id', user.id).order('created_at', { ascending: false })).then(rows => assign(setMistakeLogs, rows)));
            if (wantExams) tasks.push(read('exams', q => (admin ? q : q.eq('user_id', user.id)).order('created_at', { ascending: false })).then(rows => assign(setExams, rows)));
            if (manage || pathname === '/bin') tasks.push(read('bin', q => q.eq('owner_id', user.id)).then(rows => assign(setBin, rows,
                row => ({ ...row.data, binId: row.id, id: row.id, originalId: row.data?.id, owner_id: row.owner_id, type: row.type, deletedAt: row.deleted_at }))));
            if (manage || pathname.startsWith('/university') || pathname === '/metrics') tasks.push(read('uni_journeys', q => q.eq('user_id', user.id)).then(rows => assign(setUniJourneys, rows)));
            if (manage) tasks.push(read('parent_student_links').then(rows => assign(setParentLinks, rows)));
            if (wantMessages) tasks.push((async () => {
                const [groups, members] = await Promise.all([
                    read('community_groups', q => q.select('id,owner_id,owner_name,name,description,is_private,created_at')), read('community_group_members'),
                ]);
                assign(setCommunityGroups, groups, row => ({ ...camel(row), members: members.filter(m => m.group_id === row.id).map(m => m.user_id) }));
                const messages = await read('messages', q => q.order('timestamp', { ascending: false }).limit(200));
                assign(setMessages, [...messages].reverse());
            })());
            if (manage) tasks.push((async () => {
                const [posts, comments] = await Promise.all([
                    read('uni_posts', q => q.order('created_at', { ascending: false }).limit(100)), read('post_comments'),
                ]);
                assign(setUniPosts, posts, row => ({ ...camel(row), likes: row.likes || [], tags: row.tags || [], comments: comments.filter(comment => comment.post_id === row.id).map(camel) }));
            })());
        }
        await Promise.all(tasks);
        if (!live()) return;
        setDataErrors(failures);
        setLoadedScope({ pathname, actorKey });
        setConnectionStatus(failures.length ? 'error' : 'connected');
        if (!failures.length) setLastSyncedAt(new Date().toISOString());
        setLoading(false);
    }, [user?.id, user?.role, permissionsFingerprint, authLoading, pathname]);
    useEffect(() => { loadAll(false); return () => { loadVersion.current += 1; }; }, [loadAll]);
    useEffect(() => {
        if (!user) return;
        const onFocus = () => { if (document.visibilityState === 'visible') loadAll(false, true); };
        const poll = () => { if (document.visibilityState === 'visible') loadAll(true, true); };
        window.addEventListener('focus', onFocus);
        document.addEventListener('visibilitychange', onFocus);
        const timer = setInterval(poll, 60000);
        return () => { window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onFocus); clearInterval(timer); };
    }, [user?.id, loadAll]);
    useEffect(() => {
        if (!user) return;
        let debounce;
        const changed = new Set();
        const refresh = table => {
            changed.add(table);
            cache.current.invalidate([table]);
            clearTimeout(debounce);
            debounce = setTimeout(() => {
                if (document.visibilityState === 'visible') {
                    const tables = [...changed]; changed.clear();
                    loadAll(true, true, tables);
                }
            }, 600);
        };
        const shared = ['system_settings', 'role_permissions', 'courses', 'course_subtopics', 'course_lectures', 'prep_subjects', 'prep_units', 'prep_materials', 'prep_questions', 'prep_flashcards', 'course_prep_subjects', 'classes', 'class_students', 'class_teachers', 'summatives', 'student_papers', 'parent_student_links'];
        if (pathname.startsWith('/messages') || user.role === 'admin' && pathname.startsWith('/admin')) shared.push('messages', 'community_groups', 'community_group_members');
        if (user.role === 'admin' && pathname.startsWith('/admin')) shared.push('uni_posts', 'post_comments');
        let channel = supabase.channel('focused-data-' + user.id);
        shared.forEach(table => { channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => refresh(table)); });
        ['user_courses', 'user_credits', 'uni_journeys'].forEach(table => { channel = channel.on('postgres_changes', { event: '*', schema: 'public', table, filter: 'user_id=eq.' + user.id }, () => refresh(table)); });
        channel.subscribe();
        return () => { clearTimeout(debounce); supabase.removeChannel(channel); };
    }, [user?.id, user?.role, pathname, loadAll]);

    const checked = async query => {
        const { data, error } = await query;
        if (error) throw new Error(error.message);
        return data;
    };

    // ─── CLASSES ──────────────────────────────────────────────────────────────
    const createClass = async (name, subject) => {
        if (!user || !['teacher', 'admin'].includes(user.role)) throw new Error('Teacher access is required.');
        if (!name?.trim()) throw new Error('Enter a class name.');
        const classId = uid('cls'), chatId = uid('group'), code = generateCode();
        const row = { id: classId, name: sanitize(name), subject: sanitize(subject || ''), teacher_id: user.id,
            teacher_name: user.firstName + ' ' + user.surname, code, group_chat_id: chatId };
        await checked(supabase.from('classes').insert(row));
        try {
            await checked(supabase.from('community_groups').insert({ id: chatId, owner_id: user.id, owner_name: row.teacher_name,
                name: row.name + ' (Class Group)', description: 'Resources and announcements for ' + row.name, is_private: true, password: code }));
            await checked(supabase.from('community_group_members').insert({ group_id: chatId, user_id: user.id }));
        } catch (error) {
            // A classroom remains usable even when the optional community stream fails.
            console.warn('Class community stream:', error.message);
        }
        await loadAll();
        return { id: classId, name: row.name, subject: row.subject, teacherId: user.id, teacherName: row.teacher_name,
            code, groupChatId: chatId, students: [], summatives: [] };
    };

    const joinClass = async (code) => {
        if (!user) return { success: false, error: 'Please sign in.' };
        const generation = actorGeneration.current;
        const { data, error } = await supabase.rpc('join_class_by_code', { class_code: code.trim().toUpperCase() });
        if (error) return { success: false, error: error.message };
        if (generation !== actorGeneration.current) return { success: false, error: 'Your account changed. Please try again.' };
        const classroom = Array.isArray(data) && data.length === 1 ? data[0] : data;
        const classId = typeof classroom === 'string' ? classroom : classroom?.id || classroom?.class_id;
        if (typeof classId !== 'string' || !classId || /[\s/\\?#]/.test(classId)) return { success: false, error: 'The classroom could not be opened. Refresh and try again.' };
        // Membership is already committed by the RPC. Opening its destination
        // must not wait for unrelated catalogs, messages or account history.
        const membership = ['classes', 'class_students', 'class_teachers', 'community_groups', 'community_group_members'];
        cache.current.invalidate(membership);
        return { success: true, classId };
    };

    const addClass_student = async (classId, studentUserId) => {
        if (!studentUserId) throw new Error('Select a registered student.');
        // The cloud transaction validates the account and enrolls it in both
        // the classroom and its private community, without partial writes.
        await checked(supabase.rpc('enroll_class_student', {
            target_class: classId,
            target_student: studentUserId,
        }));
        await loadAll();
    };

    const updateClassroom = async (classId, action, values = {}) => {
        const result = await apiRequest('/api/classroom-controls', { classId, action, ...values });
        if (!result?.success) throw new Error(result?.error || 'Classroom settings could not be saved.');
        if (['delete', 'leave'].includes(action)) {
            cache.current.invalidate(['classes', 'class_students', 'class_teachers', 'community_groups', 'community_group_members', 'messages']);
        } else await loadAll(true, true, ['classes', 'class_students', 'class_teachers', 'community_groups', 'community_group_members']);
        return result;
    };

    const removeStudent = async (classId, studentUserId) => {
        const cls = classes.find(c => c.id === classId);

        await checked(supabase.from('class_students').delete()
            .eq('class_id', classId)
            .eq('user_id', studentUserId));

        // Also remove from community group
        if (cls?.groupChatId) {
            await checked(supabase.from('community_group_members').delete()
                .eq('group_id', cls.groupChatId)
                .eq('user_id', studentUserId));
        }

        await loadAll();
    };

    const deleteClass = async (classId, confirmation) => updateClassroom(classId, 'delete', { confirmation });

    const restoreFromBin = async itemId => {
        const item = bin.find(row => row.id === itemId);
        if (!item) throw new Error('This item is no longer in the recycle bin.');
        const originalId = item.originalId;
        if (!originalId) throw new Error('This older archive has no original record ID. Contact an administrator before restoring it.');
        const native = (row, fields) => Object.fromEntries(fields.flatMap(key => {
            const camel = key.replace(/_([a-z])/g, (_,letter)=>letter.toUpperCase());
            const value = Object.hasOwn(row,key) ? row[key] : row[camel];
            return value === undefined ? [] : [[key,value]];
        }));
        if (item.type === 'class') {
            const classRow = {id:originalId,...native(item,['name','subject','teacher_id','teacher_name','code','group_chat_id','created_at'])};
            const existingClass = await checked(supabase.from('classes').select('id').eq('id',originalId).maybeSingle());
            // An UPSERT checks read access before the new class exists in the ownership lookup.
            // INSERT restores missing classes; UPDATE lets a partially restored archive be retried.
            await checked(existingClass
                ? supabase.from('classes').update(classRow).eq('id',originalId)
                : supabase.from('classes').insert(classRow));
            if (item.students?.length) await checked(supabase.from('class_students').upsert(item.students.map(student=>({class_id:originalId,user_id:student.userId,name:student.name,joined_at:student.joinedAt || new Date().toISOString()})),{onConflict:'class_id,user_id'}));
            for (const session of item.liveSessions || []) {
                const sessionRow = { ...native(session, ['id','title','description','meeting_url','starts_at','ends_at','status','created_at','updated_at']), class_id: originalId };
                const exists = await checked(supabase.from('class_sessions').select('id').eq('id', sessionRow.id).maybeSingle());
                await checked(exists ? supabase.from('class_sessions').update(sessionRow).eq('id',sessionRow.id).select('id').single() : supabase.from('class_sessions').insert(sessionRow).select('id').single());
            }
            for (const exam of item.summatives || []) {
                await checked(supabase.from('summatives').upsert({...native(exam,['id','name','total_marks','questions','mark_scheme','difficulty','results_visible','time_limit','available_from','available_until','timer_mode','results_mode','proctoring','curriculum','subject','language','exam_type','created_at']),class_id:originalId,is_ai_exam:exam.isAIExam ?? exam.is_ai_exam ?? false}));
                const papers=Object.entries(exam.studentPapers || {}).map(([studentId,paper])=>({...native(paper,['id','mark','total_marks','files','feedback','answers','started_at','submitted_at','uploaded_at','progress','violations','grading_results','question_marks','comments','is_ai_submission']),class_id:originalId,summative_id:exam.id,student_id:studentId}));
                if(papers.length)await checked(supabase.from('student_papers').upsert(papers,{onConflict:'summative_id,student_id'}));
            }
            if(item.groupChatId) {
                const existingGroup = await checked(supabase.from('community_groups').select('id').eq('id',item.groupChatId).maybeSingle());
                if (!existingGroup) await checked(supabase.from('community_groups').insert({id:item.groupChatId,owner_id:item.teacherId,owner_name:item.teacherName,name:item.name+' (Class Group)',description:'Classroom resources and announcements',is_private:true,password:item.code}));
                const ids=[item.teacherId,...(item.students || []).map(student=>student.userId).filter(id=>!id.startsWith('manual_'))];
                await checked(supabase.from('community_group_members').upsert(ids.map(userId=>({group_id:item.groupChatId,user_id:userId})),{onConflict:'group_id,user_id'}));
            }
        } else if(item.type === 'exam') {
            await checked(supabase.from('exams').upsert({id:originalId,user_id:user.id,...native(item,['title','subject','difficulty','total_marks','questions','mark_scheme','metadata','created_at'])}));
        } else {
            const tables={subject:['prep_subjects',['exam_type','name']],unit:['prep_units',['subject_id','name']],material:['prep_materials',['unit_id','title','type','url','content','sort_order']],question:['prep_questions',['unit_id','question','answer']],flashcard:['prep_flashcards',['unit_id','subject_id','front','back','user_id']]};
            const definition=tables[item.type];
            if(!definition)throw new Error('This archive type needs administrator review. It has been kept in the recycle bin.');
            await checked(supabase.from(definition[0]).upsert({id:originalId,...native(item,definition[1])}));
        }
        await checked(supabase.from('bin').delete().eq('id',itemId));
        await loadAll();
    };

    const permanentDelete = async (itemId) => {
        await checked(supabase.from('bin').delete().eq('id', itemId));
        await loadAll();
    };

    const getClass = (id) => classes.find(c => c.id === id);
    const getMyClasses = () => {
        if (!user) return [];
        return classes.filter(c =>
            c.teacherId === user.id ||
            c.teachers?.some(member => member.userId === user.id) ||
            c.students.some(s => s.userId === user.id)
        );
    };

    // ─── SUMMATIVES ───────────────────────────────────────────────────────────
     const addSummative = async (classId, name, totalMarks) => {
         const id = uid('sum');
        await checked(supabase.from('summatives').insert({
            id, class_id: classId, name,
            total_marks: parseInt(totalMarks) || 100,
            is_ai_exam: false,
            results_visible: true,
        }));
        await loadAll();
    };

    const assignExam = async (classId, exam) => {
        const cls = classes.find(c => c.id === classId);
        if (!canManageClassroom(cls, user)) throw new Error('You cannot assign an exam to this class.');
        const id = uid('sum');
        const total = (exam.questions || []).reduce((sum, q) => sum + Number(q.marks || 0), 0) || Number(exam.totalMarks || 100);
        const row = { id, class_id: classId, name: exam.title || 'Practice exam', total_marks: total,
            questions: exam.questions || [], mark_scheme: exam.markScheme || [], difficulty: exam.difficulty || 'medium',
            is_ai_exam: true, results_visible: false, time_limit: exam.timeLimit || null,
            curriculum: exam.curriculum || null, subject: exam.subject || cls.subject, language: exam.language || 'en',
            available_from: exam.availableFrom || null, available_until: exam.availableUntil || null,
            timer_mode: exam.timerMode || 'on_open', results_mode: exam.resultsMode || 'manual',
            proctoring: exam.proctoring || false, exam_type: exam.examType || 'online' };
        await checked(supabase.from('summatives').insert(row));
        await loadAll();
        return { success: true, id, summative: row };
    };

    const updateSummative = async (classId, summativeId, updates) => {
        const fields = { name: 'name', totalMarks: 'total_marks', resultsVisible: 'results_visible', questions: 'questions', markScheme: 'mark_scheme',
            timeLimit: 'time_limit', availableFrom: 'available_from', availableUntil: 'available_until', timerMode: 'timer_mode',
            resultsMode: 'results_mode', proctoring: 'proctoring', curriculum: 'curriculum', subject: 'subject', language: 'language', examType: 'exam_type' };
        const payload = Object.fromEntries(Object.entries(updates).filter(([key]) => fields[key]).map(([key, value]) => [fields[key], value]));
        await checked(supabase.from('summatives').update(payload).eq('id', summativeId).eq('class_id', classId).select('id').single());
        await loadAll();
        return { success: true };
    };

    const updateMarkScheme = async (classId, summativeId, markSchemeData) => {
        await checked(supabase.from('summatives').update({ mark_scheme: markSchemeData }).eq('id', summativeId));
        await loadAll();
    };

    const uploadStudentPaper = async (classId, summativeId, studentUserId, paperData) => {
        const assignment = classes.find(c => c.id === classId)?.summatives.find(s => s.id === summativeId);
        if (!assignment) throw new Error('Assignment not found.');
        const files = Array.isArray(paperData) ? paperData : paperData?.files || [];
        if (user?.role === 'student' && studentUserId === user.id) {
            await apiRequest('/api/classroom-submission', {classId,summativeId,action:'submit',files});
            await loadAll();
            return {success:true,mark:null,totalMarks:assignment.totalMarks,reviewRequired:true};
        }
        await checked(supabase.from('student_papers').upsert({ summative_id: summativeId, class_id: classId,
            student_id: studentUserId, files, submitted_at: new Date().toISOString(),
            feedback: null, total_marks: assignment.totalMarks }, { onConflict: 'summative_id,student_id' }));
        await loadAll();
        return { success: true, mark: null, totalMarks: assignment.totalMarks, reviewRequired: true };
    };

    const updateStudentMark = async (classId, summativeId, studentUserId, newMark) => {
        const cls = classes.find(c => c.id === classId);
        const sum = cls?.summatives.find(s => s.id === summativeId);
        const total = sum?.totalMarks || 100;
        const mark = Number(newMark);
        if (!Number.isFinite(mark) || mark < 0 || mark > total) throw new Error('Enter a mark between 0 and ' + total + '.');
        await checked(supabase.from('student_papers').upsert({
            summative_id: summativeId,
            class_id: classId,
            student_id: studentUserId,
            mark,
            total_marks: total,
            is_ai_submission: false,
            grading_results: null,
            feedback: 'Teacher reviewed score. Contact your teacher for detailed feedback.',
        }, { onConflict: 'summative_id,student_id' }));
        await loadAll();
    };

    const saveStudentPaper = async (classId, summativeId, updates, studentUserId = null) => {
        const targetUser = studentUserId || user?.id;
        if (!targetUser) return;
        if (user.role === 'student' && targetUser === user.id) {
            const result = await apiRequest('/api/classroom-submission', {classId,summativeId,
                action:updates.started_at ? 'start' : 'progress', ...(updates.answers ? {answers:updates.answers} : {}),
                ...(updates.violation_trigger ? {violation:{trigger:updates.violation_trigger}} : {})});
            await loadAll(); return result;
        }

        const { data: existing } = await supabase
            .from('student_papers')
            .select('*')
            .eq('summative_id', summativeId)
            .eq('student_id', targetUser)
            .single();

        const paperData = {
            summative_id: summativeId,
            class_id: classId,
            student_id: targetUser,
            ...(existing || {}),
            ...updates
        };

        if (updates.violation_trigger) {
            paperData.violations = [...(existing?.violations || []), {
                trigger: updates.violation_trigger,
                time: updates.violation_time
            }];
            delete paperData.violation_trigger;
            delete paperData.violation_time;
        }

        await checked(supabase.from('student_papers').upsert(paperData, { onConflict: 'summative_id,student_id' }));
        await loadAll();
    };

    const submitAIExam = async (classId, summativeId, answers, opts = {}) => {
        if (!user) throw new Error('Please sign in.');
        const assignment = classes.find(c => c.id === classId)?.summatives.find(s => s.id === summativeId);
        if (!assignment) throw new Error('Assignment not found.');
        await apiRequest('/api/classroom-submission', {classId,summativeId,action:'submit',answers});
        let grade = null, gradingError = null;
        try { grade = await apiRequest('/api/grade-paper', { classId, summativeId, studentAnswers: answers }); }
        catch (error) { gradingError = error.message; }
        // The grading endpoint persists trusted marks; students never write their own score.
        await loadAll();
        return { success: true, grading: grade, reviewRequired: !grade, gradingError };
    };

    // ─── MESSAGES ─────────────────────────────────────────────────────────────
    const attachmentMetadata = (attachments, ownerId = user.id) => {
        if (!Array.isArray(attachments) || attachments.length > 5) throw new Error('Attach up to five files.');
        return attachments.map(item => {
            if (item?.bucket !== 'attachments' || !item.path?.startsWith(ownerId + '/') || item.path.includes('..') || !item.name || !Number.isFinite(item.size) || item.size < 0 || item.size > 10 * 1024 * 1024) throw new Error('Attachments must belong to the message sender or post author. Upload the file again before sharing it.');
            return { bucket: 'attachments', path: item.path, name: item.name, type: item.type || 'application/octet-stream', size: item.size };
        });
    };
    const sendMessage = async (toUserId, text, attachments = []) => {
        if (!user) throw new Error('Please sign in.');
        const clean = sanitize(text);
        const files = attachmentMetadata(attachments);
        if (!toUserId || (!clean.trim() && !files.length)) throw new Error('Write a message or attach a file.');
        const id = uid('msg');
        const now = new Date().toISOString();
        const generation = actorGeneration.current;
        const isGroup = communityGroups.some(group => group.id === toUserId) || classes.some(cls => cls.groupChatId === toUserId);

        const newMsg = {
            id,
            fromId: user.id,
            fromName: `${user.firstName} ${user.surname}`,
            fromAvatar: user.avatar,
            toId: toUserId,
            text: clean,
            isGroup,
            edited: false,
            read: false,
            timestamp: now,
            attachments: files,
            pending: true,
        };

        // Optimistic update - instant UI response
        setMessages(prev => [...prev, newMsg]);

        try { await checked(supabase.from('messages').insert({
            id,
            from_id: user.id,
            from_name: `${user.firstName} ${user.surname}`,
            from_avatar: user.avatar,
            to_id: toUserId,
            text: clean,
            is_group: isGroup,
            read: false,
            timestamp: now,
            attachments: files,
        })); } catch (error) { if (generation === actorGeneration.current) setMessages(prev => prev.filter(message => message.id !== id)); throw error; }
        cache.current.invalidate(['messages']);
        if (generation === actorGeneration.current) setMessages(prev => prev.map(message => message.id === id ? { ...message, pending: false } : message));
        return { success: true, id };
    };

    const editMessage = async (msgId, newText) => {
        if (!user) throw new Error('Please sign in.');
        const clean = sanitize(newText);
        const previous = messages.find(message => message.id === msgId && message.fromId === user.id);
        if (!previous || !clean.trim() && !previous.attachments?.length) throw new Error('Choose your message and enter text or keep its attachment.');
        const generation = actorGeneration.current, operation = uid('edit');
        setMessages(rows => rows.map(message => message.id === msgId ? { ...message, text: clean, edited: true, pendingOperation: operation } : message));
        try {
            await checked(supabase.from('messages').update({ text: clean, edited: true }).eq('id', msgId).eq('from_id', user.id).select('id').single());
            cache.current.invalidate(['messages']);
            if (generation === actorGeneration.current) setMessages(rows => rows.map(message => message.pendingOperation === operation ? { ...message, pendingOperation: null } : message));
        } catch (error) {
            if (generation === actorGeneration.current) setMessages(rows => rows.map(message => message.pendingOperation === operation ? previous : message));
            throw error;
        }
    };

    const deleteMessage = async (msgId) => {
        if (!user) throw new Error('Please sign in.');
        const previous = messages.find(message => message.id === msgId && message.fromId === user.id);
        if (!previous) throw new Error('Only your own messages can be deleted.');
        const generation = actorGeneration.current;
        setMessages(rows => rows.filter(message => message.id !== msgId));
        try {
            await checked(supabase.from('messages').delete().eq('id', msgId).eq('from_id', user.id).select('id').single());
            cache.current.invalidate(['messages']);
        } catch (error) {
            if (generation === actorGeneration.current) setMessages(rows => rows.some(message => message.id === msgId) ? rows : [...rows, previous].sort((first, second) => new Date(first.timestamp) - new Date(second.timestamp)));
            throw error;
        }
    };

    const getConversations = () => {
        if (!user) return [];
        const direct = messages.filter(m => !m.isGroup && (m.fromId === user.id || m.toId === user.id));
        const convMap = {};

        // Group chats (classes)
        getMyClasses().forEach(c => {
            if (c.groupChatId) {
                const groupMsgs = messages.filter(m => m.toId === c.groupChatId);
                const lastMsg = groupMsgs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || {
                    text: 'Group created', timestamp: c.createdAt, fromName: 'System'
                };
                convMap[c.groupChatId] = {
                    userId: c.groupChatId, name: `${c.name} (Class)`,
                    lastMessage: lastMsg, avatar: '🏫', isGroup: true
                };
            }
        });

        // Direct messages
        direct.forEach(m => {
            const otherId = m.fromId === user.id ? m.toId : m.fromId;
            const otherName = m.fromId === user.id ? '' : m.fromName;
            if (!convMap[otherId] || new Date(m.timestamp) > new Date(convMap[otherId].lastMessage.timestamp)) {
                convMap[otherId] = { userId: otherId, name: otherName || convMap[otherId]?.name || 'User', lastMessage: m };
            }
        });
        return Object.values(convMap).sort((a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp));
    };

    const getConversation = (chatId) => {
        if (!user) return [];
        if (chatId.startsWith('group_')) {
            return messages.filter(m => m.toId === chatId).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        }
        return messages
            .filter(m => !m.isGroup && ((m.fromId === user.id && m.toId === chatId) || (m.fromId === chatId && m.toId === user.id)))
            .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    };

    // ─── UNI POSTS ────────────────────────────────────────────────────────────
    const createUniPost = async (postData) => {
        if (!user) throw new Error('Please sign in.');
        const id = uid('post');
        await checked(supabase.from('uni_posts').insert({
            id,
            author_id: user.id,
            author_name: `${user.firstName} ${user.surname}`,
            author_avatar: user.avatar,
            group_id: postData.groupId || null,
            title: postData.title || null,
            content: postData.content || postData.text || '',
            tags: postData.tags || [],
            likes: [],
            type: postData.type || 'discussion',
            edu_level: postData.eduLevel || null,
            university: postData.university || null,
            status: postData.status || null,
            attachments: attachmentMetadata(postData.attachments || []),
        }));
        await loadAll();
    };

    const likePost = async postId => {
        if (!user) return;
        await checked(supabase.rpc('like_post', { target_post: postId }));
        await loadAll();
    };

    const commentOnPost = async (postId, text) => {
        if (!user) return;
        const id = uid('cmt');
        const now = new Date().toISOString();
        const newComment = {
            id,
            authorId: user.id,
            authorName: `${user.firstName} ${user.surname}`,
            authorAvatar: user.avatar,
            text,
            edited: false,
            createdAt: now,
        };

        await checked(supabase.from('post_comments').insert({
            id,
            post_id: postId,
            author_id: user.id,
            author_name: `${user.firstName} ${user.surname}`,
            author_avatar: user.avatar,
            text,
        }));
        setUniPosts(prev => prev.map(p => p.id === postId ? {...p,comments:[...(p.comments || []),newComment]} : p));
    };

    const deletePost = async (postId) => {
         if (!user) return;
         const post = uniPosts.find(p => p.id === postId);
         if (!post) return;
         if (post.authorId !== user.id && user.role !== 'admin') return;

         // Optimistic update
         setUniPosts(prev => prev.filter(p => p.id !== postId));
         await checked(supabase.from('uni_posts').delete().eq('id', postId));
    };

    const editPost = async (postId, updates) => {
        if (!user) throw new Error('Please sign in.');
        const fields = {title:'title',content:'content',tags:'tags',type:'type',eduLevel:'edu_level',edu_level:'edu_level',university:'university',status:'status'};
        const payload = Object.fromEntries(Object.entries(updates).filter(([key])=>fields[key]).map(([key,value])=>[fields[key],value]));
        if ('attachments' in updates) payload.attachments = attachmentMetadata(updates.attachments, uniPosts.find(post => post.id === postId)?.authorId || user.id);
        await checked(supabase.from('uni_posts').update({...payload,edited:true}).eq('id',postId).select('id').single());
        await loadAll(true,true);
    };

    const editComment = async (postId, commentId, newText) => {
        if (!user) return;
        setUniPosts(prev => prev.map(p => p.id === postId ? {
            ...p,
            comments: (p.comments || []).map(c => c.id === commentId ? { ...c, text: newText, edited: true } : c)
        } : p));
        await checked(supabase.from('post_comments').update({ text: newText, edited: true }).eq('id', commentId));
    };

    const deleteComment = async (postId, commentId) => {
        if (!user) return;
        setUniPosts(prev => prev.map(p => p.id === postId ? {
            ...p,
            comments: (p.comments || []).filter(c => c.id !== commentId)
        } : p));
        await checked(supabase.from('post_comments').delete().eq('id', commentId));
    };

    // ─── COMMUNITY GROUPS ─────────────────────────────────────────────────────
    const createCommunityGroup = async (groupData) => {
        throw new Error('Request a public group from the Community page. An administrator will review it.');
    };

    const joinCommunityGroup = async (groupId, password = '') => {
        if (!user) return { success: false, error: 'Please sign in.' };
        const { data, error } = await supabase.rpc('join_community_group', { target_group: groupId, group_password: password });
        if (error) return { success: false, error: error.message };
        if (data === false) return { success: false, error: 'Group or invitation code is incorrect.' };
        await loadAll(); return { success: true };
    };

    const leaveCommunityGroup = async (groupId) => {
        if (!user) return;
        await checked(supabase.from('community_group_members').delete().eq('group_id', groupId).eq('user_id', user.id));
        await loadAll();
    };

    const deleteCommunityGroup = async (groupId) => {
        if (!user) return;
        // Verify ownership via DB (not stale state)
        const { data: group } = await supabase.from('community_groups').select('owner_id').eq('id', groupId).single();
        if (group?.owner_id !== user.id && user.role !== 'admin') return;
        await checked(supabase.from('community_groups').delete().eq('id', groupId));
        await loadAll();
    };

    // ─── PREP MANAGEMENT ──────────────────────────────────────────────────────
    const addPrepSubject = async (examType, name) => {
        const item = { id: uid('sub'), exam_type: examType, name };
        await checked(supabase.from('prep_subjects').insert(item));
        await loadAll();
    };

    const addPrepUnit = async (subjectId, name) => {
        await checked(supabase.from('prep_units').insert({ id: uid('unit'), subject_id: subjectId, name }));
        await loadAll();
    };

    const addPrepMaterial = async (data) => {
        let finalUrl = data.url;
        if (data.file) {
            finalUrl = await uploadFile('prep_materials', data.unitId, data.file);
        }
        await checked(supabase.from('prep_materials').insert({ id: uid('mat'), unit_id: data.unitId, title: data.title, type: data.type, url: finalUrl }));
        await loadAll();
    };

    const addPrepQuestion = async (data) => {
        await checked(supabase.from('prep_questions').insert({ id: uid('q'), unit_id: data.unitId, question: data.question, answer: data.answer }));
        await loadAll();
    };

    const addPrepFlashcard = async (data) => {
        if (!user) throw new Error('Sign in to create a flashcard.');
        const generation = actorGeneration.current;
        const row = { id: uid('fc'), unit_id: data.unitId || null, subject_id: data.subjectId || null, front: data.front, back: data.back, user_id: user.id };
        await checked(supabase.from('prep_flashcards').insert(row));
        cache.current.invalidate(['prep_flashcards']);
        if (generation === actorGeneration.current) setPrepFlashcards(rows => [...rows, { id: row.id, unitId: row.unit_id, subjectId: row.subject_id, front: row.front, back: row.back, userId: row.user_id }]);
    };

    const ratePrepFlashcard = async (cardId, status) => {
        if (!user || !['new', 'notSure', 'good', 'mastered'].includes(status)) throw new Error('Select a valid flashcard rating.');
        const card = prepFlashcards.find(item => item.id === cardId && (!item.userId || item.userId === user.id));
        if (!card) throw new Error('This flashcard is unavailable. Refresh your deck.');
        const generation = actorGeneration.current, updatedAt = new Date().toISOString();
        await checked(supabase.from('flashcard_progress').upsert({ user_id: user.id, flashcard_id: cardId, status, updated_at: updatedAt }, { onConflict: 'user_id,flashcard_id' }).select().single());
        cache.current.invalidate(['flashcard_progress']);
        if (generation === actorGeneration.current) setFlashcardProgress(rows => [...rows.filter(item => item.flashcardId !== cardId), { userId: user.id, flashcardId: cardId, status, updatedAt }]);
    };

    const resetFlashcardProgress = async cardIds => {
        if (!user) throw new Error('Sign in to reset your flashcards.');
        const allowedIds = new Set(prepFlashcards.map(card => card.id));
        const selectedIds = [...new Set(Array.isArray(cardIds) ? cardIds : [...allowedIds])];
        if (!selectedIds.length) return;
        if (selectedIds.length > 5000 || selectedIds.some(id => !allowedIds.has(id))) throw new Error('Choose cards from your available decks.');
        const generation = actorGeneration.current;
        for (let index = 0; index < selectedIds.length; index += 100) {
            await checked(supabase.from('flashcard_progress').delete().eq('user_id', user.id).in('flashcard_id', selectedIds.slice(index, index + 100)));
        }
        cache.current.invalidate(['flashcard_progress']);
        const selected = new Set(selectedIds);
        if (generation === actorGeneration.current) setFlashcardProgress(rows => rows.filter(item => !selected.has(item.flashcardId)));
    };

const deletePrepItem = async (type, id) => {
     const tableMap = {
         subject: 'prep_subjects',
         unit: 'prep_units',
         material: 'prep_materials',
         question: 'prep_questions',
         flashcard: 'prep_flashcards',
     };
     const table = tableMap[type];
     if (!table) return;
// Only admin or owner can delete
     if (user?.role !== 'admin') return;

     // Find existing data for soft delete
     let existingData = null;
     if (type === 'subject') existingData = prepSubjects.find(s => s.id === id);
     else if (type === 'unit') existingData = prepUnits.find(u => u.id === id);
     else if (type === 'material') existingData = prepMaterials.find(m => m.id === id);
     else if (type === 'question') existingData = prepQuestions.find(q => q.id === id);
     else if (type === 'flashcard') existingData = prepFlashcards.find(f => f.id === id);

     if (existingData) {
         await checked(supabase.from('bin').insert({ id: uid('bin'), owner_id: user.id, type: type, data: existingData }));
     }

     await checked(supabase.from(table).delete().eq('id', id));
     await loadAll();
 };

    const bulkAddUniversities = async (newUnis) => {
        const rows = newUnis.map(u => ({ ...u, id: uid('uni') }));
        await checked(supabase.from('universities').upsert(rows));
        await loadAll();
    };

    const bulkAddPrepQuestions = async (unitId, newQuestions) => {
        const rows = newQuestions.map(q => ({ ...q, id: uid('q'), unit_id: unitId }));
        await checked(supabase.from('prep_questions').insert(rows));
        await loadAll();
    };

    // ─── ADMIN UPDATE ─────────────────────────────────────────────────────────
    const adminUpdate = async (type, id, updates, isDelete = false, options = {}) => {
        if (user?.role !== 'admin') throw new Error('Administrator access is required.');
        const table = adminTable(type);
        if (table === 'classes' && isDelete) {
            await updateClassroom(id, 'delete', { confirmation: options.confirmation });
            await loadAll(true, true);
            return { id };
        }
        if (['class_sessions', 'university_facts'].includes(table) && !isDelete) updates = { ...updates, updated_at: new Date().toISOString() };
        const key = table === 'system_settings' ? 'key' : 'id';
        if (table === 'system_settings' && /^(api_|secret|token|password)/i.test(String(id))) throw new Error('API credentials are managed on the server.');
        let query = (isDelete ? supabase.from(table).delete() : supabase.from(table).update(updates)).eq(key, id);
        if (options.expectedUpdatedAt) query = query.eq('updated_at', options.expectedUpdatedAt);
        const rows = await checked(query.select('*'));
        if (!rows?.length) throw new Error(options.expectedUpdatedAt ? 'This record changed while you were editing. Refresh and try again.' : 'Record not found or you do not have permission to edit it.');
        await loadAll(); return rows[0];
    };
    const adminTable = type => {
        const aliases = { class: 'classes', post: 'uni_posts', university: 'universities', question: 'prep_questions' };
        const table = aliases[type] || type;
        if (!['courses','course_subtopics','course_lectures','prep_subjects','prep_units','prep_materials','prep_questions','prep_flashcards',
            'universities','university_facts','classes','class_sessions','summatives','exams','uni_posts','system_settings','role_permissions','parent_student_links'].includes(table)) throw new Error('Unsupported content type.');
        return table;
    };
    const adminCreate = async (type, payload) => {
        if (user?.role !== 'admin') throw new Error('Administrator access is required.');
        const table = adminTable(type);
        const rows = (Array.isArray(payload) ? payload : [payload]).map(row => {
            if (table === 'system_settings' && /^(api_|secret|token|password)/i.test(row.key)) throw new Error('API credentials are managed on the server.');
            if (table === 'courses' && !row.code) row = { ...row, code: generateCode() };
            return ['system_settings','role_permissions'].includes(table) ? row : {
                id: ['courses','course_subtopics','course_lectures','parent_student_links'].includes(table) ? crypto.randomUUID() : uid(table), ...row };
        });
        if (!rows.length || rows.length > 500) throw new Error('Import between 1 and 500 records at a time.');
        const saved = await checked(supabase.from(table).insert(rows).select('*'));
        await loadAll(); return Array.isArray(payload) ? saved : saved[0];
    };

     // ─── EXAMS ────────────────────────────────────────────────────────────────
    const saveExam = async exam => {
        if (!user) throw new Error('Please sign in.');
        const questions = exam.questions || [], markScheme = exam.markScheme || [];
        if (!questions.length || questions.length > MAX_QUESTIONS) throw new Error('An exam must contain 1 to ' + MAX_QUESTIONS + ' questions.');
        if (exam.curriculum && !ALLOWED_CURRICULA.has(exam.curriculum)) throw new Error('Choose a supported curriculum.');
        if (exam.difficulty && !ALLOWED_DIFFICULTIES.has(exam.difficulty)) throw new Error('Choose a valid difficulty.');
        const id = uid('exm');
        const row = { id, user_id: user.id, title: exam.title || 'Practice exam', subject: exam.subject || exam.metadata?.subject || 'General',
            difficulty: exam.difficulty || exam.metadata?.difficulty || 'medium',
            total_marks: questions.reduce((sum, q) => sum + Number(q.marks || 0), 0), questions, mark_scheme: markScheme,
            metadata: exam.metadata || {curriculum:exam.curriculum || 'Other',language:exam.language || 'en'} };
        await checked(supabase.from('exams').insert(row));
        await loadAll();
        return { success: true, id, exam: { ...exam, id } };
    };

    const deleteExam = async (examId) => {
        const exam = exams.find(e => e.id === examId);
        if (exam) {
            await checked(supabase.from('bin').insert({ id: uid('bin'), owner_id: user.id, type: 'exam', data: exam }));
        }
        await checked(supabase.from('exams').delete().eq('id', examId));
        await loadAll();
    };

    // ─── COURSES ──────────────────────────────────────────────────────────────
    const addCourse = async (title, description) => {
        const { error } = await supabase.from('courses').insert({ id: crypto.randomUUID(), code: generateCode(), name: title, description });
        if (error) throw new Error(`Failed to add course: ${error.message}`);
        await loadAll();
    };
    const addCourseSubtopic = async (courseId, title, ord = 0) => {
        const { error } = await supabase.from('course_subtopics').insert({ id: crypto.randomUUID(), course_id: courseId, title, ord });
        if (error) throw new Error(`Failed to add subtopic: ${error.message}`);
        await loadAll();
    };
    const addCourseLecture = async (subtopicId, title, videoUrl, content, ord = 0, file = null) => {
        let finalContent = content;
        if (file) {
            const fileUrl = await uploadFile('course_materials', subtopicId, file);
            if (fileUrl) finalContent = fileUrl;
        }
        const { error } = await supabase.from('course_lectures').insert({ id: crypto.randomUUID(), subtopic_id: subtopicId, title, video_url: videoUrl, content: finalContent, ord });
        if (error) throw new Error(`Failed to add lecture: ${error.message}`);
        await loadAll();
    };
    const deleteCourseItem = async (type, id) => {
        if (!user || user.role !== 'admin') return;
        const tableMap = { course: 'courses', subtopic: 'course_subtopics', lecture: 'course_lectures' };
        const { error } = await supabase.from(tableMap[type]).delete().eq('id', id);
        if (error) throw new Error(`Failed to delete ${type}: ${error.message}`);
        await loadAll();
    };

    const enrollCourse = async courseId => {
        if (!user) return {success:false,error:'Please sign in.'};
        const savingActor = actor.current, savingGeneration = actorGeneration.current;
        const mine = userCourses.filter(row => row.userId === user.id);
        if (mine.some(row => row.courseId === courseId)) return {success:false,error:'You are already enrolled in this course.'};
        // The database checks active memberships and serializes concurrent joins.
        // Existing enrollments are preserved; a stale browser cannot grant access.
        await checked(supabase.from('user_courses').insert({user_id:user.id,course_id:courseId}));
        if (actor.current !== savingActor || actorGeneration.current !== savingGeneration) return {success:true,stale:true};
        await loadAll();return {success:true};
    };

    const dropCourse = async (courseId) => {
        if (!user) return;
        const savingActor = actor.current, savingGeneration = actorGeneration.current;
        await checked(supabase.from('user_courses').delete().eq('user_id', user.id).eq('course_id', courseId));
        if (actor.current !== savingActor || actorGeneration.current !== savingGeneration) return {success:true,stale:true};
        await loadAll();
    };

    const updateCourseProgress = async (courseId, progress, completedLectures) => {
        if (!user) return;
        const savingActor = actor.current, savingGeneration = actorGeneration.current;
        const payload = { progress: Math.max(0, Math.min(100, Math.round(progress))) };
        if (completedLectures) payload.completed_lectures = completedLectures;
        await checked(supabase.from('user_courses').update(payload).eq('user_id', user.id).eq('course_id', courseId).select('course_id').single());
        if (actor.current !== savingActor || actorGeneration.current !== savingGeneration) return {success:true,stale:true};
        await loadAll();
    };

    // ─── AI CREDITS (Server-Enforced via Edge Function) ──────────────────────
    // Calls /api/ai-credit → Supabase Edge Function for atomic, bypass-proof deduction.
    // Falls back gracefully to client-side if Edge Function is not deployed yet.
    const useCredit = async (amount = 1) => {
        // Each AI endpoint deducts credits atomically after validating the request.
        // This preflight only checks availability, avoiding double charging.
        if (!user) return { success: false, error: 'Please sign in.' };
        if (user.isPremium || user.role === 'admin') return { success: true };
        const credits = userCredits.find(c => c.userId === user.id)?.credits ?? 30;
        return credits >= amount ? { success: true } : { success: false, error: 'Insufficient AI credits. Please contact an administrator.' };
    };

    // ─── ROLE PERMISSIONS ─────────────────────────────────────────────────────
    const updateRolePermission = async (role, featureKey, enabled) => {
        if (!user || user.role !== 'admin') return;
        await checked(supabase.from('role_permissions')
            .upsert({ role, feature_key: featureKey, enabled, updated_at: new Date().toISOString() }, { onConflict: 'role,feature_key' }));
        await loadAll();
    };

// ─── SYSTEM SETTINGS ──────────────────────────────────────────────────────
    const updateSystemSetting = async (key, value) => {
        if (user?.role !== 'admin') throw new Error('Administrator access is required.');
        if (/^(api_|secret|token|password)/i.test(key)) throw new Error('API credentials are managed on the server.');
        await checked(supabase.from('system_settings').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' }));
        await loadAll();
    };

    // ─── PROMOCODES ───────────────────────────────────────────────────────────
    const redeemPromocode = async code => {
        try { const result = await apiRequest('/api/redeem-promo', { code: code.trim().toUpperCase() }); await loadAll(); return result; }
        catch (error) { return { success: false, error: error.message }; }
    };

    // ─── UNI JOURNEYS ─────────────────────────────────────────────────────────
    const saveUniJourney = async (journeyData) => {
        if (!user) return { success: false, error: 'Sign in to save your university plan.' };
        const savingActor = actor.current;
        const savingGeneration = actorGeneration.current;
        const payload = universityJourneyPayload(journeyData, user.id);
        const { data, error } = await supabase.from('uni_journeys').upsert(payload, { onConflict: 'user_id' }).select().single();
        if (error) {
            return { success: false, error: error.message };
        }
        if (!data || data.user_id !== user.id) return { success: false, error: 'The saved university plan could not be confirmed.' };
        const saved = Object.fromEntries(Object.entries(data).map(([key, value]) => [key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
        if (actor.current !== savingActor || actorGeneration.current !== savingGeneration) return { success: true, journey: saved };
        setUniJourneys(rows => [...rows.filter(row => row.userId !== user.id), saved]);
        cache.current.delete(savingActor + ':uni_journeys');
        // The upsert is confirmed above. An unrelated read failure must not turn
        // a committed save into a failure and invite a duplicate retry.
        try { await loadAll(true, true); }
        catch { return { success: true, journey: saved, warning: 'Your plan was saved. Some workspace data could not be refreshed.' }; }
        return { success: true, journey: saved };
    };

    // ─── PROGRESS & METRICS ───────────────────────────────────────────────────
    const addStudySession = async (data) => {
        if (!user) throw new Error('Sign in to save your study activity.');
        const generation = actorGeneration.current;
        const saved = await checked(supabase.from('study_sessions').insert({
                user_id: user.id,
                type: data.type || 'general',
                minutes: data.minutes || 0,
                questions_count: data.questionsCount || 0,
                notes: data.notes || [],
            }).select().single());
        cache.current.invalidate(['study_sessions']);
        if (saved && generation === actorGeneration.current) {
            const row = Object.fromEntries(Object.entries(saved).map(([key, value]) => [key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase()), value]));
            setStudySessions(rows => [...rows.filter(session => session.id !== row.id), row]);
        }
        return saved;
    };

    const mistakePayload = data => {
        const fields = {
            question: String(data?.question || '').trim(),
            your_answer: String(data?.yourAnswer || '').trim(),
            correct_answer: String(data?.correctAnswer || '').trim(),
            category: String(data?.category || 'General').trim() || 'General',
            subject: String(data?.subject || 'General').trim() || 'General',
        };
        if (!fields.question || !fields.correct_answer) throw new Error('Add the question and a correction before saving.');
        if (fields.subject.length > 100 || fields.category.length > 160) throw new Error('Keep the subject under 100 characters and the topic under 160 characters.');
        if ([fields.question, fields.your_answer, fields.correct_answer].some(value => value.length > 5000)) throw new Error('Keep each question or answer under 5,000 characters.');
        return fields;
    };

    const addMistake = async data => {
        if (!user) throw new Error('Sign in to save your mistakes.');
        const saved = await checked(supabase.from('mistake_logs').insert({user_id:user.id,...mistakePayload(data)}).select().single());
        await loadAll(true, true);
        return saved;
    };

    const updateMistake = async (mistakeId, data) => {
        if (!user) throw new Error('Sign in to edit your mistakes.');
        const saved = await checked(supabase.from('mistake_logs').update(mistakePayload(data)).eq('id',mistakeId).eq('user_id',user.id).select().single());
        await loadAll(true, true);
        return saved;
    };

    const deleteMistake = async mistakeId => {
        if (!user) throw new Error('Sign in to delete your mistakes.');
        await checked(supabase.from('mistake_logs').delete().eq('id',mistakeId).eq('user_id',user.id).select('id').single());
        await loadAll(true, true);
    };

// ─── REFRESH ALL ──────────────────────────────────────────────────────────
     const refreshAll = () => loadAll();

     const contextValue = useMemo(() => ({
          // Core data
          classes, setClasses,
          classSessions,
          messages, setMessages,
          uniPosts, setUniPosts,
          communityGroups, setCommunityGroups,
          prepMaterials, setPrepMaterials,
          prepQuestions, setPrepQuestions,
          prepSubjects, setPrepSubjects,
          prepUnits, setPrepUnits,
          prepFlashcards, setPrepFlashcards,
          coursePrepSubjects,
          flashcardProgress,
          universities, setUniversities,
          universityFacts,
          bin, setBin,
          exams, setExams,
          studySessions, setStudySessions,
          mistakeLogs, setMistakeLogs,
          loading, setLoading, dataReady,
          // Upload
          uploadFile,
          // Courses
          courses, setCourses,
          courseSubtopics, setCourseSubtopics,
          courseLectures, setCourseLectures,
          userCourses, setUserCourses,
          userCredits, setUserCredits,
          rolePermissions, setRolePermissions,
          systemSettings, setSystemSettings,
          uniJourneys, setUniJourneys,
          parentLinks,
          // Loading
          refreshAll, refreshData: refreshAll, connectionStatus, dataErrors, lastSyncedAt,
          // Classes
          createClass, joinClass, addClass_student, removeStudent, deleteClass, updateClassroom, restoreFromBin, permanentDelete, getClass, getMyClasses,
          // Summatives
          addSummative, assignExam, updateSummative, updateMarkScheme, uploadStudentPaper, updateStudentMark, saveStudentPaper, submitAIExam,
          // Messages
          sendMessage, editMessage, deleteMessage, getConversations, getConversation,
          // Uni Posts
          createUniPost, likePost, commentOnPost, deletePost, editPost, editComment, deleteComment,
          // Community Groups
          createCommunityGroup, joinCommunityGroup, leaveCommunityGroup, deleteCommunityGroup,
          // Prep Management
          addPrepSubject, addPrepUnit, addPrepMaterial, addPrepQuestion, addPrepFlashcard, ratePrepFlashcard, resetFlashcardProgress, deletePrepItem,
          bulkAddUniversities, bulkAddPrepQuestions,
          // Admin Update
          adminCreate, adminUpdate,
          // Exams
          saveExam, deleteExam,
          // Courses
          addCourse, addCourseSubtopic, addCourseLecture, deleteCourseItem, enrollCourse, dropCourse, updateCourseProgress,
          // AI Credits
          useCredit,
          // Role Permissions
          updateRolePermission,
          // System Settings
          updateSystemSetting,
          // Promocodes
          redeemPromocode,
          // Uni Journeys
          saveUniJourney,
          // Tracking
          addStudySession, addMistake, updateMistake, deleteMistake,
     }), [
          user, loadAll, connectionStatus, dataErrors, lastSyncedAt, classes, classSessions, messages, uniPosts, communityGroups,
          prepMaterials, prepQuestions, prepSubjects, prepUnits, prepFlashcards, flashcardProgress,
          universities, universityFacts, bin, exams, studySessions, mistakeLogs, loading, dataReady,
          courses, courseSubtopics, courseLectures, userCourses, userCredits,
          rolePermissions, systemSettings, uniJourneys, parentLinks,
     ]);

     return (
       <DataContext.Provider value={contextValue}>
         {children}
       </DataContext.Provider>
     );
}

export function useData() {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within DataProvider');
    return context;
}
