import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as library from '../content/uzbek-national-resources.mjs';
import * as publicSite from '../app/lib/public-site.mjs';
import { nationalCourseCatalog } from '../app/lib/national-course-catalog.mjs';
import { UZBEKISTAN_PRACTICE } from '../app/lib/uzbekistan-assessments.mjs';

const { nationalResources, filterNationalResources, parseNationalLibraryFilters } = library;

test('Every catalog record identifies its source, verification date and honest edition evidence', () => {
    assert.ok(nationalResources.length >= 20);
    assert.equal(new Set(nationalResources.map(resource => resource.id)).size, nationalResources.length);
    const officialHosts = new Set(['gov.uz', 'api-portal.gov.uz']);
    for (const resource of nationalResources) {
        assert.ok(resource.title && resource.summary && resource.subject && resource.yearEvidence);
        assert.ok(Object.hasOwn(library.NATIONAL_RESOURCE_CATEGORIES, resource.category));
        assert.equal(resource.checkedAt, '2026-11-04');
        assert.equal(new URL(resource.url).protocol, 'https:');
        assert.equal(new URL(resource.sourceUrl).protocol, 'https:');
        assert.ok(resource.year === null || (Number.isInteger(resource.year) && resource.year >= 2022));
        if (resource.sourceType === 'official') {
            assert.ok(officialHosts.has(new URL(resource.url).hostname));
            assert.equal(new URL(resource.sourceUrl).hostname, 'gov.uz');
        } else {
            assert.equal(resource.sourceType, 'mirror');
            assert.equal(new URL(resource.url).hostname, 'static.oliygoh.uz');
            assert.equal(new URL(resource.sourceUrl).hostname, 'oliygoh.uz');
            assert.ok(resource.sourceName.includes('tashqi nusxa'));
        }
        if (resource.category === 'textbook') {
            assert.ok(resource.year >= 2022);
            assert.ok(resource.grades.length > 0);
            assert.match(resource.yearEvidence, /PDF|[Tt]itul/);
        }
    }
    assert.equal(nationalResources.find(resource => resource.id === 'ict-10-11-2023').grades.join(','), '10,11');
    assert.ok(nationalResources.some(resource => resource.category === 'textbook' && resource.year === 2026));
});

test('Upload-path years do not become publication years or pass the 2022+ filter', () => {
    const undated = nationalResources.filter(resource => ['national-certificate', 'cefr'].includes(resource.category));
    assert.ok(undated.length >= 9);
    assert.ok(undated.every(resource => resource.year === null));
    assert.ok(undated.some(resource => /\/2025\//.test(resource.url)));
    const dated = filterNationalResources(nationalResources, { year: '2022+' });
    assert.ok(dated.length >= 13);
    assert.ok(dated.every(resource => resource.year !== null && resource.year >= 2022));
    assert.deepEqual(new Set(filterNationalResources(nationalResources, { year: 'unknown' }).map(resource => resource.id)), new Set(undated.map(resource => resource.id)));
});

test('Search tolerates Uzbek apostrophe variants and combines filters without mutating the catalog', () => {
    assert.equal(library.normalizeNationalSearch("O‘zbek o'zbek oʻzbek oʼzbek"), 'ozbek ozbek ozbek ozbek');
    const original = nationalResources.map(resource => resource.id);
    const result = filterNationalResources(nationalResources, { category: 'textbook', subject: 'Matematika', grade: '7', year: '2022+', query: 'algebra' });
    assert.ok(result.some(resource => resource.id === 'algebra-7-2022'));
    assert.ok(result.every(resource => resource.subject === 'Matematika' && resource.grades.includes(7)));
    assert.ok(filterNationalResources(nationalResources, { query: "o'zbekcha" }).length > 0);
    assert.ok(filterNationalResources(nationalResources, { query: 'DTM 2026' }).some(resource => resource.id === 'admissions-format-2026'));
    assert.deepEqual(filterNationalResources(nationalResources, { category: 'cefr', grade: '7' }), []);
    assert.deepEqual(filterNationalResources(nationalResources, { query: 'unmatchedlongquery' }), []);
    assert.deepEqual(nationalResources.map(resource => resource.id), original);
});

test('Sorting keeps undated references last and can prioritize official sources', () => {
    for (const sort of ['newest', 'oldest']) {
        const ordered = filterNationalResources(nationalResources, { sort });
        const firstUnknown = ordered.findIndex(resource => resource.year === null);
        assert.ok(firstUnknown > 0);
        assert.ok(ordered.slice(firstUnknown).every(resource => resource.year === null));
        const dated = ordered.slice(0, firstUnknown);
        assert.ok(dated.every((resource, index) => !index || (sort === 'newest' ? dated[index - 1].year >= resource.year : dated[index - 1].year <= resource.year)));
    }
    const officialFirst = filterNationalResources(nationalResources, { sort: 'official' });
    const firstMirror = officialFirst.findIndex(resource => resource.sourceType === 'mirror');
    assert.ok(officialFirst.slice(0, firstMirror).every(resource => resource.sourceType === 'official'));
    assert.ok(officialFirst.slice(firstMirror).every(resource => resource.sourceType === 'mirror'));
});

test('Shared filter URLs round-trip selections and ignore invalid filter values', () => {
    const filters = { query: 'ona tili', category: 'textbook', subject: 'Ona tili va adabiyot', grade: '7', year: '2022+', sort: 'subject' };
    assert.deepEqual(parseNationalLibraryFilters(new URLSearchParams(filters).toString()), filters);
    const invalid = parseNationalLibraryFilters('?category=made-up&subject=missing&grade=99&year=1999&sort=surprise');
    assert.deepEqual(invalid, parseNationalLibraryFilters());
});

const require = createRequire(import.meta.url);
const swc = require('next/dist/build/swc');
await swc.loadBindings();
const jsx = (type, props) => ({ type, props });
const nodes = node => node == null || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
const text = node => node == null ? '' : Array.isArray(node) ? node.map(text).join('') : typeof node === 'object' ? text(node.props?.children) : String(node);
async function load(path, react = {}) {
    const code = (await swc.transform(readFileSync(path, 'utf8'), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } })).code;
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, URLSearchParams, require: name => {
        if (name === 'react') return react;
        if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
        if (name === 'next/link') return { __esModule: true, default: 'a' };
        if (name.endsWith('uzbek-national-resources.mjs')) return library;
        if (name.endsWith('public-site.mjs')) return publicSite;
        if (name.endsWith('national-course-catalog.mjs')) return { nationalCourseCatalog };
        if (name.endsWith('uzbekistan-assessments.mjs')) return { UZBEKISTAN_PRACTICE };
        if (name.endsWith('ResourceCatalog')) return { __esModule: true, default: 'ResourceCatalog' };
        if (name.endsWith('.css')) return { __esModule: true, default: {} };
        if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
        throw new Error('Unexpected import ' + name);
    } });
    return module.exports;
}

test('Public page provides Uzbek metadata, source disclosure and no nested main landmark', async () => {
    const page = await load('app/national-library/page.js');
    assert.equal(page.metadata.alternates.canonical, publicSite.SITE_ORIGIN + '/national-library');
    const tree = page.default();
    assert.equal(tree.props.lang, 'uz');
    assert.equal(nodes(tree).filter(node => node.type === 'main').length, 0);
    assert.equal(nodes(tree).filter(node => node.type === 'h1').length, 1);
    assert.match(text(tree), /Oliygoh.uz tashqi nusxalariga/);
    assert.ok(nodes(tree).some(node => node.props?.href === UZBEKISTAN_PRACTICE));
    const data = JSON.parse(nodes(tree).find(node => node.type === 'script').props.dangerouslySetInnerHTML.__html);
    assert.equal(data.mainEntity.numberOfItems, nationalResources.length);
    const courses = nodes(tree).filter(node => node.type === 'article' && node.props?.['data-national-course']);
    assert.equal(courses.length, 3);
    for (const course of nationalCourseCatalog) assert.ok(nodes(courses).some(node => node.props?.href === course.studyHref));
});

test('Rendered catalog can filter, expose evidence, recover empty results and reset', async () => {
    const hooks = []; let at = 0; let tree;
    const react = {
        useState(initial) { const key = at++; if (!(key in hooks)) hooks[key] = initial; return [hooks[key], value => { hooks[key] = typeof value === 'function' ? value(hooks[key]) : value; render(); }]; },
        useEffect() {},
    };
    const component = (await load('app/national-library/ResourceCatalog.js', react)).default;
    function render() { at = 0; tree = component(); }
    function select(name, value) { const input = nodes(tree).find(node => node.props?.name === name); assert.ok(input); input.props.onChange({ target: { value } }); }
    function click(label) { const button = nodes(tree).find(node => node.type === 'button' && text(node).startsWith(label)); assert.ok(button, label); button.props.onClick(); }
    const cards = () => nodes(tree).filter(node => node.type === 'article');
    render();
    assert.equal(cards().length, nationalResources.length);
    click('Milliy sertifikat');
    assert.equal(cards().length, 7);
    select('year', '2022+');
    assert.equal(cards().length, 0);
    assert.match(text(tree), /mos material topilmadi/);
    click('Barcha materiallarni ko‘rsatish');
    select('query', 'algebra');
    assert.ok(cards().length > 0 && cards().length < nationalResources.length);
    click('Filtrlarni tozalash');
    assert.equal(cards().length, nationalResources.length);
    assert.equal(nodes(tree).filter(node => node.type === 'details').length, nationalResources.length);
    const links = nodes(tree).filter(node => node.type === 'a');
    assert.ok(links.every(link => link.props.target === '_blank' && link.props.rel.includes('noopener')));
});
