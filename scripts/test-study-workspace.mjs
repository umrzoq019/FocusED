import * as practiceRecall from '../app/lib/practice-recall.mjs';
import * as studyMaterials from '../app/lib/study-materials.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { orderedStudyMaterials } from '../app/lib/study-materials.mjs';
import * as studySession from '../app/lib/study-session.mjs';
import { PREP_LESSON_ORDER } from '../app/lib/prep-lesson-order.mjs';
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from '../content/cambridge-computer-science.mjs';
import { buildInternationalTables } from './lib/international-prep-import.mjs';
import { CMS, makeDraft, validateDraft } from '../app/admin/model.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const source = readFileSync('app/exam-prep/[type]/PreparationWorkspace.js', 'utf8') + '\nexport { StudyMaterials, COPY };';
const { code } = await swc.transform(source, { filename: 'page.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);

function harness({ storage = new Map(), actor = 'owner-a', unitId = 'unit-a', failStorage = false } = {}) {
    let props = { actor, unitId, materials: [{ id: 'one', title: 'First lesson', content: 'First teaching' }, { id: 'two', title: 'Second lesson', content: 'Second teaching' }, { id: 'guide', title: 'Start here: syllabus, scope and study order', content: 'Overview' }, { id: 'source', title: 'Official source', url: 'https://ielts.org/' }], questions: [{ id: 'question' }], flashcards: [], flashcardsRequireSignIn: true, flashcardsSignInHref: '/login?next=unit-a', language: 'en', onPractice() {}, onCards() {} };
    const hooks = [], effects = []; let cursor = 0, tree;
    const react = {
        useState(initial) { const index = cursor++; hooks[index] ??= { value: initial }; return [hooks[index].value, next => { hooks[index].value = typeof next === 'function' ? next(hooks[index].value) : next; render(); }]; },
        useRef(initial) { const index = cursor++; return hooks[index] ??= { current: initial }; },
        useEffect(effect, dependencies) { const index = cursor++; if (!hooks[index] || dependencies.some((value, position) => value !== hooks[index].dependencies[position])) { hooks[index] = { dependencies }; effects.push(effect); } },
    };
    const jsx = (type, properties) => ({ type, props: properties });
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, localStorage: { getItem(key) { if (failStorage) throw Error('blocked'); return storage.get(key) || null; }, setItem(key,value) { if (failStorage) throw Error('blocked'); storage.set(key,value); } }, require: name => { if(name.endsWith('practice-recall.mjs')) return practiceRecall; if(name.endsWith('study-materials.mjs')) return studyMaterials;
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
        if (name === 'next/link') return { __esModule: true, default: 'link' };
        if (name === 'next/dynamic') return { __esModule: true, default: loader => loader.toString().includes('LessonReader') ? 'lesson-reader' : 'study-math' };
        if (name.endsWith('/LessonReader')) return { __esModule: true, default: 'lesson-reader' };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/study-session.mjs')) return studySession;
        return {};
    } });
    function render() { cursor = 0; tree = module.exports.StudyMaterials({ ...props, copy: module.exports.COPY[props.language] }); for (const effect of effects.splice(0)) effect(); }
    render();
    return { get tree() { return tree; }, get reader() { return nodes(tree).filter(node => node.type === 'lesson-reader'); }, update(next) { props = { ...props, ...next }; render(); }, button(label) { const button = nodes(tree).find(node => node.type === 'button' && text(node).includes(label)); assert.ok(button, label); return button; }, click(label) { this.button(label).props.onClick(); } };
}

test('One teaching lesson opens immediately; previous/next and guide navigation replace its reader', () => {
    const workspace = harness();
    assert.equal(workspace.reader.length, 1); assert.equal(workspace.reader[0].props.content, 'First teaching');
    workspace.click('Next lesson'); assert.equal(workspace.reader.length, 1); assert.equal(workspace.reader[0].props.content, 'Second teaching');
    workspace.click('Previous lesson'); assert.equal(workspace.reader[0].props.content, 'First teaching');
    workspace.click('Start here: syllabus'); assert.equal(workspace.reader[0].props.content, 'Overview');
    assert.equal(workspace.button('Previous lesson').props.disabled, true);
});

test('Reference links are separate from lesson readers, and guests have a safe flashcard sign-in destination', () => {
    const workspace = harness(), links = nodes(workspace.tree).filter(node => node.type === 'a');
    assert.equal(links.length, 1); assert.equal(links[0].props.href, 'https://ielts.org/'); assert.equal(links[0].props.rel, 'noopener noreferrer');
    assert.equal(nodes(workspace.tree).find(node => node.type === 'link').props.href, '/login?next=unit-a');
});

test('Actor or unit changes clear selection immediately and reject stale lesson callbacks', () => {
    const workspace = harness(), stale = workspace.button('Second lesson').props.onClick;
    workspace.click('Second lesson'); workspace.update({ actor: 'owner-b' });
    assert.equal(workspace.reader[0].props.content, 'First teaching'); stale(); assert.equal(workspace.reader[0].props.content, 'First teaching');
    workspace.click('Second lesson'); workspace.update({ unitId: 'unit-b' }); assert.equal(workspace.reader[0].props.content, 'First teaching');
});

test('Returning from practice keeps the selected lesson and its reader session key', () => {
    const workspace = harness();
    workspace.click('Second lesson');
    const selected = workspace.reader[0];
    workspace.update({ active: false });
    assert.equal(workspace.reader[0].props.content, 'Second teaching');
    workspace.update({ active: true });
    assert.equal(workspace.reader[0].props.content, 'Second teaching');
    assert.equal(workspace.reader[0].props.sessionKey, selected.props.sessionKey);
    assert.equal(workspace.reader[0].props.title, selected.props.title);
});

test('A fresh reader resumes only the current account and unit, with safe removed-lesson fallback', () => {
    const storage = new Map(), first = harness({ storage });
    first.click('Second lesson');
    assert.equal(harness({ storage }).reader[0].props.title, 'Second lesson');
    assert.equal(harness({ storage, actor: 'owner-b' }).reader[0].props.title, 'First lesson');
    assert.equal(harness({ storage, unitId: 'other-unit' }).reader[0].props.title, 'First lesson');
    const reopened = harness({ storage });
    reopened.update({ materials: [{ id: 'one', title: 'First lesson', content: 'Revised teaching' }] });
    assert.equal(reopened.reader[0].props.title, 'First lesson');
    assert.equal(reopened.reader[0].props.content, 'Revised teaching');
    storage.set(studySession.lessonResumeKey('owner-a', 'unit-a'), '{broken');
    assert.equal(harness({ storage }).reader[0].props.title, 'First lesson');
});

test('Guest and blocked-storage lesson navigation stays usable without storing guest selections', () => {
    const storage = new Map(), guest = harness({ storage, actor: 'guest' });
    guest.click('Second lesson'); assert.equal(guest.reader[0].props.title, 'Second lesson');
    assert.equal(storage.size, 0); assert.equal(harness({ storage, actor: 'guest' }).reader[0].props.title, 'First lesson');
    const blocked = harness({ failStorage: true }); blocked.click('Second lesson');
    assert.equal(blocked.reader[0].props.title, 'Second lesson');
    assert.equal(studySession.lessonResumeKey('guest', 'unit-a'), null);
    assert.notEqual(studySession.lessonResumeKey('a:b','c'), studySession.lessonResumeKey('a','b:c'));
});

test('Native Cambridge lessons follow authored teaching order; administrator overrides take precedence without mutating data', () => {
    const materials = buildInternationalTables(CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS).prep_materials.filter(row => row.id.includes('-lesson-')).map(row => ({ ...row, url: row.url }));
    assert.ok(materials.length >= 5); const firstTwo = materials.slice(0, 2), shuffled = [...firstTwo].reverse(), before = JSON.stringify(shuffled);
    assert.ok(PREP_LESSON_ORDER[firstTwo[0].id] < PREP_LESSON_ORDER[firstTwo[1].id]);
    assert.deepEqual(orderedStudyMaterials(shuffled).map(row => row.id), firstTwo.map(row => row.id)); assert.equal(JSON.stringify(shuffled), before);
    assert.equal(orderedStudyMaterials([{ ...firstTwo[0], sortOrder: 30 }, { ...firstTwo[1], sortOrder: 0 }])[0].id, firstTwo[1].id);
    assert.ok(CMS.prep_materials.fields.some(field => field.key === 'sort_order'));
    const draft = makeDraft('prep_materials', { id: 'resource', unitId: 'unit', title: 'Test', type: 'Text', url: 'Teaching', sortOrder: 25 });
    assert.equal(draft.sort_order, 25); assert.equal(validateDraft('prep_materials', draft).sort_order, 25);
});
