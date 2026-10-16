import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as workspace from '../app/lib/exam-workspace.mjs';
import * as validation from '../app/lib/exam-validation.mjs';
import * as objective from '../app/lib/objective-grading.mjs';
import { CURRICULUM_SUBJECTS } from '../app/lib/exam-curricula.mjs';
import { examCheckerCopy } from '../app/lib/exam-checker-copy.mjs';
import { interfaceCopy } from '../app/locales/interface.mjs';
import * as blueprint from '../app/lib/exam-blueprint.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const creatorCode = await compile('app/exam-creator/page.js'), checkerCode = await compile('app/components/ExamChecker.js');
const gradeCode = await compile('app/api/grade-paper/route.js'), generateCode = await compile('app/api/generate-exam/route.js');
const exam = { title: 'Derivative practice', curriculum: 'AP', subject: 'Calculus AB', totalMarks: 3, questions: [{ id: 1, type: 'mcq', text: 'Differentiate x².', marks: 1, topic: 'Differentiation', options: ['A) x', 'B) 2x'] }, { id: 2, type: 'short', text: 'Differentiate x³. Show working.', marks: 2, topic: 'Differentiation', parts: null }], markScheme: [{ questionId: 1, answers: 'B', totalMarks: 1, markAllocation: '1 for B.' }, { questionId: 2, answers: 'SECRET ANSWER 3x²', totalMarks: 2, markAllocation: '1 for the power rule, 1 for 3x².' }] };
const clone = value => structuredClone(value);
const flush = async () => { for (let i = 0; i < 7; i++) await new Promise(done => setTimeout(done, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];

function uiHarness({ checker = false, assessment = null, language = 'en', role = 'teacher', saved = [], classrooms = null } = {}) {
    let actor = 'actor-a', tree, index = 0, scheduled = false, dead = false;
    const hooks = [], effects = [], requests = [], saves = [], assignments = [], downloads = [], snapshots = [];
    const schedule = () => { if (!scheduled && !dead) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const at = index++; hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[at].value, next => { const value = typeof next === 'function' ? next(hooks[at].value) : next; if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); } }]; },
        useRef(initial) { const at = index++; return hooks[at] ??= { current: initial }; },
        useEffect(fn, deps) { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) { const old = hooks[at]; hooks[at] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); }); } },
    };
    const jsx = (type, props) => ({ type, props });
    const module = { exports: {} };
    vm.runInNewContext(checker ? checkerCode : creatorCode, { module, exports: module.exports, setTimeout, requestAnimationFrame: fn => fn(), Blob,
        URL: { createObjectURL: blob => { downloads.push(blob); return 'blob:test'; }, revokeObjectURL() {} },
        document: { createElement: () => ({ click() {} }) }, window: { confirm: () => true, print() {} },
        require(name) {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
            if (name === 'next/link') return { __esModule: true, default: 'a' };
            if (name === 'next/dynamic') return { __esModule: true, default: () => 'lazy-checker' };
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ isAuthenticated: !!actor, user: actor ? { id: actor, role } : null }) };
            if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language, ui: interfaceCopy[language] }) };
            if (name.endsWith('/DataContext')) return { useData: () => ({ exams: saved, dataReady: true, getMyClasses: () => classrooms ?? [{ id: 'class-a', teacherId: actor, name: 'QA class', subject: 'Mathematics' }], saveExam: async value => { saves.push(value); return { success: true, id: 'saved-new' }; }, assignExam: async (id, value) => { assignments.push({ id, value }); return { success: true }; }, deleteExam: async () => {} }) };
            if (name.endsWith('/api-client')) return { apiRequest: (url, body) => { const gate = deferred(); requests.push({ url, body, ...gate }); return gate.promise; }, authFetch: (url, options) => { const gate = deferred(); requests.push({ url, body: JSON.parse(options.body), ...gate }); return gate.promise; } };
            if (name.endsWith('/exam-files')) return { readExamFiles: async value => value };
            if (name.endsWith('/exam-workspace.mjs')) return workspace;
            if (name.endsWith('/exam-validation.mjs')) return validation;
            if (name.endsWith('/objective-grading.mjs')) return objective;
            if (name.endsWith('/exam-curricula.mjs')) return { CURRICULUM_SUBJECTS };
            if (name.endsWith('/exam-blueprint.mjs')) return blueprint;
            if (name.endsWith('/classroom-controls.mjs')) return classroomControls;
            if (name.endsWith('/ExamScopePicker')) return { __esModule: true, default: 'course-scope-picker' };
            if (name.endsWith('/exam-checker-copy.mjs')) return { examCheckerCopy };
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg' };
            if (name.endsWith('/StudyMath')) return { __esModule: true, default: 'study-math' };
            if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) };
            throw new Error('Unexpected exam workspace dependency ' + name);
        },
    });
    function render() { if (dead) return; index = 0; tree = module.exports.default(checker ? { assessment } : {}); snapshots.push(tree); for (const effect of effects.splice(0)) effect(); }
    render();
    return {
        requests, saves, assignments, downloads, snapshots, get tree() { return tree; }, get allText() { return text(tree); },
        button(label) { const node = nodes(tree).find(n => n.type === 'button' && text(n).trim() === label); assert.ok(node, 'Missing button: ' + label); return node; },
        click(label) { return this.button(label).props.onClick(); },
        input(label) { const parent = nodes(tree).find(n => n.type === 'label' && text(n).trim().startsWith(label)); assert.ok(parent, 'Missing input: ' + label); const input = parent.props.htmlFor ? nodes(tree).find(n => n.props?.id === parent.props.htmlFor) : nodes(parent).find(n => ['textarea', 'input', 'select'].includes(n.type)); assert.ok(input, 'Missing field control: ' + label); return input; },
        fill(label, value) { this.input(label).props.onChange({ target: { value } }); },
        actor(next) { actor = next; render(); },
        props(next) { assessment = next; render(); },
        destroy() { dead = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

test('student paper export excludes every answer and mark allocation', () => {
    const checked = workspace.validateDraftExam(exam), paper = workspace.paperText(checked), key = workspace.paperText(checked, true);
    assert.ok(paper.includes('Differentiate x³')); assert.ok(!paper.includes('SECRET ANSWER')); assert.ok(!paper.includes('power rule')); assert.ok(key.includes('SECRET ANSWER')); assert.ok(key.includes('power rule')); assert.equal(checked.totalMarks, 3);
});
test('draft validation rejects incomplete rubrics, ambiguous MCQ keys and blank options', () => {
    for (const mutate of [e => e.markScheme[0].markAllocation = '', e => e.markScheme[0].answers = 'A or B', e => e.questions[0].options = ['A) x', ' '], e => e.questions[0].options = ['A) x', 'A) y']]) { const value = clone(exam); mutate(value); assert.throws(() => workspace.validateDraftExam(value)); }
});
test('attachment budget applies to all input groups and rejects malformed base64', () => {
    const file = { name: 'work.txt', type: 'text/plain', base64: 'YQ==' };
    assert.equal(workspace.validateCombinedExamFiles([file], [file]).length, 2);
    assert.throws(() => workspace.validateCombinedExamFiles(Array(3).fill(file), Array(3).fill(file)), /up to 5/);
    assert.throws(() => workspace.validateCombinedExamFiles([{ ...file, base64: 'YQ=' }]), /attachment/);
    const large = { ...file, base64: Buffer.alloc(1_500_000).toString('base64') };
    assert.equal(workspace.validateCombinedExamFiles([large, large]).length, 2);
    assert.throws(() => workspace.validateCombinedExamFiles([large, large, file]), /combined/);
});
test('manual builder requires explicit criteria and saves exact recomputed marks without an AI request', async () => {
    const h = uiHarness(); try { await flush(); h.click('Build my own paper'); await flush(); assert.equal(h.button('Save assessment').props.disabled, true); h.fill('Question text', 'Find the derivative of x³.'); await flush(); h.fill('Expected answer', '3x²'); await flush(); h.fill('Mark allocation', '1 for the power rule, 1 for 3x².'); await flush(); h.fill('Marks', '2'); await flush(); assert.equal(h.button('Save assessment').props.disabled, false); await h.click('Save assessment'); await flush(); assert.equal(h.saves.length, 1); assert.equal(h.saves[0].totalMarks, 2); assert.equal(h.saves[0].questions[0].marks, 2); assert.equal(h.requests.length, 0); assert.ok(h.allText.includes('Later edits will create a separate copy')); } finally { h.destroy(); }
});
test('editing a saved paper creates a copy and leaves the original object unchanged', async () => {
    const original = { ...clone(exam), id: 'old-saved' }, before = JSON.stringify(original), h = uiHarness({ saved: [original] });
    try { await flush(); h.click('Saved assessments (1)'); await flush(); h.click('Open & review'); await flush(); assert.equal(h.button('Saved').props.disabled, true); h.fill('Title', 'Revised derivative practice'); await flush(); assert.equal(h.button('Save assessment').props.disabled, false); await h.click('Save assessment'); await flush(); assert.equal(h.saves[0].id, undefined); assert.equal(h.saves[0].title, 'Revised derivative practice'); assert.equal(JSON.stringify(original), before); } finally { h.destroy(); }
});

test('Classroom-specific student teachers can assign papers only to their managed classrooms', async () => {
    const teachingClass = { id: 'class-teaching', teacherId: 'owner', name: 'Teaching class', subject: 'Mathematics', teachers: [{ userId: 'actor-a' }] };
    const learningClass = { id: 'class-learning', teacherId: 'another-owner', name: 'Learning class', subject: 'Physics', students: [{ userId: 'actor-a' }] };
    const screen = uiHarness({ role: 'student', saved: [{ ...clone(exam), id: 'saved-paper' }], classrooms: [teachingClass, learningClass] });
    try {
        await flush(); screen.click('Saved assessments (1)'); await flush(); screen.click('Open & review'); await flush();
        const options = nodes(screen.input('Classroom')).filter(node => node.type === 'option');
        assert.deepEqual(options.map(node => node.props.value), ['', 'class-teaching']);
        screen.fill('Classroom', 'class-teaching'); await flush(); await screen.click('Publish assessment'); await flush();
        assert.equal(screen.assignments.length, 1); assert.equal(screen.assignments[0].id, 'class-teaching');
    } finally { screen.destroy(); }
    const learner = uiHarness({ role: 'student', saved: [{ ...clone(exam), id: 'saved-paper' }], classrooms: [learningClass] });
    try {
        await flush(); learner.click('Saved assessments (1)'); await flush(); learner.click('Open & review'); await flush();
        assert.equal(learner.allText.includes('Assign to a classroom'), false);
        assert.equal(learner.assignments.length, 0);
    } finally { learner.destroy(); }
});
test('structured editor derives total from parts and validates question relationships', async () => {
    const h = uiHarness(); try { await flush(); h.click('Build my own paper'); await flush(); h.fill('Type', 'structured'); await flush(); h.fill('Question text', 'Differentiate, then find a tangent.'); await flush(); h.fill('Part (a)', 'Differentiate x².'); await flush(); h.click('Add part'); await flush(); h.fill('Part (b)', 'Find the derivative at x=2.'); await flush(); h.fill('Expected answer', '(a) 2x; (b) 4.'); await flush(); h.fill('Mark allocation', 'One mark for each correct answer.'); await flush(); assert.ok(h.allText.includes('2 marks')); assert.equal(h.button('Save assessment').props.disabled, false); await h.click('Save assessment'); await flush(); assert.deepEqual(Array.from(h.saves[0].questions[0].parts, p => p.label), ['(a)', '(b)']); assert.equal(h.saves[0].totalMarks, 2); } finally { h.destroy(); }
});
test('generation failure preserves setup and stale responses cannot cross account changes', async () => {
    const h = uiHarness(); try { await flush(); h.fill('Assessment title', 'Only actor A'); await flush(); const pending = h.click('Generate AI draft'); await flush(); h.requests[0].resolve({ ok: false, json: async () => ({ error: 'Provider unavailable' }) }); await pending; await flush(); assert.equal(h.input('Assessment title').props.value, 'Only actor A'); assert.ok(h.allText.includes('Provider unavailable')); const second = h.click('Generate AI draft'); await flush(); h.actor('actor-b'); assert.ok(!h.allText.includes('Only actor A')); await flush(); h.requests[1].resolve({ ok: true, json: async () => clone(exam) }); await second; await flush(); assert.ok(!h.allText.includes('Review your assessment')); assert.equal(h.input('Assessment title').props.value, ''); } finally { h.destroy(); }
});
test('checker refuses fractional totals and prevents duplicate grading requests', async () => {
    const h = uiHarness({ checker: true }); try { await flush(); h.fill('Or paste marking criteria', 'Q1: derivative 2x. One mark.'); await flush(); h.fill('Or paste student answers', 'Q1: 2x'); await flush(); h.fill('Total marks', '1.5'); await flush(); assert.equal(h.button('Grade paper').props.disabled, true); h.fill('Total marks', '1'); await flush(); const submit = h.click('Grade paper'); const staleSubmit = h.button('Grade paper').props.onClick; staleSubmit(); assert.equal(h.requests.length, 1); h.requests[0].resolve({ results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 1, feedback: 'The derivative is correct.' }], gradingMethod: 'ai', overallFeedback: 'Review complete.' }); await submit; await flush(); assert.ok(h.allText.includes('1 / 1 (100%)')); assert.ok(h.allText.includes('not saved to a classroom')); } finally { h.destroy(); }
});
test('checker typed attempts map structured parts and clear feedback after answers change', async () => {
    const h = uiHarness({ checker: true, assessment: clone(exam) }); try { await flush(); const radio = nodes(h.tree).find(n => n.type === 'input' && n.props.type === 'radio' && n.props.checked === false); radio.props.onChange(); await flush(); h.fill('Student answers', '3x² using the power rule'); await flush(); const pending = h.click('Grade paper'); await flush(); assert.equal(h.requests[0].body.studentAnswers[2], '3x² using the power rule'); assert.ok(h.requests[0].body.questions.length === 2); h.requests[0].resolve({ results: [{ questionId: 1, marksAwarded: 0, marksAvailable: 1, feedback: 'Choose B.' }, { questionId: 2, marksAwarded: 2, marksAvailable: 2, feedback: 'Correct power rule.' }], overallFeedback: 'Review the MCQ.' }); await pending; await flush(); assert.ok(h.allText.includes('2 / 3 (66.7%)')); h.fill('Student answers', 'Updated answer'); await flush(); assert.ok(!h.allText.includes('2 / 3 (66.7%)')); } finally { h.destroy(); }
});
test('checker hides previous account work immediately and ignores pending result', async () => {
    const h = uiHarness({ checker: true }); try { await flush(); h.fill('Or paste marking criteria', 'Private A rubric'); await flush(); h.fill('Or paste student answers', 'Private A answer'); await flush(); const pending = h.click('Grade paper'); await flush(); h.actor('actor-b'); assert.ok(!h.allText.includes('Private A')); await flush(); h.requests[0].resolve({ results: [{ questionId: 1, marksAwarded: 100, marksAvailable: 100, feedback: 'Private stale feedback' }] }); await pending; await flush(); assert.equal(h.input('Or paste student answers').props.value, ''); assert.ok(!h.allText.includes('Private stale feedback')); } finally { h.destroy(); }
});
test('checker supplementary workflow controls are localized in all five languages', async () => {
    for (const language of ['en', 'uz', 'ru', 'ko', 'zh']) { const h = uiHarness({ checker: true, language }); try { await flush(); assert.ok(h.allText.includes(examCheckerCopy[language].budget)); assert.ok(h.allText.includes(examCheckerCopy[language].reset)); } finally { h.destroy(); } }
});

function apiHarness(code, output, { scope = null, review = null } = {}) {
    const calls = [], credits = [], module = { exports: {} };
    const auth = { profile: { id: 'disposable-controlled', role: 'teacher' }, admin: { from() { throw new Error('Unexpected cloud access in controlled test'); } } };
    vm.runInNewContext(code, { module, exports: module.exports, console: { error() {} }, require(name) {
        if (name === 'next/server') return { NextResponse: { json: (body, options = {}) => ({ body, status: options.status || 200 }) } };
        if (name.endsWith('/serverAuth')) return { requireAuth: async () => auth, requireFeature: async () => {}, consumeAICredit: async (_, count) => credits.push(count), authErrorResponse: error => ({ status: error.status, body: { error: error.message } }) };
        if (name.endsWith('/rate-limit')) return { gradeLimiter: () => ({ ok: true }), examLimiter: () => ({ ok: true }) };
        if (name.endsWith('/exam-ai')) return { generateExamJSON: async args => { calls.push(args); return { data: args.schema?.properties?.questions?.items?.properties?.inScope ? review || { questions: output.questions.map(q => ({ questionId: q.id, inScope: true, answerCorrect: true, rubricComplete: true, selfContained: true })) } : clone(output), model: 'controlled-offline' }; } };
        if (name.endsWith('/exam-validation.mjs')) return validation;
        if (name.endsWith('/objective-grading.mjs')) return objective;
        if (name.endsWith('/exam-curricula.mjs')) return { CURRICULUM_SUBJECTS };
        if (name.endsWith('/exam-output-schema.mjs')) return { examOutputSchema: () => ({}) };
        if (name.endsWith('/exam-blueprint.mjs')) return blueprint;
        if (name.endsWith('/classroom-access')) return { managesClassroom: async () => false };
        if (name.endsWith('/exam-course-scope')) return { loadExamCourseScope: async () => scope };
        throw new Error('Unexpected API dependency ' + name);
    } });
    return { calls, credits, post: body => module.exports.POST({ json: async () => body }) };
}
test('objective API marks exact MCQ answers without provider calls or AI credits', async () => {
    const h = apiHarness(gradeCode, {}), response = await h.post({ questions: [exam.questions[0]], markScheme: [exam.markScheme[0]], studentAnswers: { 1: 'B' } });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 1); assert.equal(response.body.gradingMethod, 'objective'); assert.equal(h.calls.length, 0); assert.deepEqual(h.credits, []);
});
test('subjective API uses typed answers and attachment evidence and charges only validated grades', async () => {
    const output = { results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 1, feedback: 'Correct.' }, { questionId: 2, marksAwarded: 1, marksAvailable: 2, feedback: 'Method is correct; check the coefficient.' }] }, h = apiHarness(gradeCode, output);
    const response = await h.post({ ...exam, studentAnswers: { 1: 'B', 2: 'My written method' }, paperFiles: [{ name: 'working.txt', type: 'text/plain', base64: 'YQ==' }] });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 2); assert.ok(h.calls[0].prompt.includes('My written method')); assert.ok(h.calls[0].prompt.includes('complementary evidence')); assert.equal(h.calls[0].files.length, 1); assert.deepEqual(h.credits, [2]);
});
test('malformed rubrics, excessive combined attachments and invalid grades never fabricate a score or charge credits', async () => {
    const malformed = apiHarness(gradeCode, {}), bad = clone(exam); bad.markScheme[1].questionId = 1;
    assert.equal((await malformed.post({ ...bad, studentAnswers: {} })).status, 400); assert.equal(malformed.calls.length, 0);
    const file = { name: 'work.txt', type: 'text/plain', base64: 'YQ==' };
    assert.equal((await malformed.post({ schemeText: 'Rubric', paperText: 'Work', totalMarks: 1, schemeFiles: Array(3).fill(file), paperFiles: Array(3).fill(file) })).status, 400); assert.deepEqual(malformed.credits, []);
    const invalid = apiHarness(gradeCode, { results: [{ questionId: 1, marksAwarded: 1000, marksAvailable: 1, feedback: 'Invalid.' }] });
    assert.equal((await invalid.post({ schemeText: 'Rubric', paperText: 'Work', totalMarks: 1 })).status, 502); assert.deepEqual(invalid.credits, []);
});
test('generation validates returned question count before consuming credits', async () => {
    const bad = apiHarness(generateCode, exam), response = await bad.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 3, difficulty: 'medium' });
    assert.equal(response.status, 502); assert.deepEqual(bad.credits, []);
    const good = apiHarness(generateCode, exam), created = await good.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, difficulty: 'medium' });
    assert.equal(created.status, 200); assert.equal(created.body.totalMarks, 3); assert.deepEqual(good.credits, [3]); assert.ok(good.calls[0].system.includes('original educational practice'));
});

test('generation enforces the teacher mark total and rejects a failed independent scope review without charging', async () => {
    const wrongTotal = apiHarness(generateCode, exam);
    assert.equal((await wrongTotal.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 9 })).status, 502);
    assert.deepEqual(wrongTotal.credits, []); assert.equal(wrongTotal.calls.length, 1);
    const failed = apiHarness(generateCode, exam, { review: { questions: exam.questions.map(q => ({ questionId: q.id, inScope: false, answerCorrect: true, rubricComplete: true, selfContained: true })) } });
    assert.equal((await failed.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 3 })).status, 502);
    assert.equal(failed.calls.length, 2); assert.deepEqual(failed.credits, []);
    const good = apiHarness(generateCode, exam), response = await good.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 3 });
    assert.equal(response.status, 200); assert.equal(response.body.metadata.requestedTotalMarks, 3); assert.equal(response.body.metadata.teacherReviewRequired, true); assert.equal(good.calls.length, 2); assert.deepEqual(good.credits, [3]);
});

test('numbered chapter requests require an explicit course selection before any model call', async () => {
    const h = apiHarness(generateCode, exam);
    assert.equal((await h.post({ curriculum: 'A-level', subject: 'Mathematics', context: 'Use the first 3 chapters', numQuestions: 2 })).status, 400);
    assert.equal(h.calls.length, 0); assert.deepEqual(h.credits, []);
});

test('the paper maximum remains visible in setup and is sent with a generation request', async () => {
    const h = uiHarness(); await flush(); h.fill('Total marks (paper maximum)', '40'); await flush(); h.click('Generate AI draft'); await flush();
    assert.equal(h.requests[0].body.totalMarks, '40'); h.requests[0].resolve({ ok: false, json: async () => ({ error: 'Controlled stop' }) }); await flush(); h.destroy();
});

test('changing the review maximum blocks save until the question marks match it', async () => {
    const h = uiHarness();
    try {
        await flush(); h.click('Build my own paper'); await flush();
        h.fill('Question text', 'Find the derivative of x³.'); await flush();
        h.fill('Expected answer', '3x²'); await flush();
        h.fill('Mark allocation', '1 mark for the power rule, 1 for the correct expression.'); await flush();
        h.fill('Marks', '2'); await flush(); h.fill('Paper maximum marks', '3'); await flush();
        assert.equal(h.button('Save assessment').props.disabled, true); assert.match(h.allText, /Allocate exactly 3 marks/);
        h.fill('Paper maximum marks', '2'); await flush(); assert.equal(h.button('Save assessment').props.disabled, false);
        await h.click('Save assessment'); await flush(); assert.equal(h.saves[0].metadata.requestedTotalMarks, 2);
    } finally { h.destroy(); }
});
