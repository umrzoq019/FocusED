import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { revealOutlineItem } from '../app/lib/outline-navigation.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/components/CourseOutline.js', 'utf8'), {
    filename: 'CourseOutline.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' },
});
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
function harness(extra = {}) {
    let props = { units: [{ id: 'one', title: '1. First unit' }, { id: 'two', title: '2. Later unit' }, { id: 'empty', title: '3. New unit' }], lessons: Array.from({ length: 10 }, (_, i) => ({ id: 'l' + i, subtopicId: i < 5 ? 'one' : 'two', title: 'Lesson ' + i })), completed: new Set(['l0', 'l7']), lessonId: 'l0', onSelect: id => selected.push(id), ...extra };
    const hooks = [], effects = [], selected = [], module = { exports: {} };
    let cursor = 0, tree;
    const same = (a, b) => a && a.length === b.length && a.every((value, i) => Object.is(value, b[i]));
    const react = {
        useId: () => ':outline:',
        useState(initial) { const i = cursor++; hooks[i] ??= { value: typeof initial === 'function' ? initial() : initial }; return [hooks[i].value, next => { hooks[i].value = typeof next === 'function' ? next(hooks[i].value) : next; }]; },
        useRef(initial) { return hooks[cursor++] ??= { current: initial }; },
        useMemo(fn, deps) { const i = cursor++; if (!hooks[i] || !same(hooks[i].deps, deps)) hooks[i] = { deps, value: fn() }; return hooks[i].value; },
        useEffect(fn, deps) { const i = cursor++; if (!hooks[i] || !same(hooks[i].deps, deps)) { hooks[i] = { deps }; effects.push(fn); } },
    };
    const jsx = (type, properties) => ({ type, props: properties });
    vm.runInNewContext(code, { module, exports: module.exports, require: name => name === 'react' ? react : name === 'react/jsx-runtime' ? { jsx, jsxs: jsx } : name.endsWith('/AppIcons') || name === './AppIcons' ? { ProductIcon: 'icon' } : name.endsWith('/outline-navigation.mjs') ? { revealOutlineItem } : name.endsWith('.module.css') ? { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) } : (() => { throw Error(name); })() });
    function render() { cursor = 0; tree = module.exports.default(props); for (const fn of effects.splice(0)) fn(); cursor = 0; tree = module.exports.default(props); }
    render();
    return {
        get tree() { return tree; }, selected,
        update(next) { props = { ...props, ...next }; render(); },
        unit(title) { return nodes(tree).find(node => node.type === 'details' && text(node).includes(title)); },
        toggle(title, open) { this.unit(title).props.onToggle({ currentTarget: { open } }); render(); },
        search(query) { nodes(tree).find(node => node.type === 'input').props.onChange({ target: { value: query } }); render(); },
    };
}

test('Course outline retains lesson order, highlights selection and exposes truthful completion counts', () => {
    const h = harness();
    const buttons = nodes(h.tree).filter(node => node.type === 'button');
    assert.deepEqual(buttons.map(text), Array.from({ length: 10 }, (_, i) => 'Lesson ' + i));
    assert.equal(buttons.filter(button => button.props['aria-current'] === 'step').length, 1);
    assert.equal(text(buttons.find(button => button.props['aria-current'])), 'Lesson 0');
    buttons[7].props.onClick(); assert.deepEqual(h.selected, ['l7']);
    assert.ok(text(h.unit('1. First unit')).includes('1/5'));
    assert.ok(text(h.unit('3. New unit')).includes('No lessons yet'));
});

test('User-expanded chapters survive progress rerenders and changing the current lesson reveals its chapter', () => {
    const h = harness();
    assert.equal(h.unit('1. First unit').props.open, true);
    assert.equal(h.unit('2. Later unit').props.open, false);
    h.toggle('2. Later unit', true);
    h.update({ completed: new Set(['l0', 'l1']) });
    assert.equal(h.unit('2. Later unit').props.open, true);
    h.toggle('1. First unit', false);
    h.update({ completed: new Set(['l0', 'l1', 'l2']) });
    assert.equal(h.unit('1. First unit').props.open, false, 'A deliberate collapse stays collapsed.');
    h.update({ lessonId: 'l1' });
    assert.equal(h.unit('1. First unit').props.open, false, 'Moving within the same chapter does not override an explicit collapse.');
    h.update({ lessonId: 'l7' });
    assert.equal(h.unit('2. Later unit').props.open, true);
    h.update({ lessonId: 'l2' });
    assert.equal(h.unit('1. First unit').props.open, true);
});

test('Searching lessons keeps original course progress and chapter order, then restores prior expansion', () => {
    const h = harness();
    h.search('lesson 7');
    assert.equal(nodes(h.tree).filter(node => node.type === 'details').length, 1);
    assert.equal(h.unit('2. Later unit').props.open, true);
    assert.ok(text(h.tree).includes('1/5'), 'Search must not show a filtered subset as the full progress denominator.');
    assert.deepEqual(nodes(h.tree).filter(node => node.type === 'button').map(text), ['Lesson 7']);
    h.search('later UNIT'); assert.equal(nodes(h.tree).filter(node => node.type === 'button').length, 5);
    h.search('unavailable chapter'); assert.ok(text(h.tree).includes('No matching units or lessons.'));
    h.search(''); assert.equal(h.unit('2. Later unit').props.open, false);
    assert.equal(h.unit('1. First unit').props.open, true);
});

test('An empty outline distinguishes loading, has a keyboard scroll region and supports all interface languages', () => {
    const h = harness({ units: [], lessons: [], loading: true });
    assert.ok(text(h.tree).includes('Loading curriculum'));
    assert.equal(nodes(h.tree).find(node => node.type === 'nav').props.tabIndex, 0);
    h.update({ loading: false }); assert.ok(text(h.tree).includes('Your teacher has not added lessons yet.'));
    for (const language of ['uz', 'ru', 'ko', 'zh']) {
        h.update({ language }); assert.ok(!text(h.tree).includes('Your teacher has not added lessons yet.'));
        const heading = nodes(h.tree).find(node => node.type === 'h2');
        assert.equal(h.tree.props['aria-labelledby'], heading.props.id);
    }
    h.update({ hidden: true }); assert.equal(h.tree.props.hidden, true);
});

test('Resuming later chapters scrolls only the local outline and leaves already-visible items still', () => {
    const item = { getBoundingClientRect: () => ({ top: 800, bottom: 844, left: 20, right: 220 }) };
    const scroller = { scrollTop: 0, scrollLeft: 0, clientHeight: 400, scrollHeight: 1600, clientWidth: 250, scrollWidth: 250, contains: node => node === item, getBoundingClientRect: () => ({ top: 100, bottom: 500, left: 0, right: 250 }) };
    revealOutlineItem(scroller, item); assert.equal(scroller.scrollTop, 352);
    item.getBoundingClientRect = () => ({ top: 110, bottom: 154, left: 20, right: 220 });
    revealOutlineItem(scroller, item); assert.equal(scroller.scrollTop, 352);
    item.getBoundingClientRect = () => ({ top: 30, bottom: 74, left: 20, right: 220 });
    revealOutlineItem(scroller, item); assert.equal(scroller.scrollTop, 274);
    revealOutlineItem(scroller, null); revealOutlineItem(null, item);
    scroller.contains = () => false; revealOutlineItem(scroller, item); assert.equal(scroller.scrollTop, 274);
});

test('Mobile outlines are bounded and long unbroken labels can wrap without widening the material column', () => {
    const css = readFileSync('app/components/course-outline.module.css', 'utf8');
    assert.match(css, /@media\(max-width:1050px\)[\s\S]*max-height:\s*min\(440px, 55dvh\)/);
    assert.match(css, /\.unitTitle[^}]*min-width:\s*0[^}]*overflow-wrap:\s*anywhere/);
    assert.match(css, /\.list[^}]*overflow-y:\s*auto/);
    const prep = readFileSync('app/exam-prep/[type]/prep.module.css', 'utf8');
    assert.match(prep, /\.studyNavigation[^}]*max-height:[^}]*overflow-y:\s*auto/);
});
