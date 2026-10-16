import { normalizeClassSession } from '../lib/classroom-sessions.mjs';

export const ADMIN_PERMISSIONS = [
    ['can_manage_users', 'Users and administrator access'],
    ['can_manage_courses', 'Courses and lessons'],
    ['can_manage_prep', 'Exam preparation content'],
    ['can_manage_uni', 'University directory'],
    ['can_manage_classes', 'Classrooms and assessments'],
    ['can_manage_content', 'Community moderation'],
    ['can_manage_community', 'Groups, notices, requests and profile tags'],
    ['can_manage_support', 'Contact inbox and support requests'],
    ['can_manage_settings', 'Platform settings'],
    ['can_manage_permissions', 'Feature permissions'],
];

export const SETTING_PRESETS = [
    { key: 'welcome_message', label: 'Learner welcome message', value: 'Your next step toward university, certificates, and confident learning.' },
    { key: 'announcement', label: 'Platform announcement', value: '' },
    { key: 'course_limit_standard', label: 'Standard account course limit', value: '2' },
    { key: 'course_limit_premium', label: 'Premium account course limit', value: '5' },
    { key: 'promocodes', label: 'Promotional codes', value: '[]' },
    { key: 'subscription_monthly_uzs', label: 'Monthly premium price in UZS (0 hides price)', value: '0' },
    { key: 'subscription_annual_uzs', label: 'Annual premium price in UZS (0 hides price)', value: '0' },
    { key: 'subscription_contact_url', label: 'Premium contact URL (HTTPS)', value: '' },
];

const field = (key, label, type = 'text', extra = {}) => ({ key, label, type, ...extra });
const title = field('title', 'Title', 'text', { required: true });
const name = field('name', 'Name', 'text', { required: true });
const description = field('description', 'Description', 'textarea');
const relation = (key, label, source, src) => field(key, label, 'relation', { source, src, required: true });
const order = field('ord', 'Display order', 'number', { integer: true, min: 0, default: 0 });
const questions = field('questions', 'Questions', 'json', { array: true, default: [], help: 'Question data for this assessment. Staff marking guidance is kept separately.' });
const curricula = ['IGCSE', 'A-level', 'SAT', 'IB', 'AP', 'IELTS', 'Duolingo', 'DTM', 'Presidential', 'Other'];

export const CMS = {
    courses: { label: 'Courses', singular: 'course', permission: 'can_manage_courses', collection: 'courses', fields: [name, field('code', 'Course code', 'text', { required: true, help: 'A unique course code, such as SAT-01 or IELTS-B2.' }), description, field('teacher_id', 'Course teacher', 'relation', { source: 'teachers', src: 'teacherId' }), field('metadata', 'Course details', 'json', { object: true, default: {}, help: 'Additional course metadata as a JSON object.' })], cascade: 'Its curriculum, lectures, and student enrollments will also be removed.' },
    course_subtopics: { label: 'Curriculum', singular: 'curriculum unit', permission: 'can_manage_courses', collection: 'courseSubtopics', fields: [relation('course_id', 'Course', 'courses', 'courseId'), title, order], cascade: 'All lectures in this curriculum unit will also be removed.' },
    course_lectures: { label: 'Lessons', singular: 'lesson', permission: 'can_manage_courses', collection: 'courseLectures', fields: [relation('subtopic_id', 'Curriculum unit', 'courseSubtopics', 'subtopicId'), title, field('video_url', 'Video link', 'url', { src: 'videoUrl' }), field('content', 'Lesson text or resource link', 'textarea'), order], upload: { bucket: 'course_materials', key: 'content' } },
    prep_subjects: { label: 'Subjects', singular: 'subject', permission: 'can_manage_prep', collection: 'prepSubjects', fields: [field('exam_type', 'Exam or certificate', 'select', { src: 'examType', options: curricula, required: true, default: 'A-level' }), name], cascade: 'Its units, resources, and practice questions will also be removed.' },
    prep_units: { label: 'Units', singular: 'prep unit', permission: 'can_manage_prep', collection: 'prepUnits', fields: [relation('subject_id', 'Subject', 'prepSubjects', 'subjectId'), name, order], cascade: 'All resources and practice questions in this unit will also be removed.' },
    prep_materials: { label: 'Resources', singular: 'resource', permission: 'can_manage_prep', collection: 'prepMaterials', fields: [relation('unit_id', 'Prep unit', 'prepUnits', 'unitId'), title, field('sort_order', 'Study order (optional)', 'number', { src: 'sortOrder', integer: true, min: 0 }), field('type', 'Resource type', 'select', { options: ['PDF', 'Video', 'Link', 'Text'], default: 'PDF' }), field('url', 'Resource link or text', 'textarea', { required: true })], upload: { bucket: 'prep_materials', key: 'url' } },
    prep_questions: { label: 'Question bank', singular: 'question', permission: 'can_manage_prep', collection: 'prepQuestions', fields: [relation('unit_id', 'Prep unit', 'prepUnits', 'unitId'), field('question', 'Question', 'textarea', { required: true }), field('answer', 'Answer / marking guidance', 'textarea', { required: true })], importable: true },
    prep_flashcards: { label: 'Flashcards', singular: 'flashcard', permission: 'can_manage_prep', collection: 'prepFlashcards', fields: [relation('subject_id', 'Subject', 'prepSubjects', 'subjectId'), relation('unit_id', 'Prep unit', 'prepUnits', 'unitId'), field('front', 'Front', 'textarea', { required: true }), field('back', 'Back', 'textarea', { required: true })] },
    universities: { label: 'Universities', singular: 'university', permission: 'can_manage_uni', collection: 'universities', fields: [name, field('location', 'Country / city'), field('rank', 'World rank', 'number', { integer: true, min: 1 }), field('type', 'Institution type'), description, field('requirements', 'Admission requirements', 'textarea'), field('tuition', 'Tuition and fees', 'textarea'), field('scholarship', 'Scholarships', 'textarea'), field('stats', 'Key statistics', 'textarea'), field('tags', 'Tags', 'tags', { help: 'Separate tags with commas.' })], importable: true },
    classes: { label: 'Classrooms', singular: 'classroom', permission: 'can_manage_classes', collection: 'classes', fields: [name, field('subject', 'Subject', 'text', { required: true }), relation('teacher_id', 'Teacher', 'teachers', 'teacherId'), field('code', 'Join code', 'text', { required: true, help: 'A unique code students use to join this classroom.' })], cascade: 'This permanently deletes the classroom for every member, including its teachers, students, live lessons, assessments, submitted papers and private classroom community.' },
    class_sessions: { label: 'Live lessons', singular: 'live lesson', permission: 'can_manage_classes', collection: 'classSessions', fields: [relation('class_id','Classroom','classes','classId'),title,description,field('meeting_url','Meeting link','url',{src:'meetingUrl',required:true,help:'Use an HTTPS link from your meeting service. FocusED schedules lessons; the provider hosts the meeting.'}),field('starts_at','Starts at','datetime-local',{src:'startsAt',required:true}),field('ends_at','Ends at','datetime-local',{src:'endsAt',required:true}),field('status','Status','select',{options:['scheduled','cancelled'],required:true,default:'scheduled'})] },
    summatives: { label: 'Assessments', singular: 'assessment', permission: 'can_manage_classes', collection: 'summatives', fields: [relation('class_id', 'Classroom', 'classes', 'classId'), name, field('subject', 'Subject'), field('curriculum', 'Curriculum', 'select', { options: curricula }), field('exam_type', 'Assessment format', 'select', { src: 'examType', options: ['online', 'manual'], default: 'online' }), field('language', 'Language', 'select', { options: ['en', 'uz', 'ru'], default: 'en' }), field('total_marks', 'Total marks', 'number', { src: 'totalMarks', integer: true, min: 1, required: true, default: 100 }), field('difficulty', 'Difficulty', 'select', { options: ['easy', 'medium', 'hard'] }), questions, field('mark_scheme', 'Mark scheme', 'json', { src: 'markScheme', default: null }), field('is_ai_exam', 'Generated exam', 'boolean', { src: 'isAIExam', default: false }), field('time_limit', 'Time limit (minutes)', 'number', { src: 'timeLimit', min: 1, integer: true }), field('available_from', 'Opens at', 'datetime-local', { src: 'availableFrom' }), field('available_until', 'Closes at', 'datetime-local', { src: 'availableUntil' }), field('timer_mode', 'Timer starts', 'select', { src: 'timerMode', options: ['on_open', 'on_assign'], default: 'on_open' }), field('results_mode', 'Release results', 'select', { src: 'resultsMode', options: ['immediate', 'after_close', 'manual'], default: 'immediate' }), field('results_visible', 'Results visible', 'boolean', { src: 'resultsVisible', default: true }), field('proctoring', 'Monitor tab changes', 'boolean', { default: false })], cascade: 'All submitted papers for this assessment will also be removed.' },
    exams: { label: 'Saved exam papers', singular: 'exam paper', permission: 'can_manage_classes', collection: 'exams', fields: [relation('user_id', 'Owner', 'users', 'userId'), title, field('subject', 'Subject'), field('difficulty', 'Difficulty', 'select', { options: ['easy', 'medium', 'hard'], default: 'medium' }), field('total_marks', 'Total marks', 'number', { src: 'totalMarks', integer: true, min: 1, required: true }), questions, field('mark_scheme', 'Mark scheme', 'json', { src: 'markScheme', default: [] })] },
    uni_posts: { label: 'Community posts', singular: 'post', permission: 'can_manage_content', collection: 'uniPosts', noCreate: true, fields: [field('title', 'Title'), field('content', 'Post content', 'textarea', { required: true }), field('tags', 'Tags', 'tags')] },
    system_settings: { label: 'Platform settings', singular: 'setting', permission: 'can_manage_settings', collection: 'systemSettings', fields: [field('key', 'Setting key', 'text', { required: true, immutable: true, help: 'Use a setting key consumed by the platform.' }), field('label', 'Display label'), field('value', 'Value', 'textarea', { help: 'Numeric limits must be nonnegative. JSON settings must contain valid JSON. Secret keys belong in server environment variables.' })], pk: 'key' },
    role_permissions: { label: 'Feature permissions', singular: 'feature permission', permission: 'can_manage_permissions', collection: 'rolePermissions', fields: [field('role', 'Role', 'select', { options: ['student', 'teacher', 'parent'], required: true, default: 'student' }), field('feature_key', 'Feature', 'select', { src: 'featureKey', options: ['access_ai_assistant', 'access_community', 'access_classrooms', 'access_courses', 'access_exam_creator', 'access_flashcards', 'access_study_room', 'access_university_hub', 'can_create_class', 'can_upload_paper'], required: true }), field('enabled', 'Enabled', 'boolean', { default: true })] },
    parent_student_links: { label: 'Family access', singular: 'family access link', permission: 'can_manage_users', collection: 'parentLinks', fields: [field('parent_id', 'Parent account', 'relation', { source: 'users', src: 'parentId', roles: ['parent'], required: true }), field('student_id', 'Student account', 'relation', { source: 'users', src: 'studentId', roles: ['student'], required: true }), field('status', 'Access status', 'select', { options: ['pending', 'approved', 'revoked'], required: true, default: 'pending', help: 'Approved links let a parent view this student’s learning progress. Revoke a link to remove access.' })] },
};

CMS.university_facts = { label: 'Rankings & statistics', singular: 'sourced university fact', permission: 'can_manage_uni', collection: 'universityFacts', fields: [relation('university_id', 'University', 'universities', 'universityId'), field('metric', 'Metric', 'select', { options: ['ranking','acceptance_rate','applications','offers','enrolled','tuition','total_cost','international_share','student_faculty_ratio','admissions_url','financial_aid_url','country'], required: true }), field('value_text', 'Published value / description', 'textarea', { src: 'valueText', required: true }), field('numeric_value', 'Numeric value (optional)', 'number', { src: 'numericValue', min: 0 }), field('unit', 'Unit (%, USD/year, ratio, etc.)'), field('period', 'Year / cohort / period', 'text', { required: true }), field('provider', 'Ranking provider or institution', 'text', { required: true }), field('source_url', 'Primary source URL', 'url', { src: 'sourceUrl', required: true }), field('verified_at', 'Source checked at', 'datetime-local', { src: 'verifiedAt', required: true }), field('notes', 'Metric scope and interpretation', 'textarea'), field('published', 'Published', 'boolean', { default: true })] };

export const SECTIONS = [
    { key: 'overview', label: 'Overview', hint: 'Platform health and quick actions' },
    { key: 'users', label: 'Users', hint: 'People, roles and access', permission: 'can_manage_users' },
    { key: 'family', label: 'Family access', hint: 'Parent and student connections', tables: ['parent_student_links'] },
    { key: 'courses', label: 'Courses', hint: 'Courses, curriculum and lessons', tables: ['courses', 'course_subtopics', 'course_lectures'] },
    { key: 'prep', label: 'Exam preparation', hint: 'Certificates, practice and resources', tables: ['prep_subjects', 'prep_units', 'prep_materials', 'prep_questions', 'prep_flashcards'] },
    { key: 'universities', label: 'Universities', hint: 'Admissions and sourced rankings/statistics', tables: ['universities', 'university_facts'] },
    { key: 'classrooms', label: 'Classrooms & exams', hint: 'Classes, assessments and saved papers', tables: ['classes', 'class_sessions', 'summatives', 'exams'] },
    { key: 'community', label: 'Community', hint: 'Review and moderate posts', tables: ['uni_posts'] },
    { key: 'approvals', label: 'Groups & approvals', hint: 'Group access, notices, publishers and profile tags', permission: 'can_manage_community' },
    { key: 'support', label: 'Contact & integrations', hint: 'Support inbox and provider setup status', permissions: ['can_manage_support', 'can_manage_settings'] },
    { key: 'settings', label: 'Settings & access', hint: 'Platform configuration and permissions', tables: ['system_settings', 'role_permissions'] },
];

export function canManage(user, permission) {
    if (user?.role !== 'admin') return false;
    if (user.adminPermissions == null) return true;
    if (permission === 'can_manage_uni') return user.adminPermissions.can_manage_uni === true || user.adminPermissions.can_manage_universities === true;
    return user.adminPermissions[permission] === true;
}

export function isSecretSetting(key) {
    return /(?:secret|password|private|token|api[_-]?key|service[_-]?role|anon[_-]?key)/i.test(key || '');
}

export function fieldValue(row, f) {
    if (row && Object.hasOwn(row, f.key)) return row[f.key];
    if (row && f.src && Object.hasOwn(row, f.src)) return row[f.src];
    if (row && f.key === 'name' && row.title != null) return row.title;
    return f.default ?? (f.type === 'boolean' ? false : '');
}

export function labelFor(row) {
    if (row?.metric && (row.valueText || row.value_text)) return `${row.provider || 'University'} · ${row.metric.replaceAll('_',' ')}: ${row.valueText || row.value_text}`;
    return row?.title || row?.name || row?.question || row?.front || row?.label || row?.key || [row?.firstName, row?.surname].filter(Boolean).join(' ') || row?.username || row?.feature_key || row?.id || 'Untitled';
}

export function makeDraft(table, row = {}, defaults = {}) {
    const schema = CMS[table];
    return Object.fromEntries(schema.fields.map(f => {
        let value = defaults[f.key] ?? fieldValue(row, f);
        if (table === 'summatives') {
            if (f.key === 'language') value = ({ english: 'en', uzbek: 'uz', russian: 'ru' })[String(value).toLowerCase()] || value || 'en';
            if (f.key === 'timer_mode' && ['none', 'countdown', ''].includes(value)) value = 'on_open';
            if (f.key === 'exam_type' && !row.exam_type && !row.examType && Object.keys(row).length) value = row.questions?.length ? 'online' : 'manual';
        }
        if (f.type === 'json') value = JSON.stringify(value === '' ? (f.default ?? null) : value, null, 2);
        if (f.type === 'tags') value = Array.isArray(value) ? value.join(', ') : value;
        if (f.type === 'datetime-local' && value) {
            const date = new Date(value);
            if (!Number.isNaN(date.getTime())) value = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
        }
        return [f.key, value ?? ''];
    }));
}

export function validateDraft(table, draft, { editing = false, collections = {} } = {}) {
    const schema = CMS[table];
    if (!schema) throw new Error('Unsupported content type.');
    const payload = {};
    for (const f of schema.fields) {
        if (editing && f.immutable) continue;
        const raw = draft[f.key];
        if (f.required && (raw === undefined || raw === null || String(raw).trim() === '')) throw new Error(`${f.label} is required.`);
        if (f.type === 'boolean') payload[f.key] = raw === true || raw === 'true';
        else if (f.type === 'number') {
            if (raw === '' || raw == null) { payload[f.key] = null; continue; }
            const n = Number(raw);
            if (!Number.isFinite(n) || (f.integer && !Number.isInteger(n)) || (f.min != null && n < f.min)) throw new Error(`${f.label} must be ${f.integer ? 'a whole number' : 'a number'}${f.min != null ? ` of at least ${f.min}` : ''}.`);
            payload[f.key] = n;
        } else if (f.type === 'json') {
            try { payload[f.key] = typeof raw === 'string' ? JSON.parse(raw || 'null') : raw ?? null; } catch { throw new Error(`${f.label} must contain valid JSON.`); }
            if (f.array && !Array.isArray(payload[f.key])) throw new Error(`${f.label} must be a JSON array.`);
            if (f.object && (!payload[f.key] || typeof payload[f.key] !== 'object' || Array.isArray(payload[f.key]))) throw new Error(`${f.label} must be a JSON object.`);
        } else if (f.type === 'tags') payload[f.key] = Array.isArray(raw) ? raw : String(raw || '').split(',').map(t => t.trim()).filter(Boolean);
        else if (f.type === 'datetime-local') {
            if (!raw) { payload[f.key] = null; continue; }
            const date = new Date(raw);
            if (Number.isNaN(date.getTime())) throw new Error(`${f.label} must be a valid date.`);
            payload[f.key] = date.toISOString();
        } else {
            const value = String(raw ?? '').trim();
            if (f.type === 'select' && value && !f.options.includes(value)) throw new Error(`Choose a valid ${f.label.toLowerCase()}.`);
            if (f.type === 'url' && value && !/^https?:\/\//i.test(value)) throw new Error(`${f.label} must start with https:// or http://.`);
            payload[f.key] = f.type === 'relation' && !value ? null : value;
        }
    }
    if (table === 'system_settings') {
        if (isSecretSetting(draft.key)) throw new Error('Store credentials in server environment variables, not public platform settings.');
        if (/^(ai_credit_cost|daily_|free_|premium_|max_|course_limit_)/.test(draft.key) && (payload.value.trim() === '' || !Number.isFinite(Number(payload.value)) || Number(payload.value) < 0)) throw new Error('This limit must be a nonnegative number.');
        if (/^course_limit_/.test(draft.key) && !Number.isInteger(Number(payload.value))) throw new Error('Course limits must be whole numbers.');
        if (/^subscription_(monthly|annual)_uzs$/.test(draft.key) && (payload.value.trim() === '' || !Number.isInteger(Number(payload.value)) || Number(payload.value) < 0)) throw new Error('Subscription prices must be nonnegative whole numbers in UZS.');
        if (draft.key === 'subscription_contact_url' && payload.value.trim()) {
            try { if (new URL(payload.value).protocol !== 'https:') throw new Error(); } catch { throw new Error('The contact URL must be a valid HTTPS link.'); }
        }
        if (/^\s*[\[{]/.test(payload.value)) {
            try { JSON.parse(payload.value); } catch { throw new Error('This setting must contain valid JSON.'); }
        }
        if (draft.key === 'promocodes') {
            let codes; try { codes = JSON.parse(payload.value); } catch { throw new Error('Promocodes must contain valid JSON.'); }
            if (!Array.isArray(codes)) throw new Error('Promocodes must be a JSON array.');
            const seen = new Set();
            for (const promo of codes) {
                if (!promo || typeof promo.code !== 'string' || !/^[A-Z0-9_-]{3,80}$/.test(promo.code)) throw new Error('Every promocode needs 3–80 uppercase letters, numbers, hyphens, or underscores.');
                if (seen.has(promo.code)) throw new Error(`Promocode ${promo.code} appears twice.`);
                seen.add(promo.code);
                if (!['credits', 'premium'].includes(promo.type)) throw new Error(`Choose credits or premium for ${promo.code}.`);
                if (promo.type === 'credits' && (!Number.isInteger(Number(promo.amount)) || Number(promo.amount) < 1)) throw new Error(`Credits for ${promo.code} must be a positive whole number.`);
                if (promo.maxUses != null && (!Number.isInteger(Number(promo.maxUses)) || Number(promo.maxUses) < 0)) throw new Error(`Redemption limit for ${promo.code} must be a nonnegative whole number.`);
                if (promo.expiresAt && Number.isNaN(new Date(promo.expiresAt).getTime())) throw new Error(`Expiry for ${promo.code} must be a valid date.`);
                if (promo.usedBy != null && !Array.isArray(promo.usedBy)) throw new Error(`Redemption history for ${promo.code} must be an array.`);
            }
        }
    }
    if (table === 'class_sessions') Object.assign(payload, normalizeClassSession(payload));
    if (table === 'university_facts') {
        const source = new URL(payload.source_url);
        if (source.protocol !== 'https:' || source.username || source.password) throw new Error('Use an HTTPS primary-source URL without login credentials.');
        if (['acceptance_rate','international_share'].includes(payload.metric) && payload.numeric_value != null && payload.numeric_value > 100) throw new Error('Percentage metrics must be between 0 and 100.');
    }
    if (table === 'summatives' && payload.available_from && payload.available_until && new Date(payload.available_until) <= new Date(payload.available_from)) throw new Error('The closing time must be after the opening time.');
    if (table === 'parent_student_links') {
        if (payload.parent_id === payload.student_id) throw new Error('Choose different parent and student accounts.');
        if (collections.users) {
            if (!collections.users.some(person => person.id === payload.parent_id && person.role === 'parent')) throw new Error('Choose an available parent account.');
            if (!collections.users.some(person => person.id === payload.student_id && person.role === 'student')) throw new Error('Choose an available student account.');
        }
    }
    if (['summatives', 'exams'].includes(table) && payload.questions?.length) {
        if (payload.questions.length > 30) throw new Error('Use up to 30 questions per paper.');
        let total = 0;
        const ids = new Set();
        for (const [i, q] of payload.questions.entries()) {
            const marks = Number(q?.marks);
            const text = q?.text ?? q?.question;
            if (!q || typeof text !== 'string' || !text.trim() || !Number.isInteger(marks) || marks <= 0 || marks > 100) throw new Error(`Question ${i + 1} needs question text and positive marks (1–100).`);
            if (q.type && !['mcq', 'short', 'structured', 'essay'].includes(q.type)) throw new Error(`Question ${i + 1} has an unsupported type.`);
            const id = String(q.id ?? i + 1);
            if (ids.has(id)) throw new Error(`Question ${i + 1} has a duplicate identifier.`);
            ids.add(id);
            if (q.type === 'mcq' && (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5 || q.options.some(option => typeof option !== 'string' || !option.trim()) || new Set(q.options).size !== q.options.length)) throw new Error(`Question ${i + 1} needs 2–5 unique answer choices.`);
            if (q.parts?.length) {
                if (!Array.isArray(q.parts) || q.parts.some(part => !part.label || !part.text?.trim() || !Number.isInteger(Number(part.marks)) || Number(part.marks) < 1)) throw new Error(`Question ${i + 1} has incomplete parts.`);
                if (q.parts.reduce((sum, part) => sum + Number(part.marks), 0) !== marks) throw new Error(`Part marks for question ${i + 1} must add up to ${marks}.`);
            }
            const scheme = Array.isArray(payload.mark_scheme) ? payload.mark_scheme.find(s => String(s.questionId) === id) : null;
            if (!scheme && (typeof q.answer !== 'string' || !q.answer.trim())) throw new Error(`Question ${i + 1} needs an expected answer in the mark scheme.`);
            if (scheme && (!String(scheme.answers || '').trim() || Number(scheme.totalMarks) !== marks)) throw new Error(`Marking guidance for question ${i + 1} needs an expected answer and ${marks} total marks.`);
            total += marks;
        }
        if (total !== payload.total_marks) throw new Error(`Question marks add up to ${total}. Set total marks to ${total} or revise the questions.`);
    }
    if ((table === 'exams' || (table === 'summatives' && payload.exam_type === 'online')) && !payload.questions.length) throw new Error('An online exam paper needs at least one question.');
    return payload;
}

// Parse RFC 4180 quoting, embedded newlines, escaped quotes, and Windows line endings.
export function parseImportCSV(text) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    const source = String(text).replace(/^\uFEFF/, '');
    for (let i = 0; i < source.length; i++) {
        const c = source[i];
        if (c === '"') {
            if (quoted && source[i + 1] === '"') { cell += '"'; i++; }
            else if (!quoted && cell.trim()) throw new Error('CSV has an unexpected quote. Put quoted values inside double quotes.');
            else quoted = !quoted;
        } else if (c === ',' && !quoted) { row.push(cell); cell = ''; }
        else if ((c === '\n' || c === '\r') && !quoted) {
            if (c === '\r' && source[i + 1] === '\n') i++;
            row.push(cell); if (row.some(v => v.trim())) rows.push(row); row = []; cell = '';
        } else cell += c;
    }
    if (quoted) throw new Error('CSV has an unclosed quoted value.');
    row.push(cell); if (row.some(v => v.trim())) rows.push(row);
    if (rows.length < 2) throw new Error('CSV needs a header row and at least one data row.');
    const headers = rows.shift().map(h => h.trim().toLowerCase());
    if (new Set(headers).size !== headers.length || headers.some(h => !h)) throw new Error('CSV headers must be unique and nonempty.');
    if (rows.length > 500) throw new Error('Import up to 500 rows at a time.');
    return rows.map((values, i) => {
        if (values.length !== headers.length) throw new Error(`CSV row ${i + 2} has ${values.length} values; expected ${headers.length}.`);
        return Object.fromEntries(headers.map((h, n) => [h, values[n].trim()]));
    });
}

export function validateImport(table, csv, defaults = {}) {
    if (!CMS[table]?.importable) throw new Error('This content type does not support CSV import.');
    return parseImportCSV(csv).map((row, i) => {
        try {
            const allowed = new Set(CMS[table].fields.map(f => f.key));
            for (const key of Object.keys(row)) if (!allowed.has(key)) throw new Error(`Unknown column: ${key}.`);
            if (row.tags) row.tags = row.tags.split(';').map(t => t.trim()).filter(Boolean);
            return validateDraft(table, { ...makeDraft(table, {}, defaults), ...row });
        } catch (error) { throw new Error(`Row ${i + 2}: ${error.message}`); }
    });
}
