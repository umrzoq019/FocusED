import test from 'node:test';
import assert from 'node:assert/strict';
import * as courseContentLinks from '../app/lib/course-content-links.mjs';
import * as coursePrepOutline from '../app/lib/course-prep-outline.mjs';
import * as subjectAccessLib from '../app/lib/subject-access.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as focus from '../app/lib/workspace-focus.mjs';
import * as learningNavigation from '../app/lib/learning-navigation.mjs';
import * as decks from '../app/lib/flashcard-decks.mjs';
import { flashcardWorkspace } from '../app/locales/flashcard-workspace.mjs';
import { FOCUSED_SOCIAL_LINKS, socialLabels } from '../app/lib/social-links.mjs';

const actor = { id: 'student', role: 'student' };
const courses = [{ id: 'maths', title: 'AP Calculus AB' }, { id: 'reading', title: 'IELTS Reading' }];
const links = [{ courseId: 'maths', subjectId: 'ap-maths' }, { courseId: 'reading', subjectId: 'ielts-reading' }];
const units = [{ id: 'late', subjectId: 'ap-maths', name: 'Derivatives', ord: 2 }, { id: 'early', subjectId: 'ap-maths', name: 'Limits', ord: 1 }, { id: 'reading-unit', subjectId: 'ielts-reading', name: 'Skimming', ord: 1 }];
const cards = [{ id: 'late-card', unitId: 'late', front: 'Later question', back: 'Later answer' }, { id: 'early-card', unitId: 'early', front: 'First question', back: 'First answer' }, { id: 'reading-card', unitId: 'reading-unit', front: 'Reading question', back: 'Reading answer' }, { id: 'personal', userId: actor.id, front: 'Private question', back: 'Private answer' }, { id: 'other-person', userId: 'other' }, { id: 'general', subjectId: 'ap-maths', front: 'General prompt', back: 'General response' }, { id: 'orphan', subjectId: 'ap-maths', unitId: 'missing' }];
const mapped = decks.flashcardDecks(courses, [{ courseId: 'maths' }], units, links);

test('Focus selection uses only supported qualification paths and isolates preferences by account', () => {
    for (const id of ['sat', 'ielts', 'a-level', 'ap', 'igcse', 'ib', 'dtm', 'presidential']) assert.equal(focus.focusForPath('/exam-prep/' + id), id);
    assert.equal(focus.focusForPath('/university/applications'), 'university');
    for (const path of ['/university-admin', '/courses', '/exam-prep/ap-other', '/exam-prep']) assert.equal(focus.focusForPath(path), null);
    assert.equal(focus.workspaceFocus('malicious-value').id, 'all');
    assert.notEqual(focus.focusStorageKey('first'), focus.focusStorageKey('second'));
    assert.equal(focus.focusCourses('ap', courses, [{ id: 'ap-maths', examType: 'AP' }], links)[0].id, 'maths');
});

test('A library requires a course selection and rejects unmapped units, other users and non-enrolled courses', () => {
    const available = decks.availableFlashcards(cards, actor, mapped);
    assert.deepEqual(available.map(card => card.id), ['late-card', 'early-card', 'personal', 'general']);
    assert.deepEqual(decks.filterFlashcards(available, mapped, '', ''), []);
    assert.deepEqual(decks.filterFlashcards(available, mapped, 'reading', ''), []);
    assert.deepEqual(decks.filterFlashcards(available, mapped, 'maths', 'early').map(card => card.id), ['early-card']);
    assert.deepEqual(decks.filterFlashcards(available, mapped, 'personal', '').map(card => card.id), ['personal']);
    assert.deepEqual(decks.filterFlashcards(available, mapped, 'maths', 'general').map(card => card.id), ['general']);
});

test('Course topics follow syllabus order with independent due counts and a separate general recall deck', () => {
    const library = decks.flashcardLibrary(decks.availableFlashcards(cards, actor, mapped), mapped, [{ flashcardId: 'early-card', status: 'mastered' }]);
    assert.equal(library.length, 1);
    assert.deepEqual(library[0].topics.map(topic => [topic.id, topic.count, topic.due]), [['early', 1, 0], ['late', 1, 1], ['general', 1, 1]]);
    assert.equal(library[0].count, 3);
    assert.equal(library[0].due, 2);
});

test('All five interface languages include every flashcard and focus label', () => {
    for (const language of ['en', 'uz', 'ru', 'ko', 'zh']) {
        for (const value of Object.values(flashcardWorkspace[language])) assert.ok(typeof value === 'string' && value.length);
        assert.equal(Object.keys(flashcardWorkspace[language]).length, Object.keys(flashcardWorkspace.en).length);
        for (const value of Object.values(focus.focusLabels[language])) assert.ok(value.length);
    }
    assert.deepEqual(FOCUSED_SOCIAL_LINKS.map(link => link.href), ['https://t.me/focused_edu_bot', 'https://t.me/focused019', 'https://www.instagram.com/focused.019/', 'https://www.linkedin.com/company/focused19']);
    for (const [language, labels] of Object.entries(socialLabels)) {
        assert.equal(labels.length, FOCUSED_SOCIAL_LINKS.length + 1, language + ' needs a heading and one label per link');
        assert.equal(labels[FOCUSED_SOCIAL_LINKS.findIndex(link => link.id === 'instagram') + 1], 'Instagram', language);
    }
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
test('Assessment view observer follows same-path query and history changes independently of other renders', async () => {
    const { code } = await swc.transform(readFileSync('app/components/AssessmentViewSync.js', 'utf8'), { filename: 'AssessmentViewSync.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
    const module = { exports: {} }, changes = [], studyChanges = [], dependencies = [];
    let pathname = '/exam-creator', search = '', cursor = 0;
    vm.runInNewContext(code, { module, exports: module.exports, require: name => {
        if (name === 'react') return { Suspense: 'suspense', useEffect(effect, next) { const index = cursor++; if (!dependencies[index] || next.length !== dependencies[index].length || next.some((value, at) => value !== dependencies[index][at])) { dependencies[index] = next; effect(); } } };
        if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }) };
        if (name === 'next/navigation') return { usePathname: () => pathname, useSearchParams: () => new URLSearchParams(search) };
        throw new Error(name);
    } });
    const onChange = value => changes.push(value);
    const onStudyChange = value => studyChanges.push(value);
    const render = () => { cursor = 0; const boundary = module.exports.default({ onChange, onStudyChange }); assert.equal(boundary.type, 'suspense'); return boundary.props.children.type(boundary.props.children.props); };
    render(); render(); search = '?view=checker'; render(); render(); search = ''; render();
    search = '?view=checker'; render(); pathname = '/courses'; render();
    assert.deepEqual(changes, [false, true, false, true, false]);
    assert.deepEqual(studyChanges, ['', 'view=checker', '', 'view=checker']);
    pathname = '/exam-creator'; search = '?studyUnit=first'; render(); search = '?studyUnit=second'; render(); render();
    assert.deepEqual(changes, [false, true, false, true, false], 'A study-only query must not reset the current draft/checker view.');
    assert.deepEqual(studyChanges.slice(-2), ['studyUnit=first', 'studyUnit=second']);
});
const compiled = await swc.transform(readFileSync('app/flashcards/page.js', 'utf8'), { filename: 'page.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
function harness({ enrolled = true, role = 'student', focusId = 'all' } = {}) {
    const state = [], module = { exports: {} }; let cursor = 0;
    const react = { useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], next => { state[index] = typeof next === 'function' ? next(state[index]) : next; }]; }, useEffect() {}, useMemo: fn => fn(), useRef: value => ({ current: value }) };
    const data = { prepFlashcards: cards, flashcardProgress: [], courses, userCourses: enrolled ? [{ userId: actor.id, courseId: 'maths' }] : [], prepUnits: units, prepSubjects: [{ id: 'ap-maths', examType: 'AP' }, { id: 'ielts-reading', examType: 'IELTS' }], coursePrepSubjects: links, loading: false };
    vm.runInNewContext(compiled.code, { module, exports: module.exports, window: {}, console, require: name => {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
        if (name === 'next/link') return { __esModule: true, default: 'link' };
        if (name === 'next/navigation') return { useRouter: () => ({ push() {} }) };
        if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: { ...actor, role }, isAuthenticated: true, loading: false }) };
        if (name.endsWith('/DataContext')) return { useData: () => data };
        if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language: 'en' }) };
        if (name.endsWith('/flashcard-decks.mjs')) return decks;
        if (name.endsWith('/fsrs-scheduler.mjs')) return { FSRS_RATINGS: [{ key: 'again' }, { key: 'hard' }, { key: 'good' }, { key: 'easy' }], fsrsStorageKey: id => 'focused_fsrs_v1:' + id, readFsrsStateMap: () => ({}), scheduleCardReview: (_, ratingKey) => ({ card: { due: new Date().toISOString() }, dueAt: new Date().toISOString(), intervalDays: ratingKey === 'easy' ? 8 : 0 }), previewIntervals: () => ({ again: 'in 1m', hard: 'in 6m', good: 'in 10m', easy: 'in 8d' }), isCardDue: () => true };
        if (name.endsWith('/workspace-focus.mjs')) return focus;
        if (name.endsWith('/use-workspace-focus')) return { useWorkspaceFocus: () => ({ focus: focus.workspaceFocus(focusId), ready: true, selectFocus() {} }) };
        if (name.endsWith('/WorkspaceFocusSelect')) return { __esModule: true, default: 'focus-select' };
        if (name.endsWith('/flashcard-workspace.mjs')) return { flashcardWorkspace };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/StudyMath')) return { __esModule: true, default: 'study-math' };
        if (name.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => String(key) });
        throw new Error(name);
    } });
    const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node && typeof node === 'object' ? [node, ...flatten(node.props?.children)] : [];
    const textOf = node => Array.isArray(node) ? node.map(textOf).join('') : node && typeof node === 'object' ? textOf(node.props?.children) : node == null || typeof node === 'boolean' ? '' : String(node);
    const render = () => { cursor = 0; return flatten(module.exports.default()); };
    return { render, textOf, click(label) { const node = render().find(node => node.type === 'button' && textOf(node).includes(label)); assert.ok(node, label); node.props.onClick(); } };
}

test('Flashcards first opens a course library, then topic list, then just the chosen deck', () => {
    const h = harness();
    assert.equal(h.render().some(node => node.type === 'study-math'), false);
    assert.ok(h.render().some(node => node.type === 'button' && h.textOf(node).includes('AP Calculus AB')));
    assert.equal(h.render().some(node => node.type === 'button' && h.textOf(node).includes('IELTS Reading')), false);
    h.click('AP Calculus AB');
    assert.equal(h.render().some(node => node.type === 'study-math'), false);
    const topicLabels = h.render().filter(node => node.type === 'button').map(h.textOf);
    assert.ok(topicLabels.findIndex(label => label.includes('Limits')) < topicLabels.findIndex(label => label.includes('Derivatives')));
    h.click('Limits');
    const text = h.render().filter(node => node.type === 'study-math').map(node => node.props.text);
    assert.deepEqual(text, ['First question']);
    const flip = h.render().find(node => node.type === 'button' && node.props['aria-label'] === 'Reveal answer');
    assert.equal(flip.props['aria-pressed'], false);
    flip.props.onClick();
    assert.deepEqual(h.render().filter(node => node.type === 'study-math').map(node => node.props.text), ['First answer']);
});

test('Without an enrollment the page offers courses and only the actor’s personal deck', () => {
    const h = harness({ enrolled: false });
    assert.ok(h.render().some(node => node.type === 'link' && node.props.href === '/courses?tab=catalog'));
    assert.equal(h.render().some(node => node.type === 'button' && h.textOf(node).includes('AP Calculus AB')), false);
    h.click('Open deck');
    assert.deepEqual(h.render().filter(node => node.type === 'study-math').map(node => node.props.text), ['Private question']);
});


test('Administrator learner view still requires enrollment and active qualification', () => {
    const none = harness({ role: 'admin', enrolled: false });
    assert.equal(none.render().some(node => node.type === 'button' && none.textOf(node).includes('AP Calculus AB')), false);
    const mismatch = harness({ enrolled: true, focusId: 'ielts' });
    assert.equal(mismatch.render().some(node => node.type === 'button' && mismatch.textOf(node).includes('AP Calculus AB')), false);
    const match = harness({ enrolled: true, focusId: 'ap' });
    assert.ok(match.render().some(node => node.type === 'button' && match.textOf(node).includes('AP Calculus AB')));
    for (const id of ['university','classrooms']) {
        assert.equal(focus.focusHasCourses(id), false);
        assert.deepEqual(focus.focusCourses(id, courses, [], links), []);
    }
});

const courseCompiled = await swc.transform(readFileSync('app/courses/page.js', 'utf8'), { filename: 'courses-page.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
function courseHarness(initialFocus) {
    const state = [], module = { exports: {} }; let cursor = 0, focusId = initialFocus;
    const react = { Suspense: 'suspense', useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], next => { state[index] = typeof next === 'function' ? next(state[index]) : next; }]; }, useMemo: fn => fn(), useEffect() {}, useRef: value => ({ current: value }) };
    const data = { courses, prepSubjects: [{ id: 'ap-maths', examType: 'AP' }, { id: 'ielts-reading', examType: 'IELTS' }], coursePrepSubjects: links, courseSubtopics: [], courseLectures: [], userCourses: [{ userId: actor.id, courseId: 'maths' }], dataReady: true, dataErrors: [], loading: false };
    vm.runInNewContext(courseCompiled.code, { module, exports: module.exports, window: { history: { replaceState() {} } }, URL, console, require: name => {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
        if (name === 'next/link') return { __esModule: true, default: 'link' };
        if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams() };
        if (name === 'next/dynamic') return { __esModule: true, default: () => 'course-content-manager' };
        if (name.endsWith('/course-content-links.mjs')) return courseContentLinks;
        if (name.endsWith('/course-prep-outline.mjs')) return coursePrepOutline;
        if (name.endsWith('/subject-access.mjs')) return subjectAccessLib;
        if (name.endsWith('/SubjectAccessNotice')) return { __esModule: true, default: 'access-notice' };
        if (name.endsWith('/AuthContext')) return { useAuth: () => ({ user: actor }) };
        if (name.endsWith('/DataContext')) return { useData: () => data };
        if (name.endsWith('/LanguageContext')) return { useLanguage: () => ({ language: 'en' }) };
        if (name.endsWith('/workspace-focus.mjs')) return focus;
        if (name.endsWith('/use-workspace-focus')) return { useWorkspaceFocus: () => ({ focus: focus.workspaceFocus(focusId), ready: true, selectFocus: id => { focusId = id; } }) };
        if (name.endsWith('/WorkspaceFocusSelect')) return { __esModule: true, default: 'focus-select' };
        if (name.endsWith('/use-course-lesson')) return { useCourseLesson: () => ({}) };
        if (name.endsWith('/LessonReader')) return { __esModule: true, default: 'reader' };
        if (name.endsWith('/CourseOutline')) return { __esModule: true, default: 'course-outline' };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/prep-navigation.mjs')) return { coursePrepHref: () => null, courseStudyProgress: () => 0 };
        if (name.endsWith('/learning-navigation.mjs')) return learningNavigation;
        if (name.endsWith('.module.css')) return new Proxy({}, { get: (_, key) => String(key) });
        throw new Error(name);
    } });
    const flatten = node => Array.isArray(node) ? node.flatMap(flatten) : node && typeof node === 'object' ? [node, ...flatten(node.props?.children)] : [];
    const textOf = node => Array.isArray(node) ? node.map(textOf).join('') : node && typeof node === 'object' ? textOf(node.props?.children) : node == null || typeof node === 'boolean' ? '' : String(node);
    const render = () => { cursor = 0; const boundary = module.exports.default(); return flatten(boundary.props.children.type(boundary.props.children.props)); };
    return { render, textOf, click(label) { const button = render().find(node => node.type === 'button' && textOf(node).startsWith(label)); assert.ok(button, label); button.props.onClick(); } };
}
test('Actual course catalog and enrolled cards stay inside the selected qualification and non-course workspaces', () => {
    const selected = courseHarness('ielts');
    assert.equal(selected.render().some(node => node.type === 'h2' && selected.textOf(node) === 'AP Calculus AB'), false);
    selected.click('Browse catalog');
    assert.ok(selected.render().some(node => node.type === 'h2' && selected.textOf(node) === 'IELTS Reading'));
    assert.equal(selected.render().some(node => node.type === 'h2' && selected.textOf(node) === 'AP Calculus AB'), false);
    selected.render().find(node => node.type === 'focus-select').props.selectFocus('ap');
    selected.click('My courses');
    assert.ok(selected.render().some(node => node.type === 'h2' && selected.textOf(node) === 'AP Calculus AB'));
    for (const id of ['university', 'classrooms']) {
        selected.render().find(node => node.type === 'focus-select').props.selectFocus(id);
        assert.equal(selected.render().some(node => node.type === 'article'), false);
        assert.ok(selected.render().some(node => node.type === 'link' && node.props.href === focus.workspaceFocus(id).href));
    }
});

function courseDeepLinkHarness(savedFocus, query = 'course=reading&lesson=reading-lesson') {
    const hooks = [], effects = [], selections = [], module = { exports: {} };
    let cursor = 0, focusId = savedFocus, focusReady = false, dirty = false, output;
    const same = (a,b) => a && b && a.length === b.length && a.every((value,index) => Object.is(value,b[index]));
    const react = {
        Suspense: 'suspense',
        useState(initial) { const index=cursor++; hooks[index] ??= { value: initial }; return [hooks[index].value, next => { const result=typeof next==='function'?next(hooks[index].value):next; if (!Object.is(result,hooks[index].value)) { hooks[index].value=result; dirty=true; } }]; },
        useRef(value) { const index=cursor++; return hooks[index] ??= { current: value }; },
        useMemo(fn,deps) { const index=cursor++; if (!hooks[index] || !same(hooks[index].deps,deps)) hooks[index]={deps,value:fn()}; return hooks[index].value; },
        useEffect(fn,deps) { const index=cursor++; if (!hooks[index] || !same(hooks[index].deps,deps)) { const previous=hooks[index]; hooks[index]={deps}; effects.push(()=>{previous?.cleanup?.();hooks[index].cleanup=fn();}); } },
    };
    const selectFocus=id=>{focusId=id;selections.push(id);dirty=true;};
    const data = { courses: [...courses,{id:'unlinked',title:'Teacher workshop'}], prepSubjects: [{id:'ap-maths',examType:'AP'},{id:'ielts-reading',examType:'IELTS'}], coursePrepSubjects: links,
        courseSubtopics:[{id:'reading-unit',courseId:'reading',title:'Reading unit',ord:1}], courseLectures:[{id:'reading-lesson',subtopicId:'reading-unit',title:'Requested lesson',ord:1}],userCourses:[],dataReady:true,dataErrors:[],loading:false };
    vm.runInNewContext(courseCompiled.code, { module, exports:module.exports, URL, window:{matchMedia:()=>({matches:false}),history:{replaceState(){}}}, require:name=>{
        if(name==='react')return react;
        if(name==='react/jsx-runtime')return {jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})};
        if(name==='next/link')return {__esModule:true,default:'link'};
        if(name==='next/navigation')return {useSearchParams:()=>new URLSearchParams(query)};
        if(name==='next/dynamic')return {__esModule:true,default:()=> 'course-content-manager'};
        if(name.endsWith('/course-content-links.mjs'))return courseContentLinks;
        if(name.endsWith('/course-prep-outline.mjs'))return coursePrepOutline;
        if(name.endsWith('/subject-access.mjs'))return subjectAccessLib;
        if(name.endsWith('/SubjectAccessNotice'))return {__esModule:true,default:'access-notice'};
        if(name.endsWith('/AuthContext'))return {useAuth:()=>({user:actor})};
        if(name.endsWith('/DataContext'))return {useData:()=>data};
        if(name.endsWith('/LanguageContext'))return {useLanguage:()=>({language:'en'})};
        if(name.endsWith('/workspace-focus.mjs'))return focus;
        if(name.endsWith('/use-workspace-focus'))return {useWorkspaceFocus:()=>({focus:focus.workspaceFocus(focusId),ready:focusReady,selectFocus})};
        if(name.endsWith('/WorkspaceFocusSelect'))return {__esModule:true,default:'focus-select'};
        if(name.endsWith('/use-course-lesson'))return {useCourseLesson:()=>({content:'Original lesson content',loading:false})};
        if(name.endsWith('/LessonReader'))return {__esModule:true,default:'reader'};
        if(name.endsWith('/CourseOutline'))return {__esModule:true,default:'course-outline'};
        if(name.endsWith('/AppIcons'))return {ProductIcon:'icon'};
        if(name.endsWith('/prep-navigation.mjs'))return {coursePrepHref:()=>null,courseStudyProgress:()=>0};
        if(name.endsWith('/learning-navigation.mjs'))return learningNavigation;
        if(name.endsWith('.module.css'))return new Proxy({},{get:(_,key)=>String(key)});
        throw Error(name);
    }});
    const flatten=node=>Array.isArray(node)?node.flatMap(flatten):node&&typeof node==='object'?[node,...flatten(node.props?.children)]:[];
    const textOf=node=>Array.isArray(node)?node.map(textOf).join(''):node&&typeof node==='object'?textOf(node.props?.children):node==null||typeof node==='boolean'?'':String(node);
    const render=()=>{let cycles=0;do{dirty=false;cursor=0;const boundary=module.exports.default();output=flatten(boundary.props.children.type(boundary.props.children.props));for(const fn of effects.splice(0))fn();assert.ok(++cycles<20,'Deep-link focus must settle without an effect loop.');}while(dirty);return output;};
    render();
    return {selections,get focusId(){return focusId;},textOf,render,ready(){focusReady=true;return render();},choose(id){selectFocus(id);return render();}};
}

test('Valid course/lesson deep links align an incompatible saved focus once, after focus hydration', () => {
    for(const saved of ['sat','classrooms','university']) {
        const h=courseDeepLinkHarness(saved);
        assert.deepEqual(h.selections,[],'Do not consume the explicit course request before saved focus has loaded.');
        const view=h.ready();assert.equal(h.focusId,'ielts');assert.deepEqual(h.selections,['ielts']);
        assert.ok(view.some(node=>node.type==='h1'&&h.textOf(node)==='IELTS Reading'));
        assert.ok(view.some(node=>node.type==='h2'&&h.textOf(node)==='Requested lesson'));
        h.render();assert.deepEqual(h.selections,['ielts']);
        h.choose('ap');assert.equal(h.focusId,'ap');assert.deepEqual(h.selections,['ielts','ap'],'Later deliberate focus choices must not be overwritten by the already-applied query.');
    }
    const invalid=courseDeepLinkHarness('sat','course=missing');invalid.ready();assert.equal(invalid.focusId,'sat');assert.deepEqual(invalid.selections,[]);
    const unlinked=courseDeepLinkHarness('classrooms','course=unlinked');unlinked.ready();assert.equal(unlinked.focusId,'all');assert.ok(unlinked.render().some(node=>node.type==='h1'&&unlinked.textOf(node)==='Teacher workshop'));
});

const focusHookCompiled = await swc.transform(readFileSync('app/lib/use-workspace-focus.js', 'utf8'), { filename: 'use-workspace-focus.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } });
const flushFocus = async () => { for (let i = 0; i < 6; i++) await new Promise(resolve => setTimeout(resolve, 0)); };
function focusHookHarness() {
    const hooks = [], effects = [], listeners = new Map(), storage = new Map(); let actor = 'first', pathname = '/courses', cursor = 0, value, scheduled = false, disposed = false, blocked = false;
    const same = (a,b) => a && b && a.length === b.length && a.every((item,index) => Object.is(item,b[index]));
    const schedule = () => { if (!disposed && !scheduled) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const index = cursor++; hooks[index] ??= { value: initial }; return [hooks[index].value, next => { const result = typeof next === 'function' ? next(hooks[index].value) : next; if (!Object.is(result,hooks[index].value)) { hooks[index].value = result; schedule(); } }]; },
        useCallback(fn,deps) { const index = cursor++; if (!hooks[index] || !same(hooks[index].deps,deps)) hooks[index] = { deps, fn }; return hooks[index].fn; },
        useEffect(fn,deps) { const index = cursor++; if (!hooks[index] || !same(hooks[index].deps,deps)) { const old = hooks[index]; hooks[index] = { deps }; effects.push(() => { old?.cleanup?.(); hooks[index].cleanup = fn(); }); } },
    };
    const dispatch = event => { for (const callback of listeners.get(event.type) || []) callback(event); };
    const module = { exports: {} };
    vm.runInNewContext(focusHookCompiled.code, { module, exports: module.exports, CustomEvent: class { constructor(type,{detail}) { this.type=type; this.detail=detail; } }, window: {
        localStorage: { getItem(key) { if (blocked) throw Error('Storage unavailable'); return storage.get(key); }, setItem(key,val) { if (blocked) throw Error('Storage unavailable'); storage.set(key,val); } },
        addEventListener(type,fn) { if (!listeners.has(type)) listeners.set(type,new Set()); listeners.get(type).add(fn); }, removeEventListener(type,fn) { listeners.get(type)?.delete(fn); }, dispatchEvent: dispatch,
    }, require: name => name === 'react' ? react : name === 'next/navigation' ? { usePathname: () => pathname } : name === './workspace-focus.mjs' ? focus : (()=>{throw Error(name);})() });
    function render() { cursor=0; value=module.exports.useWorkspaceFocus(actor); for (const effect of effects.splice(0)) effect(); }
    render();
    return { get value() { return value; }, storage, dispatch, block() { blocked=true; }, update(next) { if ('actor' in next) actor=next.actor; if ('pathname' in next) pathname=next.pathname; render(); }, dispose() { disposed=true; for (const hook of hooks) hook?.cleanup?.(); } };
}
test('Shared focus persists across navigation, isolates accounts and survives blocked storage', async () => {
    const h=focusHookHarness();
    try {
        assert.equal(h.value.ready,false); await flushFocus(); assert.equal(h.value.ready,true);
        h.value.selectFocus('sat'); await flushFocus(); assert.equal(h.value.focus.id,'sat');
        h.update({actor:'second'}); assert.equal(h.value.ready,false); assert.equal(h.value.focus.id,'all'); await flushFocus();
        h.storage.set(focus.focusStorageKey('second'),'ielts'); h.dispatch({type:'storage',key:focus.focusStorageKey('second')}); await flushFocus(); assert.equal(h.value.focus.id,'ielts');
        h.update({actor:'first'}); await flushFocus(); assert.equal(h.value.focus.id,'sat');
        for (const pathname of ['/classes', '/university', '/exam-prep/ielts', '/courses']) {
            h.update({ pathname }); await flushFocus(); assert.equal(h.value.focus.id, 'sat');
        }
        h.block(); h.value.selectFocus('a-level'); await flushFocus(); assert.equal(h.value.focus.id,'a-level');
        h.dispatch({type:'focused-workspace-focus-change',detail:{actor:'someone-else',id:'ap'}}); await flushFocus(); assert.equal(h.value.focus.id,'a-level');
    } finally { h.dispose(); }
});
