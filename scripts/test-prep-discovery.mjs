import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as discovery from '../app/exam-prep/discovery.mjs';
import * as navigation from '../app/lib/prep-navigation.mjs';
import * as papers from '../app/lib/official-papers.mjs';
import { officialPaperCatalog } from '../content/official-paper-catalog.mjs';
import * as copy from '../app/exam-prep/library-copy.mjs';
import { discoveryCopy } from '../app/exam-prep/discovery-copy.mjs';
import { UZBEKISTAN_PRACTICE } from '../app/lib/uzbekistan-assessments.mjs';

const data = {
    prepSubjects: [{ id: 'math', examType: 'SAT', name: 'SAT Mathematics' }, { id: 'reading', examType: 'IELTS', name: 'Academic Reading' }, { id: 'unknown', examType: 'Unknown', name: 'Unpublished' }],
    prepUnits: [{ id: 'linear', subjectId: 'math', name: 'Linear equations', ord: 1 }, { id: 'algebra', subjectId: 'math', name: 'Advanced algebra', ord: 2 }, { id: 'read', subjectId: 'reading', name: 'Reading strategies', ord: 1 }, { id: 'orphan', subjectId: 'missing', name: 'Orphan' }],
    prepMaterials: [{ id: 'lesson', unitId: 'linear', title: 'Simultaneous equations' }, { id: 'second', unitId: 'algebra', title: 'Quadratic methods' }, { id: 'orphan-material', unitId: 'orphan', title: 'Not visible' }],
};
const index = discovery.buildDiscoveryIndex({ subjects: data.prepSubjects, units: data.prepUnits, materials: data.prepMaterials, labels: copy.libraryCopy.en.labels, paperCounts: { IELTS: 2 } });
const select = patch => discovery.discover(index, { ...discovery.DISCOVERY_DEFAULTS, ...patch });

test('Search joins exam, subject, topic and resource titles without fetching content or admitting orphan metadata', () => {
    const before = JSON.stringify(data);
    const result = select({ query: 'SAT simultaneous' });
    assert.deepEqual(result.routes.map(row => row.type), ['SAT']);
    assert.deepEqual(result.topics.map(row => row.id), ['linear']);
    assert.equal(result.topics[0].href, '/exam-prep/sat?subject=math&unit=linear&view=study');
    assert.equal(result.routes[0].resourceCount, 2);
    assert.equal(result.routes[0].units.length, 2);
    assert.equal(select({ query: 'Orphan' }).routes.length, 0);
    assert.equal(JSON.stringify(data), before);
});

test('Availability filters, natural sorting and empty results reflect actual metadata', () => {
    assert.deepEqual(select({ availability: 'topics', sort: 'topics' }).routes.map(row => row.type), ['SAT', 'IELTS']);
    assert.deepEqual(select({ availability: 'papers' }).routes.map(row => row.type), ['IELTS']);
    assert.deepEqual(select({ availability: 'resources' }).routes.map(row => row.type), ['SAT']);
    assert.deepEqual(select({ availability: 'papers', query: 'SAT' }).routes, []);
    assert.deepEqual(discovery.sortedTopics(data.prepUnits.slice(0, 2), '', 'name').map(row => row.id), ['algebra', 'linear']);
    assert.deepEqual(discovery.sortedTopics(data.prepUnits.slice(0, 2), '', 'recommended').map(row => row.id), ['linear', 'algebra']);
    assert.equal(discovery.matchesSearch('AS & A-level: Café fractions', 'a level cafe'), true);
    assert.equal(discovery.matchesSearch('Reading comprehension', 'reading algebra'), false);
});

test('Recommended results surface usable lessons ahead of empty outlines, while A–Z applies to topic names', () => {
    const fixture = discovery.buildDiscoveryIndex({ subjects: data.prepSubjects, units: [
        { id: 'empty', subjectId: 'math', name: 'Algebra outline', ord: 1 },
        { id: 'complete', subjectId: 'math', name: 'Worked algebra', ord: 2 },
    ], materials: [{ id: 'read', unitId: 'complete', title: 'A complete lesson' }] });
    assert.deepEqual(discovery.discover(fixture, { ...discovery.DISCOVERY_DEFAULTS, query: 'algebra' }).topics.map(row => row.id), ['complete', 'empty']);
    assert.deepEqual(discovery.discover(fixture, { ...discovery.DISCOVERY_DEFAULTS, query: 'algebra', sort: 'name' }).topics.map(row => row.id), ['empty', 'complete']);
    assert.deepEqual(discovery.discover(fixture, { ...discovery.DISCOVERY_DEFAULTS, query: 'algebra', availability: 'resources' }).topics.map(row => row.id), ['complete']);
});

test('Shareable state bounds and encodes search, ignores invalid filters and preserves attribution on reset', () => {
    const search = discovery.discoverySearch('utm_source=school&sort=invalid', { query: 'SAT & algebra / #', availability: 'topics', sort: 'name' });
    assert.deepEqual(discovery.readDiscovery(search), { query: 'SAT & algebra / #', availability: 'topics', sort: 'name' });
    assert.equal(new URLSearchParams(search).get('utm_source'), 'school');
    assert.equal(discovery.discoverySearch(search, discovery.DISCOVERY_DEFAULTS), 'utm_source=school');
    assert.deepEqual(discovery.readDiscovery('available=__proto__&sort=bogus'), discovery.DISCOVERY_DEFAULTS);
    assert.equal(discovery.readDiscovery('q=' + 'a'.repeat(300)).query.length, 160);
});

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const { code } = await swc.transform(readFileSync('app/exam-prep/page.js', 'utf8'), { filename: 'page.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
function harness(search = '') {
    let tree, cursor = 0;
    const hooks = [], writes = [], location = { pathname: '/exam-prep', search: search ? '?' + search : '', hash: '' };
    const react = { Suspense: 'suspense', useMemo: fn => fn(), useState(initial) { const i = cursor++; hooks[i] ??= { value: initial }; return [hooks[i].value, next => { hooks[i].value = typeof next === 'function' ? next(hooks[i].value) : next; render(); }]; } };
    const jsx = (type, props) => ({ type, props }), module = { exports: {} };
    const window = { location, history: { replaceState(_state, _title, href) { writes.push(href); location.search = new URL(href, 'https://focused.test').search; render(); } } };
    vm.runInNewContext(code, { module, exports: module.exports, window, require: name => {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
        if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams(location.search) };
        if (name === 'next/link') return { __esModule: true, default: 'link' };
        if (name === 'next/dynamic') return { __esModule: true, default: () => 'checker' };
        if (name.includes('AuthContext')) return { useAuth: () => ({ user: null }) };
        if (name.includes('DataContext')) return { useData: () => ({ ...data, loading: false }) };
        if (name.includes('LanguageContext')) return { useLanguage: () => ({ language: 'en' }) };
        if (name.endsWith('/AppIcons')) return { ProductIcon: 'icon' };
        if (name.endsWith('/official-paper-catalog.mjs')) return { officialPaperCatalog };
        if (name.endsWith('/official-papers.mjs')) return papers;
        if (name.endsWith('/prep-navigation.mjs')) return navigation;
        if (name.endsWith('/uzbekistan-assessments.mjs')) return { UZBEKISTAN_PRACTICE };
        if (name.endsWith('/discovery.mjs')) return discovery;
        if (name.endsWith('/discovery-copy.mjs')) return { discoveryCopy };
        if (name.endsWith('/library-copy.mjs')) return copy;
        if (name.endsWith('.css')) return { __esModule: true, default: {} };
        throw Error(name);
    } });
    function render() { cursor = 0; tree = module.exports.PrepLibrary(); }
    render();
    return { writes, get tree() { return tree; }, get search() { return location.search; }, change(type, value, position = 0) { nodes(tree).filter(node => node.type === type)[position].props.onChange({ target: { value } }); }, reset() { nodes(tree).find(node => node.type === 'button' && text(node) === discoveryCopy.en.clear).props.onClick(); } };
}

test('The homepage GET query immediately renders real direct topic links; editing filters updates the URL and reset recovers results', () => {
    const h = harness('utm_source=homepage&q=SAT+simultaneous');
    assert.ok(nodes(h.tree).some(node => node.props?.href === UZBEKISTAN_PRACTICE));
    assert.match(text(h.tree), /1 matching topics/);
    assert.ok(nodes(h.tree).some(node => node.type === 'link' && node.props.href === '/exam-prep/sat?subject=math&unit=linear&view=study'));
    assert.equal(h.writes.length, 0);
    h.change('select', 'papers');
    assert.match(text(h.tree), /No matches yet/);
    assert.equal(new URLSearchParams(h.search).get('available'), 'papers');
    h.reset();
    assert.equal(h.search, '?utm_source=homepage');
    assert.match(text(h.tree), /8 preparation routes/);
    assert.doesNotMatch(text(h.tree), /Duolingo English Test/);
    assert.ok(nodes(h.tree).some(node => node.type === 'span' && text(node) === '1 subject'));
    h.change('input', 'SAT quadratic');
    assert.ok(nodes(h.tree).some(node => node.type === 'link' && node.props.href === '/exam-prep/sat?subject=math&unit=algebra&view=study'));
    assert.equal(new URLSearchParams(h.search).get('q'), 'SAT quadratic');
});
