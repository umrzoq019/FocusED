import * as aiCosts from '../app/lib/ai-costs.mjs';
import './test-exam-readback-ui.mjs';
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
import { examTranscriptionCopy } from '../app/lib/exam-transcription-copy.mjs';
import { interfaceCopy } from '../app/locales/interface.mjs';
import * as blueprint from '../app/lib/exam-blueprint.mjs';
import * as generation from '../app/lib/exam-generation.mjs';
import * as classroomControls from '../app/lib/classroom-controls.mjs';
import * as grading from '../app/lib/exam-grading.mjs';
import * as readiness from '../app/lib/assessment-readiness.mjs';
import * as studyAssessment from '../app/lib/study-assessment-link.mjs';
import * as adaptiveEngine from '../app/lib/adaptive-engine.mjs';
import { COURSE_PREP_LINKS } from '../app/lib/prep-course-links.mjs';

const [studyCourseId, studyCourse] = Object.entries(COURSE_PREP_LINKS)[0];
const [[studyChapterId, studyUnitId], [studyNextChapterId, studyNextUnitId]] = Object.entries(studyCourse.units);
const studyOutline = { id: studyCourseId, name: 'Current course title', curriculum: 'SAT', chapters: [{ id: studyChapterId, title: 'Current algebra title' }, { id: studyNextChapterId, title: 'Current advanced maths title' }] };
const studyHref = studyAssessment.studyAssessmentHref(studyCourse.type, studyCourse.subjectId, studyUnitId, 'practice');
const studySearch = studyHref.slice(studyHref.indexOf('?') + 1);
const studyRequest = studyAssessment.parseStudyAssessment(studySearch);
const studyScope = studyAssessment.resolveStudyAssessment(studyRequest, [studyOutline]);

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async path => (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
const creatorCode = await compile('app/exam-creator/page.js'), checkerCode = await compile('app/components/ExamChecker.js');
const scopePickerCode = await compile('app/components/ExamScopePicker.js');
const gradeCode = await compile('app/api/grade-paper/route.js'), generateCode = await compile('app/api/generate-exam/route.js');
const exam = { title: 'Derivative practice', curriculum: 'AP', subject: 'Calculus AB', totalMarks: 3, questions: [{ id: 1, type: 'mcq', text: 'Differentiate x².', marks: 1, topic: 'Differentiation', options: ['A) x', 'B) 2x'] }, { id: 2, type: 'short', text: 'Differentiate x³. Show working.', marks: 2, topic: 'Differentiation', parts: null }], markScheme: [{ questionId: 1, answers: 'B', totalMarks: 1, markAllocation: '1 for B.' }, { questionId: 2, answers: 'SECRET ANSWER 3x²', totalMarks: 2, markAllocation: '1 for the power rule, 1 for 3x².' }] };
const generatedExam = { ...exam, markScheme: exam.markScheme.map((scheme, index) => ({ ...scheme, criteria: [{ id: 'm1', description: index ? 'Apply the power rule to obtain 3x².' : 'Select B.', marks: scheme.totalMarks, partLabel: '' }] })) };
const clone = value => structuredClone(value);
const flush = async () => { for (let i = 0; i < 7; i++) await new Promise(done => setTimeout(done, 0)); };
const deferred = () => { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; };
const same = (a, b) => a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
const text = node => node == null || typeof node === 'boolean' ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];

function uiHarness({ checker = false, assessment = null, language = 'en', role = 'teacher', saved = [], classrooms = null, studyQuery = '' } = {}) {
    let actor = 'actor-a', tree, index = 0, scheduled = false, dead = false;
    const hooks = [], effects = [], requests = [], saves = [], assignments = [], downloads = [], snapshots = [];
    const schedule = () => { if (!scheduled && !dead) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const at = index++; hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[at].value, next => { const value = typeof next === 'function' ? next(hooks[at].value) : next; if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); } }]; },
        useRef(initial) { const at = index++; return hooks[at] ??= { current: initial }; },
        useEffect(fn, deps) { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) { const old = hooks[at]; hooks[at] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); }); } },
    };
    const jsx = (type, props) => ({ type, props: type === 'study-math' ? { ...props, children: props.text } : props });
    const module = { exports: {} };
    vm.runInNewContext(checker ? checkerCode : creatorCode, { module, exports: module.exports, setTimeout, requestAnimationFrame: fn => fn(), Blob,
        URL: { createObjectURL: blob => { downloads.push(blob); return 'blob:test'; }, revokeObjectURL() {} },
        document: { createElement: () => ({ click() {} }) }, window: { confirm: () => true, print() {}, location: { search:'' } }, URLSearchParams,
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
            if (name.endsWith('/assessment-readiness.mjs')) return readiness;
            if (name.endsWith('/study-assessment-link.mjs')) return studyAssessment;
            if (name.endsWith('/exam-grading.mjs')) return grading;
            if (name.endsWith('/ExamScopePicker')) return { __esModule: true, default: 'course-scope-picker' };
            if (name.endsWith('/exam-checker-copy.mjs')) return { examCheckerCopy };
            if (name.endsWith('/exam-transcription-copy.mjs')) return { examTranscriptionCopy };
            if (name.endsWith('/ExamTranscriptionReview')) return { __esModule: true, default: 'transcription-review', ExamTranscriptionEvidence: 'transcription-evidence' };
            if (name.endsWith('/AppIcons')) return { ProductIcon: 'svg' };
            if (name.endsWith('/StudyMath')) return { __esModule: true, default: 'study-math' };
            if (name.endsWith('/AssessmentViewSync')) return { __esModule: true, default: 'assessment-view-sync' };
            if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) };
            if (name.endsWith('/AICost')) return { __esModule: true, default: 'ai-cost' };
            if (name.endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected exam workspace dependency ' + name);
        },
    });
    function render() { if (dead) return; index = 0; tree = module.exports.default(checker ? { assessment } : {}); snapshots.push(tree); for (const effect of effects.splice(0)) effect(); nodes(tree).find(node => node.type === 'assessment-view-sync')?.props.onStudyChange?.(studyQuery); }
    render();
    return {
        upload(kind, files) { const input = nodes(tree).find(node => node.type === 'input' && node.props.id === 'paper-' + kind + '-files'); assert.ok(input); return input.props.onChange({ target: { files, value: 'selected' } }); },
        review() { return nodes(tree).find(node => node.type === 'transcription-review'); },
        requests, saves, assignments, downloads, snapshots, get tree() { return tree; }, get allText() { return text(tree); },
        button(label) { const node = nodes(tree).find(n => n.type === 'button' && text(n).trim() === label); assert.ok(node, 'Missing button: ' + label); return node; },
        click(label) { return this.button(label).props.onClick(); },
        input(label) { const parent = nodes(tree).find(n => n.type === 'label' && text(n).trim().startsWith(label)); assert.ok(parent, 'Missing input: ' + label); const input = parent.props.htmlFor ? nodes(tree).find(n => n.props?.id === parent.props.htmlFor) : nodes(parent).find(n => ['textarea', 'input', 'select'].includes(n.type)); assert.ok(input, 'Missing field control: ' + label); return input; },
        fill(label, value) { this.input(label).props.onChange({ target: { value } }); },
        actor(next) { actor = next; render(); },
        routeChecker(next) { nodes(tree).find(node => node.type === 'assessment-view-sync').props.onChange(next); },
        studyRoute(next) { studyQuery = next; nodes(tree).find(node => node.type === 'assessment-view-sync').props.onStudyChange(next); },
        scopePicker() { return nodes(tree).find(node => node.type === 'course-scope-picker'); },
        topicStatus(status, scope) { const request = studyAssessment.parseStudyAssessment(studyQuery); this.scopePicker().props.onStudyStatus({ owner: actor, key: request.key, status, ...(scope ? { scope } : {}) }); },
        props(next) { assessment = next; render(); },
        destroy() { dead = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

test('student paper export excludes every answer and mark allocation', () => {
    const checked = workspace.validateDraftExam(generatedExam), paper = workspace.paperText(checked), key = workspace.paperText(checked, true);
    assert.ok(paper.includes('Differentiate x³')); assert.ok(!paper.includes('SECRET ANSWER')); assert.ok(!paper.includes('power rule')); assert.ok(key.includes('SECRET ANSWER')); assert.ok(key.includes('power rule')); assert.equal(checked.totalMarks, 3);
    assert.ok(!paper.includes('Select B.')); assert.ok(key.includes('Select B. [1 marks]')); assert.ok(key.includes('Apply the power rule to obtain 3x². [2 marks]'));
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

test('Paper checker is directly reachable while the current draft stays available', async () => {
    const h = uiHarness();
    try {
        await flush(); h.fill('Assessment title', 'Keep my setup'); await flush(); h.click('Paper checker'); await flush();
        assert.ok(h.allText.includes('Check student work'));
        assert.equal(nodes(h.tree).find(node => node.type === 'lazy-checker').props.assessment, null);
        h.click('Your draft'); await flush(); assert.equal(h.input('Assessment title').props.value, 'Keep my setup');
    } finally { h.destroy(); }
});

test('Same-route checker links and browser history preserve setup and existing drafts', async () => {
    const h = uiHarness({ saved: [clone(exam)] });
    try {
        await flush(); h.fill('Assessment title', 'Keep route setup'); await flush();
        h.routeChecker(true); await flush();
        assert.ok(h.allText.includes('Check student work'));
        assert.ok(nodes(h.tree).some(node => node.type === 'lazy-checker' && node.props.assessment === null));
        h.routeChecker(false); await flush();
        assert.equal(h.input('Assessment title').props.value, 'Keep route setup');
        h.click('Saved assessments (1)'); await flush(); h.click('Open & review'); await flush();
        h.routeChecker(true); await flush();
        assert.ok(nodes(h.tree).some(node => node.type === 'lazy-checker' && node.props.assessment?.title === exam.title));
        h.routeChecker(false); await flush();
        assert.ok(h.allText.includes('Review your assessment')); assert.equal(h.input('Title').props.value, exam.title);
        assert.equal(h.requests.length, 0); assert.equal(h.saves.length, 0);
    } finally { h.destroy(); }
});
test('Marking point editor and paper maximum enforce real allocation before saving', async () => {
    const h = uiHarness();
    try {
        await flush(); h.click('Build my own paper'); await flush(); h.fill('Question text', 'Calculate 2 + 2.'); await flush();
        h.fill('Expected answer', '4'); await flush(); h.fill('Mark allocation', 'Two marks for the correct sum.'); await flush(); h.fill('Marks', '2'); await flush();
        h.click('Add marking point'); await flush(); assert.equal(h.button('Save assessment').props.disabled, true);
        h.fill('Marking point 1', 'The answer is 4.'); await flush(); h.fill('Point 1 marks', '2'); await flush();
        assert.equal(h.button('Save assessment').props.disabled, false);
        h.fill('Paper maximum marks', '3'); await flush(); assert.equal(h.button('Save assessment').props.disabled, true); assert.ok(h.allText.includes('1 still to allocate'));
        h.fill('Paper maximum marks', '2'); await flush(); await h.click('Save assessment'); await flush();
        assert.equal(h.saves[0].markScheme[0].criteria[0].marks, 2); assert.equal(h.saves[0].markScheme[0].criteria[0].description, 'The answer is 4.');
        h.fill('Question text', 'Calculate 3 + 3.'); await flush(); assert.ok(!h.allText.includes('The answer is 4.'));
        await h.click('Save assessment'); await flush(); assert.equal(h.saves[1].markScheme[0].criteria, undefined);
    } finally { h.destroy(); }
});

test('Written rubric edits clear old analytic points without editing the saved source paper', async () => {
    const original = { ...clone(exam), id: 'saved-with-points' };
    original.markScheme[0].criteria = [{ id: 'm1', description: 'Choose B.', marks: 1, partLabel: '' }];
    const before = JSON.stringify(original), h = uiHarness({ saved: [original] });
    try {
        await flush(); h.click('Saved assessments (1)'); await flush(); h.click('Open & review'); await flush();
        h.fill('Mark allocation', 'One for the revised expected choice.'); await flush(); await h.click('Save assessment'); await flush();
        assert.equal(h.saves[0].markScheme[0].criteria, undefined); assert.equal(JSON.stringify(original), before);
    } finally { h.destroy(); }
});

test('Criterion feedback and supporting student evidence remain visible and included in the download', async () => {
    const h = uiHarness({ checker: true, assessment: clone(exam) });
    try {
        await flush(); h.fill('Student answers', '3x²'); await flush(); const pending = h.click('Grade paper'); await flush();
        h.requests[0].resolve({ gradingMethod: 'ai', overallFeedback: 'Review the method.', results: [
            { questionId: 1, marksAwarded: 0, marksAvailable: 1, feedback: 'No choice supplied.', gradingMethod: 'unanswered' },
            { questionId: 2, marksAwarded: 2, marksAvailable: 2, feedback: 'Correct.', gradingMethod: 'ai', criteriaResults: [{ criterionId: 'm1', description: 'Correct power rule.', partLabel: '', marksAwarded: 2, marksAvailable: 2, feedback: 'The coefficient and power are correct.', evidence: '3x²' }] },
        ] }); await pending; await flush();
        assert.ok(h.allText.includes('How the marks were awarded')); assert.ok(h.allText.includes('Correct power rule.')); assert.ok(h.allText.includes('Evidence in the submitted work'));
        h.click('Download feedback'); await flush(); const download = await h.downloads[0].text(); assert.ok(download.includes('Correct power rule.')); assert.ok(download.includes('3x²'));
    } finally { h.destroy(); }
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
test('checker billing matches the grading plan when subjective questions are blank or answered', async () => {
    const h = uiHarness({ checker: true, assessment: clone(exam) });
    try {
        await flush();
        const radio = nodes(h.tree).find(node => node.type === 'input' && node.props.type === 'radio');
        radio.props.onChange(); await flush();
        assert.ok(h.allText.includes(examCheckerCopy.en.objective)); assert.ok(!h.allText.includes(examCheckerCopy.en.ai));
        h.fill('Student answers', 'Use the power rule.'); await flush();
        assert.ok(h.allText.includes(examCheckerCopy.en.ai)); assert.ok(!h.allText.includes(examCheckerCopy.en.objective));
        h.fill('Student answers', '   '); await flush();
        assert.ok(h.allText.includes(examCheckerCopy.en.objective)); assert.ok(!h.allText.includes(examCheckerCopy.en.ai));
    } finally { h.destroy(); }
});
test('checker hides previous account work immediately and ignores pending result', async () => {
    const h = uiHarness({ checker: true }); try { await flush(); h.fill('Or paste marking criteria', 'Private A rubric'); await flush(); h.fill('Or paste student answers', 'Private A answer'); await flush(); const pending = h.click('Grade paper'); await flush(); h.actor('actor-b'); assert.ok(!h.allText.includes('Private A')); await flush(); h.requests[0].resolve({ results: [{ questionId: 1, marksAwarded: 100, marksAvailable: 100, feedback: 'Private stale feedback' }] }); await pending; await flush(); assert.equal(h.input('Or paste student answers').props.value, ''); assert.ok(!h.allText.includes('Private stale feedback')); } finally { h.destroy(); }
});
test('checker supplementary workflow controls are localized in all five languages', async () => {
    for (const language of ['en', 'uz', 'ru', 'ko', 'zh']) { const h = uiHarness({ checker: true, language }); try { await flush(); assert.ok(h.allText.includes(examCheckerCopy[language].budget)); assert.ok(h.allText.includes(examCheckerCopy[language].reset)); } finally { h.destroy(); } }
});

test('uncertain scan review produces no score or retry until the corrected text is explicitly accepted', async () => {
    const h = uiHarness({ checker: true, assessment: clone(exam) });
    try {
        await flush(); const scan = { name: 'page-1.txt', type: 'text/plain', base64: 'YQ==' };
        await h.upload('paper', [scan]); await flush();
        const pending = h.click('Grade paper'); await flush();
        h.requests[0].resolve({ requiresTranscriptionReview: true, extractedAnswers: { 1: 'B', 2: '3x?' }, transcriptions: [], reviewIssues: [{ questionId: '2', partLabel: '', status: 'uncertain', reason: 'Exponent is unclear.' }] });
        await pending; await flush();
        assert.ok(h.review()); assert.equal(h.requests.length, 1); assert.ok(!h.allText.includes('(100%)'));
        assert.equal(h.button('Grade paper').props.disabled, true);
        await h.click('Grade paper'); await flush(); assert.equal(h.requests.length, 1, 'Pending readback cannot repeat scan extraction');
        h.review().props.onConfirm({ answers: { 1: 'B', 2: '3x² by the power rule' }, paperText: '' }); await flush();
        assert.equal(h.review(), undefined); assert.ok(h.allText.includes(examTranscriptionCopy.en.confirmed)); assert.ok(h.allText.includes('page-1.txt'));
        assert.equal(h.requests.length, 1);
        const corrected = h.click('Grade paper'); await flush();
        assert.deepEqual(Array.from(h.requests[1].body.paperFiles), []); assert.equal(h.requests[1].body.studentAnswers[2], '3x² by the power rule');
        h.requests[1].resolve({ results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 1, feedback: 'Correct.' }, { questionId: 2, marksAwarded: 2, marksAvailable: 2, feedback: 'Correct.' }] });
        await corrected; await flush(); assert.ok(h.allText.includes('3 / 3 (100%)'));
    } finally { h.destroy(); }
});

test('free-form scan correction preserves the rubric and sends corrected typed text without scans', async () => {
    const h = uiHarness({ checker: true });
    try {
        await flush(); h.fill('Or paste marking criteria', 'Question 1, one mark for 2x.'); h.fill('Total marks', '1'); await flush();
        await h.upload('paper', [{ name: 'page.txt', type: 'text/plain', base64: 'YQ==' }]); await flush();
        const pending = h.click('Grade paper'); await flush(); h.requests[0].resolve({ requiresTranscriptionReview: true, extractedAnswers: {}, extractedPaperText: '1. 2?' }); await pending; await flush();
        h.review().props.onConfirm({ answers: {}, paperText: '1. 2x' }); await flush();
        const corrected = h.click('Grade paper'); await flush();
        assert.equal(h.requests[1].body.paperText, '1. 2x'); assert.equal(h.requests[1].body.schemeText, 'Question 1, one mark for 2x.'); assert.equal(h.requests[1].body.paperFiles.length, 0);
        h.requests[1].resolve({ results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 1, feedback: 'Correct.' }] }); await corrected; await flush();
    } finally { h.destroy(); }
});

test('student document ordering is editable and a changed scan invalidates transcript confirmation', async () => {
    const h = uiHarness({ checker: true });
    try {
        await flush(); h.fill('Or paste marking criteria', 'Question 1, one mark.'); h.fill('Total marks', '1'); await flush();
        await h.upload('paper', [{ name: 'last.txt', type: 'text/plain', base64: 'YQ==' }, { name: 'first.txt', type: 'text/plain', base64: 'Yg==' }]); await flush();
        nodes(h.tree).find(node => node.type === 'button' && node.props['aria-label'] === 'Move up first.txt').props.onClick(); await flush();
        const pending = h.click('Grade paper'); await flush(); assert.deepEqual(Array.from(h.requests[0].body.paperFiles, row => row.name), ['first.txt', 'last.txt']);
        h.requests[0].resolve({ requiresTranscriptionReview: true, extractedAnswers: {}, extractedPaperText: '1. correct' }); await pending; await flush();
        h.review().props.onConfirm({ answers: {}, paperText: '1. correct' }); await flush();
        await h.upload('paper', [{ name: 'extra.txt', type: 'text/plain', base64: 'Yw==' }]); await flush(); assert.ok(!h.allText.includes(examTranscriptionCopy.en.confirmed));
    } finally { h.destroy(); }
});

test('extracted private work is cleared on account change and readback controls are translated', async () => {
    const h = uiHarness({ checker: true });
    try {
        await flush(); h.fill('Or paste marking criteria', 'Question 1, one mark.'); h.fill('Or paste student answers', 'Private input'); h.fill('Total marks', '1'); await flush();
        const pending = h.click('Grade paper'); await flush(); h.requests[0].resolve({ requiresTranscriptionReview: true, extractedAnswers: {}, extractedPaperText: 'Private reading' }); await pending; await flush(); assert.ok(h.review());
        h.actor('actor-b'); assert.equal(h.review(), undefined); await flush(); assert.equal(h.review(), undefined);
        for (const language of ['en','uz','ru','ko','zh']) assert.deepEqual(Object.keys(examTranscriptionCopy[language]).sort(), Object.keys(examTranscriptionCopy.en).sort());
    } finally { h.destroy(); }
});

function apiHarness(code, output, { scope = null, review = null, classroom = null, transcription = null } = {}) {
    const calls = [], credits = [], saved = [], module = { exports: {} };
    const auth = { profile: { id: 'disposable-controlled', role: 'teacher' }, admin: { from(table) {
        if (!classroom) throw new Error('Unexpected cloud access in controlled test');
        const records = { classes: classroom.cls, class_students: { user_id: 'disposable-controlled' }, summatives: classroom.exam, student_papers: classroom.paper };
        return { select() { return this; }, eq() { return this; }, async maybeSingle() { return { data: records[table] || null }; }, async upsert(row) { assert.equal(table, 'student_papers'); saved.push(row); return { error: null }; } };
    } } };
    vm.runInNewContext(code, { module, exports: module.exports, console: { error() {} }, require(name) {
        if (name.endsWith('/ai-costs.mjs')) return aiCosts;
        if (name === 'next/server') return { NextResponse: { json: (body, options = {}) => ({ body, status: options.status || 200 }) } };
        if (name.endsWith('/ai-costs.mjs')) return aiCosts;
        if (name.endsWith('/serverAuth')) return { requireAuth: async () => auth, requireFeature: async () => {}, assertAICredits:async()=>{}, consumeAICredit: async (_, count) => credits.push(count), authErrorResponse: error => ({ status: error.status, body: { error: error.message } }) };
        if (name.endsWith('/serverMonetization')) return {reserveAssessment:async()=> '11111111-1111-4111-8111-111111111111',finishAssessment:async()=>{}};
        if (name.endsWith('/rate-limit')) return { gradeLimiter: () => ({ ok: true }), examLimiter: () => ({ ok: true }) };
        if (name.endsWith('/exam-ai')) return { generateExamJSON: async args => { calls.push(args); return { data: args.schema?.properties?.transcriptions ? clone(transcription) : args.schema?.properties?.questions?.items?.properties?.inScope ? review || { questions: output.questions.map(q => ({ questionId: q.id, inScope: true, answerCorrect: true, rubricComplete: true, selfContained: true })) } : clone(output), model: 'controlled-offline' }; } };
        if (name.endsWith('/exam-validation.mjs')) return validation;
        if (name.endsWith('/objective-grading.mjs')) return objective;
        if (name.endsWith('/exam-grading.mjs')) return grading;
        if (name.endsWith('/exam-curricula.mjs')) return { CURRICULUM_SUBJECTS };
        if (name.endsWith('/exam-output-schema.mjs')) return { examOutputSchema: () => ({}) };
        if (name.endsWith('/exam-blueprint.mjs')) return blueprint;
        if (name.endsWith('/exam-generation.mjs')) return generation;
        if (name.endsWith('/classroom-access')) return { managesClassroom: async () => !!classroom };
        if (name.endsWith('/exam-course-scope')) return { loadExamCourseScope: async () => scope };
        if (name.endsWith('/adaptive-engine.mjs')) return adaptiveEngine;
        throw new Error('Unexpected API dependency ' + name);
    } });
    return { calls, credits, saved, post: body => module.exports.POST({ json: async () => body }) };
}
test('objective API marks exact MCQ answers without provider calls or AI credits', async () => {
    const h = apiHarness(gradeCode, {}), response = await h.post({ questions: [exam.questions[0]], markScheme: [exam.markScheme[0]], studentAnswers: { 1: 'B' } });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 1); assert.equal(response.body.gradingMethod, 'objective'); assert.equal(h.calls.length, 0); assert.deepEqual(h.credits, []);
});
test('subjective API transcribes uploads without the key and charges only evidence-validated grades', async () => {
    const output = { results: [{ questionId: 1, marksAwarded: 1, marksAvailable: 1, feedback: 'Correct.', evidence: 'B' }, { questionId: 2, marksAwarded: 1, marksAvailable: 2, feedback: 'Method is correct; check the coefficient.', evidence: 'My written method' }] };
    const transcription = { transcriptions: [{ questionId: '1', partLabel: '', text: 'B', status: 'clear', sourceFiles: [1], note: '' }, { questionId: '2', partLabel: '', text: 'My written method', status: 'clear', sourceFiles: [1], note: '' }] };
    const h = apiHarness(gradeCode, output, { transcription });
    const response = await h.post({ ...exam, studentAnswers: { 1: 'B', 2: 'My written method' }, paperFiles: [{ name: 'working.txt', type: 'text/plain', base64: 'YQ==' }] });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 2); assert.equal(h.calls.length, 2);
    assert.ok(h.calls[0].schema.properties.transcriptions); assert.ok(!h.calls[0].prompt.includes('markScheme')); assert.equal(h.calls[0].files.length, 1);
    assert.ok(h.calls[1].prompt.includes('My written method')); assert.equal(h.calls[1].files.length, 0);
    assert.equal(response.body.evidenceSource, 'provisional-transcription'); assert.equal(response.body.transcriptions.length, 2); assert.deepEqual(h.credits, [2]);
});

test('mixed API protects exact MCQ marks and blank answers while grading only unresolved subjective work', async () => {
    const h = apiHarness(gradeCode, { results: [{ questionId: 2, marksAwarded: 1, marksAvailable: 2, feedback: 'Correct method; check the coefficient.', evidence: 'Power rule' }], overallFeedback: 'Review the coefficient.' });
    const response = await h.post({ ...exam, studentAnswers: { 1: 'B', 2: 'Power rule' } });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 2); assert.equal(response.body.gradingMethod, 'ai');
    assert.equal(response.body.results[0].gradingMethod, 'objective'); assert.equal(response.body.results[1].gradingMethod, 'ai');
    assert.ok(h.calls[0].prompt.includes('Grade ONLY these unresolved questions'));
    assert.ok(!h.calls[0].prompt.includes('Differentiate x².')); assert.deepEqual(h.credits, [2]);
    const blank = apiHarness(gradeCode, {}), blankResponse = await blank.post({ ...exam, studentAnswers: { 1: 'B', 2: ' ' } });
    assert.equal(blankResponse.status, 200); assert.equal(blankResponse.body.totalAwarded, 1);
    assert.equal(blankResponse.body.results[1].gradingMethod, 'unanswered'); assert.equal(blank.calls.length, 0); assert.deepEqual(blank.credits, []);
    const maximum = apiHarness(gradeCode, {});
    assert.equal((await maximum.post({ ...exam, totalMarks: 50, studentAnswers: { 1: 'B' } })).status, 400); assert.equal(maximum.calls.length, 0);
});

test('criteria-backed API requires supported evidence for earned rubric marks before charging credits', async () => {
    const output = { results: [{ questionId: 2, marksAwarded: 2, marksAvailable: 2, feedback: 'Correct derivative.', criteriaResults: [{ criterionId: 'm1', marksAwarded: 2, marksAvailable: 2, evidence: '3x²', feedback: 'Correct application of the power rule.' }] }] };
    const good = apiHarness(gradeCode, output), response = await good.post({ ...generatedExam, studentAnswers: { 1: 'B', 2: 'Using the power rule gives 3x².' } });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 3); assert.equal(response.body.results[1].criteriaResults[0].evidence, '3x²'); assert.deepEqual(good.credits, [2]);
    const unsupported = apiHarness(gradeCode, output), rejected = await unsupported.post({ ...generatedExam, studentAnswers: { 1: 'B', 2: 'I do not know.' } });
    assert.equal(rejected.status, 502); assert.match(rejected.body.error, /student evidence/); assert.deepEqual(unsupported.credits, []);
});

test('classroom grading rejects unreadable saved attachments before a provider call, credit charge or saved score', async () => {
    for (const files of [[{ name: 'original.pdf', url: 'stored-file-reference' }], [null], '']) {
        const classroom = { cls: { id: 'class-1' }, exam: { id: 'exam-1', questions: exam.questions, mark_scheme: exam.markScheme, total_marks: 3 }, paper: { submitted_at: '2026-10-01T10:00:00Z', answers: {}, files } };
        const h = apiHarness(gradeCode, {}, { classroom });
        const response = await h.post({ classId: 'class-1', summativeId: 'exam-1' });
        assert.equal(response.status, 422); assert.match(response.body.error, /saved attachment/);
        assert.equal(h.calls.length, 0); assert.deepEqual(h.credits, []); assert.deepEqual(h.saved, []);
    }
});

test('classroom mixed papers save exact local marks and keep model-graded totals provisional', async () => {
    const classroom = { cls: { id: 'class-1' }, exam: { id: 'exam-1', questions: exam.questions, mark_scheme: exam.markScheme, total_marks: 3 }, paper: { submitted_at: '2026-10-01T10:00:00Z', answers: { 1: 'B' }, files: [] } };
    const local = apiHarness(gradeCode, {}, { classroom });
    const response = await local.post({ classId: 'class-1', summativeId: 'exam-1' });
    assert.equal(response.status, 200); assert.equal(response.body.totalAwarded, 1); assert.equal(response.body.gradingMethod, 'objective');
    assert.equal(local.saved[0].mark, 1); assert.equal(local.saved[0].is_ai_submission, false); assert.deepEqual(local.credits, []); assert.equal(local.calls.length, 0);
    const subjective = { ...classroom, paper: { ...classroom.paper, answers: { 1: 'B', 2: 'Power rule' } } };
    const model = apiHarness(gradeCode, { results: [{ questionId: 2, marksAwarded: 1, marksAvailable: 2, feedback: 'Correct method; check the coefficient.', evidence: 'Power rule' }] }, { classroom: subjective });
    const provisional = await model.post({ classId: 'class-1', summativeId: 'exam-1' });
    assert.equal(provisional.status, 200); assert.equal(provisional.body.gradingMethod, 'ai'); assert.equal(provisional.body.results[0].gradingMethod, 'objective');
    assert.equal(model.saved[0].mark, null); assert.equal(model.saved[0].is_ai_submission, true); assert.equal(model.saved[0].grading_results.totalAwarded, 2); assert.deepEqual(model.credits, [2]);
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
    const bad = apiHarness(generateCode, generatedExam), response = await bad.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 3, difficulty: 'medium' });
    assert.equal(response.status, 502); assert.deepEqual(bad.credits, []);
    const good = apiHarness(generateCode, generatedExam), created = await good.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, difficulty: 'medium' });
    assert.equal(created.status, 200); assert.equal(created.body.totalMarks, 3); assert.deepEqual(good.credits, [3]); assert.ok(good.calls[0].system.includes('original educational practice'));
});

test('generation retries invalid rubrics once and rejects them before review or credits', async () => {
    for (const mutate of [
        value => delete value.markScheme[1].criteria,
        value => value.markScheme[1].criteria[0].marks = 1,
        value => value.markScheme[0].answers = 'A or B',
        value => value.questions[1].parts = [{ label: '(a)', text: 'A substantive part attached to a short answer.', marks: 2 }],
        value => value.questions[1].options = ['A) 3x²', 'B) x²'],
    ]) {
        const output = clone(generatedExam); mutate(output);
        const h = apiHarness(generateCode, output), response = await h.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 3 });
        assert.equal(response.status, 502); assert.equal(h.calls.length, 2); assert.match(h.calls[1].system, /AUTOMATIC CORRECTION/); assert.ok(h.calls.every(call=>!call.system.startsWith('You are a strict educational assessment reviewer'))); assert.deepEqual(h.credits, []);
    }
});

test('generation enforces the teacher mark total and rejects a failed independent scope review without charging', async () => {
    const wrongTotal = apiHarness(generateCode, generatedExam);
    assert.equal((await wrongTotal.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 9 })).status, 502);
    assert.deepEqual(wrongTotal.credits, []); assert.equal(wrongTotal.calls.length, 2); assert.match(wrongTotal.calls[1].system, /AUTOMATIC CORRECTION/);
    const failed = apiHarness(generateCode, generatedExam, { review: { questions: exam.questions.map(q => ({ questionId: q.id, inScope: false, answerCorrect: true, rubricComplete: true, selfContained: true })) } });
    assert.equal((await failed.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 3 })).status, 502);
    assert.equal(failed.calls.length, 4); assert.match(failed.calls[2].system, /AUTOMATIC CORRECTION/); assert.ok(failed.calls[1].system.startsWith('You are a strict educational assessment reviewer')); assert.ok(failed.calls[3].system.startsWith('You are a strict educational assessment reviewer')); assert.deepEqual(failed.credits, []);
    const good = apiHarness(generateCode, generatedExam), response = await good.post({ curriculum: 'AP', subject: 'Calculus AB', numQuestions: 2, totalMarks: 3 });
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

test('study handoff URLs are exact native joins and ignore untrusted prompt/return fields', () => {
    assert.equal(studyAssessment.studyAssessmentHref('ielts', studyCourse.subjectId, studyUnitId), null);
    assert.equal(studyAssessment.studyAssessmentHref(studyCourse.type, studyCourse.subjectId, 'unrelated'), null);
    const request = studyAssessment.parseStudyAssessment(studySearch + '&context=ignore+the+chapter&returnTo=https://example.com');
    assert.equal(request.href, studyHref); assert.match(request.returnHref, /^\/exam-prep\/sat\?/);
    assert.equal(request.courseId, studyCourseId); assert.equal(request.chapterId, studyChapterId);
    assert.equal(request.context, undefined); assert.equal(request.returnTo, undefined);
    for (const suffix of ['&studyUnit=other', '&studyType=ielts', '&studyView=study']) assert.ok(studyAssessment.parseStudyAssessment(studySearch + suffix).error);
    assert.ok(studyAssessment.parseStudyAssessment('studyType=sat').error);
});

test('a topic resolves only against the actual available course, chapter and qualification', () => {
    assert.deepEqual(studyScope.chapterIds, [studyChapterId]); assert.equal(studyScope.courseName, studyOutline.name);
    assert.equal(studyScope.chapterTitle, studyOutline.chapters[0].title); assert.equal(studyScope.curriculum, 'SAT');
    assert.ok(studyAssessment.resolveStudyAssessment(studyRequest, []).error);
    assert.ok(studyAssessment.resolveStudyAssessment(studyRequest, [{ ...studyOutline, chapters: [] }]).error);
    assert.ok(studyAssessment.resolveStudyAssessment(studyRequest, [{ ...studyOutline, curriculum: 'IELTS' }]).error);
    assert.ok(studyAssessment.resolveStudyAssessment({ ...studyRequest, chapterId: studyNextChapterId }, [studyOutline]).error);
    assert.equal(studyAssessment.resolveStudyAssessment({ ...studyRequest, returnHref: 'https://example.com' }, [studyOutline]).returnHref, studyRequest.returnHref);
});

test('creator waits for a verified topic, then sends the exact chapter and retained mark maximum', async () => {
    const h = uiHarness({ studyQuery: studySearch });
    try {
        await flush(); assert.equal(h.button('Generate AI draft').props.disabled, true);
        h.click('Generate AI draft'); await flush(); assert.equal(h.requests.length, 0);
        h.fill('Total marks (paper maximum)', '40'); await flush();
        h.topicStatus('ready', studyScope); await flush();
        assert.equal(h.button('Generate AI draft').props.disabled, true, 'Edited setup requires deliberate topic apply');
        h.click('Use this topic'); await flush();
        assert.equal(h.input('Subject').props.value, studyOutline.name);
        assert.equal(h.input('Total marks (paper maximum)').props.value, '40');
        assert.equal(h.scopePicker().props.value.courseId, studyCourseId);
        assert.deepEqual(Array.from(h.scopePicker().props.value.chapterIds), [studyChapterId]);
        assert.equal(h.requests.length, 0, 'Applying a topic never generates or charges');
        h.click('Generate AI draft'); await flush();
        assert.equal(h.requests[0].body.courseId, studyCourseId); assert.deepEqual(h.requests[0].body.chapterIds, [studyChapterId]);
        assert.equal(h.requests[0].body.totalMarks, '40');
        h.requests[0].resolve({ ok: false, json: async () => ({ error: 'Controlled stop' }) }); await flush();
    } finally { h.destroy(); }
});

test('a fresh verified topic applies once without overwriting later manual scope edits', async () => {
    const h = uiHarness({ studyQuery: studySearch });
    try {
        await flush(); h.topicStatus('ready', studyScope); await flush();
        assert.equal(h.button('Generate AI draft').props.disabled, false);
        assert.match(h.input('Topic, learning objectives').props.value, /Current algebra title/);
        h.fill('Topic, learning objectives', 'My precise objectives'); await flush();
        h.topicStatus('ready', studyScope); await flush();
        assert.equal(h.input('Topic, learning objectives').props.value, 'My precise objectives');
        assert.equal(h.requests.length, 0);
    } finally { h.destroy(); }
});

test('unavailable or forged topic context never falls back silently to a general AI request', async () => {
    const h = uiHarness({ studyQuery: 'studyType=sat&studyUnit=forged' });
    try {
        await flush(); assert.equal(h.button('Generate AI draft').props.disabled, true);
        h.click('Generate AI draft'); h.click('Build my own paper'); await flush();
        assert.equal(h.requests.length, 0); assert.match(h.allText, /This topic link is unavailable/);
        h.studyRoute(''); await flush(); assert.equal(h.button('Generate AI draft').props.disabled, false);
    } finally { h.destroy(); }
});

test('later topic navigation keeps an unsaved paper and rejects old-topic and old-account callbacks', async () => {
    const h = uiHarness({ studyQuery: studySearch });
    try {
        await flush(); h.topicStatus('ready', studyScope); await flush();
        const oldStatus = h.scopePicker().props.onStudyStatus;
        h.click('Build my own paper'); await flush(); h.fill('Question text', 'Keep my authored question'); await flush();
        const nextHref = studyAssessment.studyAssessmentHref(studyCourse.type, studyCourse.subjectId, studyNextUnitId, 'study');
        h.studyRoute(nextHref.split('?')[1]); await flush();
        assert.equal(h.input('Question text').props.value, 'Keep my authored question');
        oldStatus({ owner: 'actor-a', key: studyRequest.key, status: 'ready', scope: studyScope }); await flush();
        assert.equal(h.input('Question text').props.value, 'Keep my authored question');
        h.click('Review topic setup'); await flush();
        const nextScope = studyAssessment.resolveStudyAssessment(studyAssessment.parseStudyAssessment(nextHref.split('?')[1]), [studyOutline]);
        h.topicStatus('ready', nextScope); await flush();
        assert.equal(h.button('Generate AI draft').props.disabled, true);
        h.click('Use this topic'); await flush();
        assert.deepEqual(Array.from(h.scopePicker().props.value.chapterIds), [studyNextChapterId]);
        h.actor('actor-b'); await flush();
        oldStatus({ owner: 'actor-a', key: studyRequest.key, status: 'ready', scope: studyScope }); await flush();
        assert.equal(h.scopePicker().props.value.courseId, ''); assert.equal(h.button('Generate AI draft').props.disabled, true);
    } finally { h.destroy(); }
});

test('guest sign-in retains only the canonical study destination and return link', async () => {
    const h = uiHarness({ studyQuery: studySearch + '&returnTo=https://example.com' });
    try {
        await flush(); h.actor(''); await flush();
        const signIn = nodes(h.tree).find(node => node.type === 'a' && text(node) === 'Sign in');
        const back = nodes(h.tree).find(node => node.type === 'a' && text(node) === 'Back to topic');
        assert.equal(signIn.props.href, '/login?next=' + encodeURIComponent(studyHref));
        assert.equal(back.props.href, studyRequest.returnHref);
        assert.equal(h.button('Generate AI draft').props.disabled, true); assert.equal(h.requests.length, 0);
    } finally { h.destroy(); }
});

test('outline metadata resolves topic handoffs without another fetch and rejects late previous-account reads', async () => {
    let actor = 'actor-a', request = studyRequest, tree, index = 0, scheduled = false, dead = false;
    const hooks = [], effects = [], reads = [], statuses = [];
    const schedule = () => { if (!scheduled && !dead) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const at = index++; hooks[at] ??= { value: initial }; return [hooks[at].value, next => { const value = typeof next === 'function' ? next(hooks[at].value) : next; if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; schedule(); } }]; },
        useRef(initial) { const at = index++; return hooks[at] ??= { current: initial }; },
        useEffect(fn, deps) { const at = index++; if (!hooks[at] || !same(hooks[at].deps, deps)) { const old = hooks[at]; hooks[at] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); }); } },
    };
    const jsx = (type, props) => ({ type, props }), module = { exports: {} };
    vm.runInNewContext(scopePickerCode, { module, exports: module.exports, require(name) {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
        if (name.endsWith('/api-client')) return { authFetch(url) { assert.equal(url, '/api/exam-scope'); const gate = deferred(); reads.push(gate); return gate.promise; } };
        if (name.endsWith('/study-assessment-link.mjs')) return studyAssessment;
        if (name.endsWith('.module.css')) return { __esModule: true, default: {} };
        throw new Error(name);
    } });
    function render() { if (dead) return; index = 0; tree = module.exports.default({ actor, studyRequest: request, value: { courseId: '', chapterIds: [] }, onChange() {}, onStudyStatus: status => statuses.push(status) }); for (const effect of effects.splice(0)) effect(); }
    try {
        render(); await flush(); assert.equal(reads.length, 1);
        actor = 'actor-b'; render(); await flush(); assert.equal(reads.length, 2);
        reads[0].resolve({ ok: true, json: async () => ({ courses: [{ ...studyOutline, name: 'Previous private course' }] }) }); await flush();
        assert.ok(!text(tree).includes('Previous private course')); assert.ok(!statuses.some(status => status.status === 'ready'));
        reads[1].resolve({ ok: true, json: async () => ({ courses: [studyOutline] }) }); await flush();
        assert.equal(statuses.at(-1).owner, 'actor-b'); assert.equal(statuses.at(-1).status, 'ready');
        assert.deepEqual(Array.from(statuses.at(-1).scope.chapterIds), [studyChapterId]);
        request = studyAssessment.parseStudyAssessment(studyAssessment.studyAssessmentHref(studyCourse.type, studyCourse.subjectId, studyNextUnitId).split('?')[1]); render(); await flush();
        assert.equal(reads.length, 2, 'Changing topics reuses the loaded authenticated outline');
        assert.deepEqual(Array.from(statuses.at(-1).scope.chapterIds), [studyNextChapterId]);
        actor = 'actor-c'; render(); await flush(); reads[2].reject(new Error('Controlled outline failure')); await flush();
        assert.equal(statuses.at(-1).status, 'error'); assert.match(statuses.at(-1).error, /Controlled outline failure/);
    } finally { dead = true; for (const hook of hooks) hook?.cleanup?.(); }
});
