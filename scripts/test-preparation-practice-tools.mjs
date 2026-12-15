import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { preparationPracticeCopy } from '../app/lib/preparation-practice-copy.mjs';
import { practiceEntryCopy } from '../app/lib/practice-entry-copy.mjs';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/components/PreparationPracticeTools.js', 'utf8'), { filename: 'PreparationPracticeTools.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
const same = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setTimeout(resolve, 0)); };

function harness(initial = {}) {
    let props = { examType: 'sat', actor: 'owner-a', ...initial }, tree, cursor = 0, scheduled = false;
    const hooks = [], effects = [];
    const schedule = () => { if (!scheduled) { scheduled = true; queueMicrotask(() => { scheduled = false; render(); }); } };
    const react = {
        useState(initial) { const at = cursor++; hooks[at] ??= { value: initial }; return [hooks[at].value, next => { const value = typeof next === 'function' ? next(hooks[at].value) : next; if (value !== hooks[at].value) { hooks[at].value = value; schedule(); } }]; },
        useEffect(fn, deps) { const at = cursor++; if (!same(hooks[at]?.deps, deps)) { hooks[at] = { deps }; effects.push(fn); } },
    };
    const module = { exports: {} }, jsx = (type, props) => ({ type, props });
    vm.runInNewContext(code, { module, exports: module.exports, require(name) {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
        if (name === 'next/dynamic') return { __esModule: true, default: loader => loader.toString().includes('IeltsListeningPractice') ? 'listening-lab' : 'sat-lab' };
        if (name === 'next/link') return { __esModule: true, default: 'link' };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/preparation-practice-copy.mjs')) return { preparationPracticeCopy };
        if (name.endsWith('/practice-entry-copy.mjs')) return { practiceEntryCopy };
        if (name.endsWith('.css')) return { __esModule: true, default: {} };
        if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
        throw new Error('Unexpected dependency ' + name);
    } });
    function render() { cursor = 0; tree = module.exports.default(props); for (const effect of effects.splice(0)) effect(); }
    render();
    return { get tree() { return tree; }, get button() { return nodes(tree).find(node => node.type === 'button'); }, get labs() { return nodes(tree).filter(node => ['sat-lab', 'listening-lab'].includes(node.type)); }, get panel() { return nodes(tree).find(node => node.props?.id === 'preparation-' + props.examType + '-practice'); }, update(next) { props = { ...props, ...next }; render(); }, click() { this.button.props.onClick(); } };
}

test('Practice tools do not mount banks before the learner explicitly opens them', async () => {
    for (const examType of ['sat', 'ielts']) {
        const h = harness({ examType }); await flush();
        assert.equal(h.labs.length, 0); assert.equal(h.panel.props.hidden, true);
        assert.equal(h.button.props['aria-expanded'], false);
        assert.equal(h.button.props['aria-controls'], h.panel.props.id);
        h.click(); await flush();
        assert.equal(h.labs.length, 1); assert.equal(h.panel.props.hidden, false);
        assert.equal(h.labs[0].props.actor, 'owner-a');
    }
});

test('Hiding and reopening practice retain the mounted exam instance for its running timer/audio', async () => {
    for (const examType of ['sat', 'ielts']) {
        const h = harness({ examType }); h.click(); await flush();
        const type = h.labs[0].type;
        h.click(); await flush();
        assert.equal(h.panel.props.hidden, true); assert.equal(h.labs.length, 1); assert.equal(h.labs[0].type, type);
        assert.match(text(h.tree), /keeps active audio and timers running/);
        h.click(); await flush(); assert.equal(h.panel.props.hidden, false); assert.equal(h.labs[0].type, type);
    }
});

test('Legacy listening Practice links open the same lab, while topic/view changes never discard it', async () => {
    const h = harness({ examType: 'ielts', autoOpenListening: true }); await flush();
    assert.equal(h.labs[0].type, 'listening-lab'); assert.equal(h.panel.props.hidden, false);
    h.update({ autoOpenListening: false }); await flush();
    assert.equal(h.labs.length, 1); assert.equal(h.panel.props.hidden, false);
    h.click(); await flush(); assert.equal(h.panel.props.hidden, true);
    h.update({ autoOpenListening: true }); await flush();
    assert.equal(h.labs.length, 1); assert.equal(h.panel.props.hidden, false);
});

test('Every supported language has explicit practice labels, scope limits and timer guidance', async () => {
    for (const language of ['en', 'uz', 'ru', 'ko', 'zh']) {
        for (const examType of ['sat', 'ielts']) {
            const h = harness({ language, examType }); h.click(); await flush();
            const copy = preparationPracticeCopy[language], tool = examType === 'sat' ? copy.sat : copy.ielts;
            assert.ok(text(h.tree).includes(tool.title)); assert.ok(text(h.tree).includes(tool.scope));
            assert.ok(text(h.tree).includes(copy.running)); assert.ok(text(h.tree).includes(copy.hide));
            const hub = nodes(h.tree).find(node => node.type === 'link');
            assert.equal(hub.props.href, examType === 'sat' ? '/mock-exams/sat' : '/mock-exams/ielts');
            assert.ok(text(hub).includes(practiceEntryCopy[language].all));
        }
    }
});
