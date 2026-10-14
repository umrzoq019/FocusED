import assert from 'node:assert/strict';
import { CMS, makeDraft, validateDraft, parseImportCSV, validateImport, canManage, isSecretSetting } from '../app/admin/model.mjs';

let passed = 0;
function test(name, action) { action(); passed++; console.log(`PASS ${name}`); }

test('Course edits retain cloud name, UUID relation, ordering and metadata', () => {
    const draft = makeDraft('courses', { title: 'SAT preparation', code: 'SAT-01', teacherId: 'teacher-1', metadata: { certificate: 'SAT' } });
    const payload = validateDraft('courses', draft, { editing: true });
    assert.equal(payload.name, 'SAT preparation'); assert.equal(payload.teacher_id, 'teacher-1');
    assert.deepEqual(payload.metadata, { certificate: 'SAT' }); assert.equal(payload.title, undefined);
    assert.throws(() => validateDraft('courses', { ...draft, metadata: '[]' }), /JSON object/);
});
test('CamelCase lesson fields serialize into real database column names', () => {
    const payload = validateDraft('course_lectures', makeDraft('course_lectures', { title: 'Vectors', subtopicId: 'topic-uuid', videoUrl: 'https://example.com/video', content: 'Lesson notes', ord: 3 }));
    assert.deepEqual(payload, { subtopic_id: 'topic-uuid', title: 'Vectors', video_url: 'https://example.com/video', content: 'Lesson notes', ord: 3 });
    assert.throws(() => validateDraft('course_lectures', { ...makeDraft('course_lectures'), title: 'A lesson', subtopic_id: 'sub', ord: '-1' }), /Display order/);
});
test('Assessment edits preserve false values and reject impossible exam windows', () => {
    const draft = makeDraft('summatives', { name: 'Mock examination', classId: 'class1', totalMarks: 5, questions: [{ question: 'Calculate 2 + 3.', answer: '5', marks: 5 }], resultsVisible: false, isAIExam: false, proctoring: false, availableFrom: '2026-10-08T09:00:00Z', availableUntil: '2026-10-08T10:00:00Z' });
    const payload = validateDraft('summatives', draft); assert.equal(payload.results_visible, false); assert.equal(payload.is_ai_exam, false);
    assert.throws(() => validateDraft('summatives', { ...draft, available_until: draft.available_from }), /closing time/);
    assert.throws(() => validateDraft('summatives', { ...draft, total_marks: 6 }), /add up to 5/);
});
test('Saved papers require nonempty questions and usable marking guidance', () => {
    const base = { ...makeDraft('exams'), user_id: 'student1', title: 'Paper', total_marks: '2' };
    assert.throws(() => validateDraft('exams', base), /at least one question/);
    assert.throws(() => validateDraft('exams', { ...base, questions: '[{"question":"Solve x","answer":"","marks":2}]' }), /Question 1/);
    assert.throws(() => validateDraft('exams', { ...base, questions: '[{"question":"Solve x","answer":"4","marks":0}]' }), /positive marks/);
});
test('RFC 4180 imports handle quoted commas, embedded newlines, escaped quotes, and BOM', () => {
    const rows = parseImportCSV('\uFEFFquestion,answer\r\n"Explain \"\"force\"\", in words","First line\nSecond line"\r\n');
    assert.deepEqual(rows, [{ question: 'Explain "force", in words', answer: 'First line\nSecond line' }]);
});
test('Question imports inherit selected unit and validate every row before a write', () => {
    const rows = validateImport('prep_questions', 'question,answer\n"Why, exactly?","Because, of force"\nSecond question,Second answer', { unit_id: 'unit1' });
    assert.equal(rows.length, 2); assert.equal(rows[0].unit_id, 'unit1'); assert.equal(rows[0].answer, 'Because, of force');
    assert.throws(() => validateImport('prep_questions', 'question,answer\nGood,Answer\nIncomplete,', { unit_id: 'unit1' }), /Row 3.*required/);
    assert.throws(() => validateImport('prep_questions', 'question,answer,password_hash\nQ,A,secret', { unit_id: 'unit1' }), /Unknown column/);
});
test('University import converts rank and semicolon tags without truncating descriptions', () => {
    const rows = validateImport('universities', 'name,rank,tags,description\n"University, A",12,"research;public","A, comprehensive campus"');
    assert.equal(rows[0].name, 'University, A'); assert.equal(rows[0].rank, 12); assert.deepEqual(rows[0].tags, ['research', 'public']); assert.equal(rows[0].description, 'A, comprehensive campus');
    assert.throws(() => validateImport('universities', 'name,rank\nCampus,not-a-number'), /World rank/);
});
test('Invalid CSV structure fails before importing', () => {
    assert.throws(() => parseImportCSV('name,name\nA,B'), /unique/);
    assert.throws(() => parseImportCSV('question,answer\n"Unclosed,answer'), /unclosed/);
    assert.throws(() => parseImportCSV('name,rank\nA,1,extra'), /expected 2/);
    assert.throws(() => parseImportCSV('name\n' + Array(501).fill('Campus').join('\n')), /500 rows/);
});
test('Settings edits keep primary keys immutable and secrets excluded', () => {
    assert.equal(isSecretSetting('google_api_key'), true); assert.equal(isSecretSetting('welcome_message'), false);
    assert.throws(() => validateDraft('system_settings', { key: 'google_api_key', value: 'secret' }), /credentials/);
    const update = validateDraft('system_settings', { key: 'welcome_message', label: 'Welcome', value: 'Hello learners' }, { editing: true }); assert.equal(update.key, undefined);
    assert.equal(validateDraft('system_settings', { key: 'announcement', value: '' }).value, '');
    assert.throws(() => validateDraft('system_settings', { key: 'course_limit_standard', value: '1.5' }), /whole numbers/);
    assert.throws(() => validateDraft('system_settings', { key: 'course_limit_standard', value: '-1' }), /nonnegative/);
});
test('Permission checks preserve unrestricted admins and legacy university grants', () => {
    assert.equal(canManage({ role: 'student', adminPermissions: null }, 'can_manage_users'), false);
    assert.equal(canManage({ role: 'admin', adminPermissions: null }, 'can_manage_users'), true);
    assert.equal(canManage({ role: 'admin', adminPermissions: {} }, 'can_manage_users'), false);
    assert.equal(canManage({ role: 'admin', adminPermissions: { can_manage_universities: true } }, 'can_manage_uni'), true);
    assert.equal(CMS.role_permissions.fields.find(f => f.key === 'feature_key').options.includes('access_exam_creator'), true);
});
test('Promocodes reject duplicate codes, invalid benefits and fractional credits', () => {
    const promo = { code: 'STUDY2026', type: 'credits', amount: 50, maxUses: 100, usedBy: ['student1'] };
    const setting = value => ({ key: 'promocodes', label: 'Promocodes', value: JSON.stringify(value) });
    assert.deepEqual(JSON.parse(validateDraft('system_settings', setting([promo])).value)[0].usedBy, ['student1']);
    assert.throws(() => validateDraft('system_settings', setting([promo, promo])), /appears twice/);
    assert.throws(() => validateDraft('system_settings', setting([{ ...promo, amount: 1.5 }])), /positive whole number/);
    assert.throws(() => validateDraft('system_settings', setting([{ ...promo, type: 'unrecognized' }])), /credits or premium/);
});
test('Canonical generated exams retain separate answers and validate structured/MCQ questions', () => {
    const question = { id: 1, type: 'structured', text: 'Calculate the change in velocity.', marks: 5, topic: 'Kinematics', parts: [{ label: '(a)', text: 'Find acceleration.', marks: 2 }, { label: '(b)', text: 'Find final velocity.', marks: 3 }], options: null };
    const scheme = [{ questionId: 1, answers: 'Use v = u + at.', markAllocation: '2 marks for acceleration, 3 for velocity.', totalMarks: 5 }];
    const draft = makeDraft('exams', { userId: 'student1', title: 'Physics paper', totalMarks: 5, questions: [question], markScheme: scheme });
    const payload = validateDraft('exams', draft); assert.deepEqual(payload.mark_scheme, scheme); assert.equal(payload.questions[0].text, question.text);
    assert.throws(() => validateDraft('exams', { ...draft, mark_scheme: '[]' }), /expected answer/);
    assert.throws(() => validateDraft('exams', { ...draft, questions: JSON.stringify([{ ...question, parts: [{ label: '(a)', text: 'Part A', marks: 2 }] }]) }), /Part marks/);
    assert.throws(() => validateDraft('exams', { ...draft, questions: JSON.stringify([{ ...question, type: 'mcq', parts: null, options: ['A', 'A'] }]) }), /unique answer choices/);
});
test('Legacy manual assessments and language/timer values remain editable', () => {
    const draft = makeDraft('summatives', { id: 'legacy', classId: 'class1', name: 'Uploaded paper', totalMarks: 100, questions: [], language: 'English', timerMode: 'countdown' });
    assert.equal(draft.exam_type, 'manual'); assert.equal(draft.language, 'en'); assert.equal(draft.timer_mode, 'on_open');
    assert.equal(validateDraft('summatives', draft).exam_type, 'manual');
    assert.throws(() => validateDraft('summatives', { ...draft, exam_type: 'online' }), /at least one question/);
    const withQuestions = makeDraft('summatives', { id: 'paper', questions: [{ question: 'Q', answer: 'A', marks: 1 }], language: 'Russian', timerMode: 'none' });
    assert.equal(withQuestions.exam_type, 'online'); assert.equal(withQuestions.language, 'ru'); assert.equal(withQuestions.timer_mode, 'on_open');
});
test('Family access validates account roles, separate profiles and access status', () => {
    const collections = { users: [{ id: 'parent1', role: 'parent' }, { id: 'student1', role: 'student' }, { id: 'teacher1', role: 'teacher' }] };
    const draft = makeDraft('parent_student_links', { parentId: 'parent1', studentId: 'student1', status: 'approved' });
    assert.deepEqual(validateDraft('parent_student_links', draft, { collections }), { parent_id: 'parent1', student_id: 'student1', status: 'approved' });
    assert.throws(() => validateDraft('parent_student_links', { ...draft, parent_id: 'teacher1' }, { collections }), /parent account/);
    assert.throws(() => validateDraft('parent_student_links', { ...draft, student_id: 'teacher1' }, { collections }), /student account/);
    assert.throws(() => validateDraft('parent_student_links', { ...draft, student_id: 'parent1' }, { collections }), /different/);
    assert.throws(() => validateDraft('parent_student_links', { ...draft, status: 'unknown' }, { collections }), /access status/);
});
test('Dynamic premium settings reject unsafe contact URLs and invalid prices', () => {
    assert.equal(validateDraft('system_settings', { key: 'subscription_contact_url', value: 'https://example.com/contact' }).value, 'https://example.com/contact');
    assert.equal(validateDraft('system_settings', { key: 'subscription_monthly_uzs', value: '0' }).value, '0');
    assert.throws(() => validateDraft('system_settings', { key: 'subscription_contact_url', value: 'javascript:alert(1)' }), /HTTPS/);
    assert.throws(() => validateDraft('system_settings', { key: 'subscription_annual_uzs', value: '-100' }), /nonnegative whole numbers/);
    assert.throws(() => validateDraft('system_settings', { key: 'subscription_annual_uzs', value: '10.5' }), /nonnegative whole numbers/);
});
test('University entrance and Presidential subjects remain editable', () => {
    for (const examType of ['DTM', 'Presidential']) {
        const draft = makeDraft('prep_subjects', { examType, name: 'Mathematics' });
        assert.equal(validateDraft('prep_subjects', draft).exam_type, examType);
    }
});
test('Live lesson editor maps native dates and meeting fields', () => {
    const draft = makeDraft('class_sessions', { classId: 'class1', title: 'Live algebra', description: 'Practice together', meetingUrl: 'https://meet.google.com/abc-defg-hij', startsAt: '2030-02-01T10:00:00.000Z', endsAt: '2030-02-01T11:00:00.000Z', status: 'scheduled' });
    const saved = validateDraft('class_sessions', draft);
    assert.equal(saved.class_id, 'class1');
    assert.equal(saved.starts_at, '2030-02-01T10:00:00.000Z');
    assert.equal(saved.ends_at, '2030-02-01T11:00:00.000Z');
    assert.equal(saved.meeting_url, 'https://meet.google.com/abc-defg-hij');
});
test('Live lesson editor rejects unsafe meeting links and invalid schedules', () => {
    const draft = makeDraft('class_sessions', { classId: 'class1', title: 'Live algebra', meetingUrl: 'https://meet.google.com/abc-defg-hij', startsAt: '2030-02-01T10:00:00.000Z', endsAt: '2030-02-01T11:00:00.000Z', status: 'scheduled' });
    assert.throws(() => validateDraft('class_sessions', { ...draft, meeting_url: 'http://meet.google.com/abc-defg-hij' }), /HTTPS/);
    assert.throws(() => validateDraft('class_sessions', { ...draft, ends_at: draft.starts_at }), /after/);
    assert.throws(() => validateDraft('class_sessions', { ...draft, status: 'done' }), /valid status/);
});
console.log(`${passed} admin validation tests passed.`);
