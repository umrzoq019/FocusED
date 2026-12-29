import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as navigation from '../app/lib/learning-navigation.mjs';
import { DASHBOARD_COPY } from '../app/lib/dashboard-copy.mjs';

// Execute the actual dashboard and its progress component. Only React rendering,
// Next links and application contexts are controlled in-memory boundaries. These
// checks do not open a browser, access Supabase or alter any user records.
const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const compile = async filename => (await swc.transform(readFileSync(filename, 'utf8'), {
    filename,
    jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
    module: { type: 'commonjs' },
})).code;
const [dashboardCode, featuresCode] = await Promise.all([
    compile('app/dashboard/page.js'), compile('app/lib/features.js'),
]);
const featureModule = { exports: {} };
vm.runInNewContext(featuresCode, { module: featureModule, exports: featureModule.exports });
const now = Date.parse('2026-10-13T08:00:00Z');
class ClockDate extends Date { static now() { return now; } }
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const learner = { id: 'learner-own', role: 'student', firstName: 'Mina', username: 'mina' };
const teacher = { id: 'teacher-own', role: 'teacher', firstName: 'Teacher', username: 'teacher' };
const parent = { id: 'parent-own', role: 'parent', firstName: 'Parent', username: 'parent' };
const other = { id: 'learner-other', role: 'student', firstName: 'Other', username: 'other' };
const features = ['access_courses', 'access_classrooms', 'access_university_hub', 'access_community', 'access_exam_creator', 'access_ai_assistant'];
const gatedRoutes = ['/courses', '/classroom', '/classes', '/university', '/community', '/messages', '/exam-creator', '/study-plans'];
const due = new Date(now + 86_400_000).toISOString();
const opens = new Date(now + 3_600_000).toISOString();

function fixture() {
    const assignments = [
        { id: 'assignment-ready', name: 'Available assignment', availableUntil: due, studentPapers: {} },
        { id: 'assignment-future', name: 'Later today', availableFrom: opens, availableUntil: due, studentPapers: {} },
        { id: 'assignment-uploaded', name: 'Already uploaded', availableUntil: due, studentPapers: { [learner.id]: { uploaded_at: new Date(now - 1_000).toISOString(), is_submitted: true } } },
        { id: 'assignment-closed', name: 'Expired assignment', availableUntil: new Date(now - 1_000).toISOString(), studentPapers: {} },
    ];
    return {
        courses: [
            { id: 'own-course', title: 'My SAT course' },
            { id: 'own-complete', title: 'My completed course' },
            { id: 'other-course', title: 'Other learner course' },
        ],
        userCourses: [
            { userId: learner.id, courseId: 'own-course', progress: 50, completedLectures: ['lesson-done'], joinedAt: '2026-10-11T08:00:00Z', lastViewedLessonId: 'not-a-real-lesson', lastViewedAt: '2099-01-01T00:00:00Z' },
            { userId: learner.id, courseId: 'own-complete', progress: 100, completedLectures: ['finished'], joinedAt: '2026-10-12T08:00:00Z' },
            { userId: other.id, courseId: 'other-course', progress: 1, completedLectures: [], joinedAt: '2099-01-01T00:00:00Z' },
        ],
        studySessions: [
            { userId: learner.id, minutes: 30, questionsCount: 7 },
            { userId: other.id, minutes: 777, questionsCount: 999 },
        ],
        classes: [
            { id: 'own-class', name: 'My classroom', teacherId: teacher.id, students: [{ userId: learner.id }], summatives: assignments },
            { id: 'other-class', name: 'Other classroom', teacherId: 'other-teacher', students: [{ userId: other.id }], summatives: [{ id: 'other-assignment', name: 'Other learner assignment', studentPapers: {} }] },
        ],
        rolePermissions: [], systemSettings: [], loading: false, dataReady: true,
    };
}

function harness({ user = learner, language = 'en', data = fixture() } = {}) {
    let currentUser = user, currentLanguage = language, output, index = 0, dead = false;
    const hooks = [], effects = [];
    const react = {
        useState(initial) {
            const at = index++;
            hooks[at] ??= { value: typeof initial === 'function' ? initial() : initial };
            return [hooks[at].value, next => {
                const value = typeof next === 'function' ? next(hooks[at].value) : next;
                if (!Object.is(value, hooks[at].value)) { hooks[at].value = value; render(); }
            }];
        },
        useEffect(fn, deps) {
            const at = index++;
            if (!hooks[at] || !same(hooks[at].deps, deps)) {
                const old = hooks[at]; hooks[at] = { deps };
                effects.push(() => { old?.cleanup?.(); hooks[at].cleanup = fn(); });
            }
        },
    };
    const jsx = { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'fragment' };
    const resolve = node => {
        if (Array.isArray(node)) return node.map(resolve);
        if (!node || typeof node !== 'object') return node;
        if (typeof node.type === 'function') return resolve(node.type(node.props));
        return { ...node, props: { ...node.props, children: resolve(node.props?.children) } };
    };
    const module = { exports: {} };
    const contextData = () => ({ ...data, getMyClasses: () => data.classes.filter(cls => cls.teacherId === currentUser?.id || cls.students.some(student => student.userId === currentUser?.id)) });
    vm.runInNewContext(dashboardCode, {
        module, exports: module.exports, Date: ClockDate,
        setInterval: () => 1, clearInterval() {},
        require(name) {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return jsx;
            if (name === 'next/link') return { __esModule: true, default: props => ({ type: 'a', props }) };
            if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: currentUser }) };
            if (name.endsWith('/DataContext')) return { useData: contextData };
            if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language: currentLanguage }) };
            if (name.endsWith('/NextPracticeCard')) return { __esModule: true, default: () => null };
            if (name.endsWith('/TodayPlan')) return { __esModule: true, default: () => null };
            if (name.endsWith('/study-goal.mjs')) return { readGoal: () => null };
            if (name.endsWith('/DailyQuestion')) return { __esModule: true, default: () => null };
            if (name.endsWith('/AdaptiveSummaryCard')) return { __esModule: true, default: () => null };
            if (name.endsWith('/features')) return featureModule.exports;
            if (name.endsWith('/dashboard-copy.mjs')) return { DASHBOARD_COPY };
            if (name.endsWith('/learning-navigation.mjs')) return navigation;
            if (name.endsWith('.module.css')) return { __esModule: true, default: new Proxy({}, { get: (_object, name) => String(name) }) };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected dashboard dependency: ' + name);
        },
    });
    function render() {
        if (dead) return;
        index = 0; output = resolve(module.exports.default());
        for (const effect of effects.splice(0)) effect();
    }
    render();
    return {
        data, get output() { return output; },
        update() { render(); },
        switchActor(next) { currentUser = next; render(); },
        switchLanguage(next) { currentLanguage = next; render(); },
        destroy() { dead = true; for (const hook of hooks) hook?.cleanup?.(); },
    };
}

function nodes(tree, predicate = () => true, result = []) {
    if (Array.isArray(tree)) { tree.forEach(child => nodes(child, predicate, result)); return result; }
    if (!tree || typeof tree !== 'object') return result;
    if (predicate(tree)) result.push(tree);
    nodes(tree.props?.children, predicate, result);
    return result;
}
function text(tree) {
    if (Array.isArray(tree)) return tree.map(text).join(' ');
    if (tree == null || typeof tree === 'boolean') return '';
    return typeof tree === 'object' ? text(tree.props?.children) : String(tree);
}
const links = tree => nodes(tree, node => node.type === 'a');
const summary = tree => nodes(tree, node => node.props?.className === 'summary')[0];
const header = tree => nodes(tree, node => node.type === 'header')[0];
const linkPaths = tree => links(tree).map(node => node.props.href);
const withHarness = async (options, action) => { const h = harness(options); try { await action(h); } finally { h.destroy(); } };
let passed = 0;
async function test(name, action) { await action(); passed++; console.log('PASS ' + name); }

await test('Student continuation and totals use only the signed-in learner records', () => withHarness({}, h => {
    const resume = links(h.output).find(node => node.props['data-testid'] === 'dashboard-resume');
    assert.equal(resume.props.href, '/courses?course=own-course&resume=1');
    assert.equal(links(header(h.output))[0].props.href, resume.props.href);
    assert.match(text(h.output), /My SAT course/);
    assert.doesNotMatch(text(h.output), /Other learner course|Other learner assignment|Other classroom/);
    const values = nodes(summary(h.output), node => node.type === 'strong').map(text);
    assert.deepEqual(values, ['30 min', '7', '2', '1']);
    const progress = nodes(h.output, node => node.props?.role === 'progressbar')[0];
    assert.equal(progress.props['aria-valuenow'], 50);
    assert.equal(progress.props['aria-label'], 'My SAT course');
}));

for (const user of [learner, teacher, parent]) await test(user.role + ' feature gates hide every restricted dashboard destination', () => withHarness({ user }, h => {
    h.data.rolePermissions = features.map(feature_key => ({ role: user.role, feature_key, enabled: false })); h.update();
    const paths = linkPaths(h.output);
    for (const route of gatedRoutes) assert.equal(paths.some(path => path.startsWith(route)), false, user.role + ' still links to ' + route);
    assert.equal(paths.includes('/contact'), true);
    assert.equal(paths.includes('/notices'), true);
}));

await test('Teacher primary action manages classrooms and opens owned teaching groups', () => withHarness({ user: teacher }, h => {
    assert.equal(links(header(h.output))[0].props.href, '/classes');
    assert.match(text(header(h.output)), /Teaching workspace/);
    assert.ok(linkPaths(h.output).includes('/classroom/own-class'));
    assert.equal(linkPaths(h.output).includes('/classroom/other-class'), false);
}));

await test('Parent workspace leads to its family portal without personal study totals', () => withHarness({ user: parent }, h => {
    assert.equal(links(header(h.output))[0].props.href, '/parent');
    assert.equal(summary(h.output), undefined);
    assert.match(text(h.output), /Family workspace/);
    assert.equal(linkPaths(h.output).includes('/study-archive'), false);
    assert.equal(linkPaths(h.output).some(path => path.startsWith('/courses')), false);
    assert.doesNotMatch(text(h.output), /Recorded study time|Questions practiced|Courses enrolled/);
}));

await test('Unavailable route data shows placeholders instead of false personal totals or actions', () => withHarness({}, h => {
    h.data.dataReady = false; h.data.loading = false; h.update();
    assert.deepEqual(nodes(summary(h.output), node => node.type === 'strong').map(text), ['…', '…', '…', '…']);
    assert.equal(links(h.output).some(node => node.props['data-testid'] === 'dashboard-resume'), false);
    assert.equal(links(header(h.output)).length, 0);
    assert.equal(linkPaths(h.output).some(path => path.startsWith('/classroom/')), false);
    assert.doesNotMatch(text(h.output), /My SAT course|Available assignment|Start with one course\./);
    assert.match(text(h.output), /Loading your workspace/);
}));

await test('Loading a refresh hides current totals until that route is ready', () => withHarness({}, h => {
    h.data.dataReady = true; h.data.loading = true; h.update();
    assert.deepEqual(nodes(summary(h.output), node => node.type === 'strong').map(text), ['…', '…', '…', '…']);
    assert.equal(links(h.output).some(node => node.props['data-testid'] === 'dashboard-resume'), false);
}));

await test('Changing actors immediately selects the new learner enrollments and practice records', () => withHarness({}, h => {
    h.switchActor(other);
    const resume = links(h.output).find(node => node.props['data-testid'] === 'dashboard-resume');
    assert.equal(resume.props.href, '/courses?course=other-course&resume=1');
    assert.doesNotMatch(text(h.output), /My SAT course|My completed course|Available assignment/);
    assert.match(text(h.output), /Other learner course/);
    assert.deepEqual(nodes(summary(h.output), node => node.type === 'strong').map(text), ['12.9 h', '999', '1', '1']);
}));

for (const language of ['ko', 'zh']) await test(language + ' copy appears in the rendered dashboard and preserves interpolation', () => withHarness({ language }, h => {
    const copy = DASHBOARD_COPY[language];
    assert.equal(text(nodes(h.output, node => node.type === 'h1')[0]), copy.welcome.replace('{name}', learner.firstName));
    for (const label of [copy.learningWorkspace, copy.courses, copy.assignments, copy.community, copy.contact, copy.prep]) assert.ok(text(h.output).includes(label), language + ' misses ' + label);
    assert.equal(text(h.output).includes('{name}'), false);
    assert.equal(text(h.output).includes('{value}'), false);
    assert.doesNotMatch(text(h.output), /Learning workspace|Recorded study time|Ready to complete/);
}));

await test('Continuation promises the next incomplete lesson without inventing last-viewed history', () => withHarness({}, h => {
    const resume = links(h.output).find(node => node.props['data-testid'] === 'dashboard-resume');
    assert.equal(new URL(resume.props.href, 'http://controlled.local').searchParams.get('lesson'), null);
    assert.equal(new URL(resume.props.href, 'http://controlled.local').searchParams.get('resume'), '1');
    assert.ok(text(h.output).includes(DASHBOARD_COPY.en.nextLesson));
    assert.doesNotMatch(text(h.output), /not-a-real-lesson|last viewed|last opened|last lesson|pick up where you left/i);
}));

await test('Only open unfinished work is actionable and upcoming labels retain opening times', () => withHarness({}, h => {
    const paths = linkPaths(h.output);
    assert.ok(paths.includes('/classroom/own-class/summative/assignment-ready'));
    for (const id of ['assignment-uploaded', 'assignment-closed', 'assignment-future']) assert.equal(paths.some(path => path.endsWith('/' + id)), false);
    assert.doesNotMatch(text(h.output), /Already uploaded|Expired assignment/);
    assert.match(text(h.output), /Later today/);
    const upcoming = nodes(h.output, node => node.props?.className === 'upcoming')[0];
    assert.match(text(upcoming), /\d{2}:\d{2}/);
}));

console.log(`${passed} controlled dashboard view checks passed. No live data changed.`);
