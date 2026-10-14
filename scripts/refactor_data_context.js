const fs = require('fs');
const path = require('path');

const targetPath = path.join('l:', 'FocusED(One and Only)', 'app', 'contexts', 'DataContext.js');
let content = fs.readFileSync(targetPath, 'utf8');

const startMarker = 'const loadAll = useCallback(async () => {';
const endMarker = 'useEffect(() => { loadAll(); }, [loadAll]);';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker);

if (startIndex === -1 || endIndex === -1) {
    console.error('Could not find markers');
    process.exit(1);
}

const newLoadAll = `const loadAll = useCallback(async () => {
        let backgroundTimer = null;

        // Public data
        const publicPromises = [
            supabase.from('universities').select('*').order('rank', { ascending: true }),
            supabase.from('courses').select('id, title, description'),
            supabase.from('course_subtopics').select('id, course_id, title, ord').order('ord', { ascending: true }),
            supabase.from('course_lectures').select('id, subtopic_id, title, video_url, content, ord').order('ord', { ascending: true }),
            supabase.from('prep_subjects').select('id, exam_type, name'),
            supabase.from('prep_units').select('id, subject_id, name'),
            supabase.from('prep_materials').select('id, unit_id, title, type, url'),
            supabase.from('prep_questions').select('id, unit_id, question, answer'),
            supabase.from('prep_flashcards').select('id, unit_id, subject_id, front, back'),
            supabase.from('system_settings').select('*'),
        ];
        
        let userPromises = [];
        let myClassIds = [];
        let classQuery = supabase.from('classes').select('id, name, subject, teacher_id, teacher_name, code, created_at, group_chat_id');

        if (user) {
            const { data: myStudentClasses } = await supabase.from('class_students').select('class_id').eq('user_id', user.id);
            if (myStudentClasses) myClassIds = myStudentClasses.map(c => c.class_id);

            if (user.role === 'teacher' || user.role === 'admin') {
                if (myClassIds.length > 0) {
                    classQuery = classQuery.or(\`teacher_id.eq.\${user.id},id.in.(\${myClassIds.join(',')})\`);
                } else {
                    classQuery = classQuery.eq('teacher_id', user.id);
                }
            } else {
                if (myClassIds.length > 0) {
                    classQuery = classQuery.in('id', myClassIds);
                } else {
                    classQuery = classQuery.eq('id', 'NONE');
                }
            }

            const { data: classesData } = await classQuery;
            const fetchedClassIds = (classesData || []).map(c => c.id);

            let studentsPromise = Promise.resolve({data: []});
            let summativesPromise = Promise.resolve({data: []});
            let papersPromise = Promise.resolve({data: []});

            if (fetchedClassIds.length > 0) {
                const idList = fetchedClassIds.join(',');
                studentsPromise = supabase.from('class_students').select('*').in('class_id', fetchedClassIds);
                summativesPromise = supabase.from('summatives').select('id, class_id, name, total_marks, is_ai_exam, results_visible, created_at, time_limit, available_from, available_until, timer_mode, results_mode, proctoring, curriculum, subject, language, exam_type').in('class_id', fetchedClassIds);
                
                if (user.role === 'student') {
                    papersPromise = supabase.from('student_papers').select('id, summative_id, student_id, mark, total_marks, feedback, is_ai_submission, uploaded_at, violations, progress, grading_results').in('class_id', fetchedClassIds).eq('student_id', user.id).order('uploaded_at', { ascending: false });
                } else {
                    papersPromise = supabase.from('student_papers').select('id, summative_id, student_id, mark, total_marks, feedback, is_ai_submission, uploaded_at, violations, progress, grading_results').in('class_id', fetchedClassIds).order('uploaded_at', { ascending: false });
                }
            }

            userPromises = [
                studentsPromise,
                summativesPromise,
                papersPromise,
                supabase.from('user_credits').select('*').eq('user_id', user.id),
                supabase.from('role_permissions').select('*'),
                supabase.from('messages').select('*').or(\`from_id.eq.\${user.id},to_id.eq.\${user.id},to_id.in.(\${['group_dummy', ...fetchedClassIds.map(id => 'group_' + id)].join(',')})\`).order('timestamp', { ascending: true }).limit(200),
                supabase.from('community_groups').select('*'),
                supabase.from('community_group_members').select('*').eq('user_id', user.id),
                supabase.from('uni_posts').select('*').order('created_at', { ascending: false }).limit(20),
                supabase.from('post_comments').select('*'),
                supabase.from('uni_journeys').select('*').eq('user_id', user.id),
                supabase.from('study_sessions').select('id, user_id, type, minutes, questions_count, progress, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
                supabase.from('mistake_logs').select('id, user_id, question, your_answer, correct_answer, category, subject, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
                supabase.from('exams').select('id, user_id, title, subject, difficulty, total_marks, questions, created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
                supabase.from('bin').select('*').eq('owner_id', user.id),
                supabase.from('user_courses').select('user_id, course_id, progress, joined_at').eq('user_id', user.id),
                Promise.resolve({data: classesData})
            ];
        }

        const loadAllData = async () => {
            try {
                const [
                    uniRes, crsRes, cSubRes, cLecRes,
                    subRes, unitRes, matRes, qRes, fcRes, settingsRes
                ] = await Promise.all(publicPromises);

                setUniversities((uniRes.data || []).map(u => ({ id: u.id, name: u.name, location: u.location, rank: u.rank, tags: u.tags || [], description: u.description, stats: u.stats, type: u.type, requirements: u.requirements, tuition: u.tuition, scholarship: u.scholarship, createdAt: u.created_at })));
                setCourses((crsRes.data || []).map(c => ({ id: c.id, title: c.title, description: c.description })));
                setCourseSubtopics((cSubRes.data || []).map(s => ({ id: s.id, courseId: s.course_id, title: s.title, ord: s.ord })));
                setCourseLectures((cLecRes.data || []).map(l => ({ id: l.id, subtopicId: l.subtopic_id, title: l.title, videoUrl: l.video_url, content: l.content, ord: l.ord })));
                setPrepSubjects((subRes.data || []).map(s => ({ id: s.id, examType: s.exam_type, name: s.name })));
                setPrepUnits((unitRes.data || []).map(u => ({ id: u.id, subjectId: u.subject_id, name: u.name })));
                setPrepMaterials((matRes.data || []).map(m => ({ id: m.id, unitId: m.unit_id, title: m.title, type: m.type, url: m.url })));
                setPrepQuestions((qRes.data || []).map(q => ({ id: q.id, unitId: q.unit_id, question: q.question, answer: q.answer })));
                setPrepFlashcards((fcRes.data || []).map(f => ({ id: f.id, unitId: f.unit_id, subjectId: f.subject_id, front: f.front, back: f.back })));
                setSystemSettings(settingsRes.data || []);

                if (!user) {
                    setClasses([]);
                    setMessages([]);
                    setUniPosts([]);
                    setCommunityGroups([]);
                    setStudySessions([]);
                    setMistakeLogs([]);
                    setExams([]);
                    setBin([]);
                    setLoading(false);
                    return;
                }

                const [
                    studRes, sumRes, papersRes, creditRes, permRes, msgRes, grpRes, grpMbrRes,
                    postsRes, commentsRes, journeyRes, studyRes, mistRes, exmRes, binRes, uCrsRes, clsRes
                ] = await Promise.all(userPromises);

                const clsResData = clsRes.data || [];
                const studResData = studRes.data || [];
                const sumResData = sumRes.data || [];
                const papersResData = papersRes.data || [];

                const studentsByClass = new Map();
                studResData.forEach(s => {
                    if (!studentsByClass.has(s.class_id)) studentsByClass.set(s.class_id, []);
                    studentsByClass.get(s.class_id).push({ userId: s.user_id, name: s.name, joinedAt: s.joined_at });
                });

                const summativesByClass = new Map();
                sumResData.forEach(s => {
                    if (!summativesByClass.has(s.class_id)) summativesByClass.set(s.class_id, []);
                    summativesByClass.get(s.class_id).push(s);
                });

                const papersBySummative = new Map();
                papersResData.forEach(p => {
                    if (!papersBySummative.has(p.summative_id)) papersBySummative.set(p.summative_id, {});
                    papersBySummative.get(p.summative_id)[p.student_id] = {
                        answers: p.answers, files: p.files, mark: p.mark, totalMarks: p.total_marks,
                        feedback: p.feedback, comments: p.comments, isAIExamSubmission: p.is_ai_submission,
                        uploadedAt: p.uploaded_at, started_at: p.started_at, submitted_at: p.submitted_at,
                        violations: p.violations || [], progress: p.progress || {}, grading_results: p.grading_results,
                    };
                });

                const summativesWithPapers = sumResData.map(s => ({
                    id: s.id, classId: s.class_id, totalMarks: s.total_marks, markScheme: s.mark_scheme,
                    isAIExam: s.is_ai_exam, resultsVisible: s.results_visible, createdAt: s.created_at,
                    timeLimit: s.time_limit, availableFrom: s.available_from, availableUntil: s.available_until,
                    timerMode: s.timer_mode, resultsMode: s.results_mode, proctoring: s.proctoring,
                    curriculum: s.curriculum, subject: s.subject, language: s.language, examType: s.exam_type,
                    studentPapers: (papersBySummative.get(s.id) || {}),
                }));

                const builtClasses = clsResData.map(c => ({
                    id: c.id, name: c.name, subject: c.subject, teacherId: c.teacher_id, teacherName: c.teacher_name,
                    code: c.code, groupChatId: c.group_chat_id, createdAt: c.created_at,
                    students: studentsByClass.get(c.id) || [],
                    summatives: summativesWithPapers.filter(s => s.classId === c.id) || [],
                }));

                setClasses(builtClasses);
                setUserCredits((creditRes.data || []).map(c => ({ userId: c.user_id, credits: c.credits, lastResetDate: c.last_reset_date })));
                setRolePermissions(permRes.data || []);

                setMessages((msgRes.data || []).map(m => ({
                    id: m.id, fromId: m.from_id, fromName: m.from_name, fromAvatar: m.from_avatar,
                    toId: m.to_id, text: m.text, isGroup: m.is_group, edited: m.edited, read: m.read, timestamp: m.timestamp,
                })));

                const membersByGroup = new Map();
                (grpMbrRes.data || []).forEach(m => {
                    if (!membersByGroup.has(m.group_id)) membersByGroup.set(m.group_id, []);
                    membersByGroup.get(m.group_id).push(m.user_id);
                });

                setCommunityGroups((grpRes.data || []).map(g => ({
                    id: g.id, ownerId: g.owner_id, ownerName: g.owner_name, name: g.name, description: g.description,
                    isPrivate: g.is_private, password: g.password, createdAt: g.created_at, members: membersByGroup.get(g.id) || [],
                })));

                const commentsByPost = new Map();
                (commentsRes.data || []).forEach(c => {
                    if (!commentsByPost.has(c.post_id)) commentsByPost.set(c.post_id, []);
                    commentsByPost.get(c.post_id).push({
                        id: c.id, authorId: c.author_id, authorName: c.author_name, authorAvatar: c.author_avatar,
                        text: c.text, edited: c.edited, createdAt: c.created_at,
                    });
                });

                setUniPosts((postsRes.data || []).map(p => ({
                    id: p.id, authorId: p.author_id, authorName: p.author_name, authorAvatar: p.author_avatar,
                    groupId: p.group_id, title: p.title, content: p.content, tags: p.tags || [],
                    likes: p.likes || [], edited: p.edited, createdAt: p.created_at, comments: commentsByPost.get(p.id) || [],
                })));

                setUniJourneys((journeyRes.data || []).map(j => ({
                    userId: j.user_id, extracurriculars: j.extracurriculars || [], certificates: j.certificates || [], majors: j.majors || [],
                    safetyUnis: j.safety_unis || [], reachUnis: j.reach_unis || [], hardReachUnis: j.hard_reach_unis || [], aiRecommendations: j.ai_recommendations || '',
                    testScores: j.test_scores || []
                })));

                setStudySessions((studyRes.data || []).map(s => ({
                    id: s.id, userId: s.user_id, type: s.type, minutes: s.minutes, questionsCount: s.questions_count, progress: s.progress || {}, createdAt: s.created_at
                })));

                setMistakeLogs((mistRes.data || []).map(m => ({
                    id: m.id, userId: m.user_id, question: m.question, yourAnswer: m.your_answer, correctAnswer: m.correct_answer, category: m.category, subject: m.subject, createdAt: m.created_at
                })));

                setExams((exmRes.data || []).map(e => ({
                    id: e.id, userId: e.user_id, title: e.title, subject: e.subject, difficulty: e.difficulty, totalMarks: e.total_marks, questions: e.questions, createdAt: e.created_at
                })));

                setBin((binRes.data || []).map(b => ({ ...b.data, id: b.id, owner_id: b.owner_id, type: b.type, deletedAt: b.deleted_at })));
                setUserCourses((uCrsRes.data || []).map(u => ({ userId: u.user_id, courseId: u.course_id, progress: u.progress, joinedAt: u.joined_at })));

                setLoading(false);
            } catch (err) {
                console.error('[loadAll] Error:', err);
                setLoading(false);
            }
        };

        backgroundTimer = setTimeout(loadAllData, 500);
        return () => { if (backgroundTimer) clearTimeout(backgroundTimer); };
    }, [user?.id, user?.role]);

    `;

const newContent = content.substring(0, startIndex) + newLoadAll + content.substring(endIndex);

fs.writeFileSync(targetPath, newContent);
console.log('Successfully refactored DataContext.js');
