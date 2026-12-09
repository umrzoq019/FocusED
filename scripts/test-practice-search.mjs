import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { mockExams } from '../content/mock-exams.mjs';
import { ieltsWritingMocks } from '../content/ielts-writing-mocks.mjs';
import { ieltsSpeakingMocks } from '../content/ielts-speaking-mocks.mjs';
import { SAT_DOMAINS } from '../app/lib/sat-study-links.mjs';
import { drillSetCount } from '../app/lib/sat-drill.mjs';
import { DOMAIN_KEYWORDS, buildPracticeIndex, searchPractice } from '../app/lib/practice-search.mjs';

const drills = Object.fromEntries(['math', 'rw'].map(kind => [kind, Object.fromEntries(SAT_DOMAINS[kind].map(row => [row.unit, drillSetCount(mockExams, kind, row.domain)]))]));
const moduleLinks = [{ kind: 'math', number: 1, href: '/mock-exams/sat-modules?section=math' }, ...mockExams.filter(e => e.kind === 'math').map((e, i) => ({ kind: 'math', number: i + 2, href: '/mock-exams/' + e.slug }))];
const index = buildPracticeIndex({ exams: mockExams, drills, moduleLinks, writing: ieltsWritingMocks, speaking: ieltsSpeakingMocks });
const titles = query => searchPractice(index, query).map(item => item.title);

test('every SAT domain has keywords and every entry has the fields the page needs', () => {
    for (const kind of ['math', 'rw']) for (const { domain } of SAT_DOMAINS[kind]) assert.ok(DOMAIN_KEYWORDS[domain], domain);
    for (const item of index) for (const key of ['id', 'title', 'group', 'detail', 'href']) assert.ok(typeof item[key] === 'string' && item[key].length, item.id + ' ' + key);
    assert.equal(new Set(index.map(item => item.id)).size, index.length, 'ids are unique');
});

test('every result points at a page that exists', () => {
    for (const item of index) {
        const path = item.href.split(/[?#]/)[0];
        if (/^\/mock-exams\/drill\//.test(path)) continue; // generated for each set
        if (/^\/mock-exams\/mistakes\/(math|reading-writing)$/.test(path)) { assert.ok(existsSync('app/mock-exams/mistakes/[section]/page.js'), item.href); continue; }
        const dynamic = /^\/mock-exams\/([^/]+)$/.exec(path);
        if (dynamic && existsSync('app/mock-exams/' + dynamic[1] + '/page.js')) continue;
        if (dynamic) { assert.ok(mockExams.some(exam => exam.slug === dynamic[1]), item.href); continue; }
        if (path.startsWith('/mock-exams/speaking/')) { assert.ok(ieltsSpeakingMocks.some(test => '/mock-exams/speaking/' + test.id === path), item.href); continue; }
        if (path.startsWith('/mock-exams/writing/')) { assert.ok(ieltsWritingMocks.some(paper => '/mock-exams/writing/' + paper.id === path), item.href); continue; }
        assert.ok(existsSync('app' + path + '/page.js') || path.startsWith('/exam-prep/'), item.href);
    }
});

test('everyday words find the right domain', () => {
    assert.ok(titles('grammar').includes('Standard English conventions: lesson'));
    assert.ok(titles('quadratics').some(title => title.startsWith('Advanced math')));
    assert.ok(titles('probability').some(title => title.startsWith('Problem-solving')));
    assert.ok(titles('transitions').some(title => title.startsWith('Expression of ideas')));
    assert.ok(titles('algebra')[0].startsWith('Algebra'));
});

test('every word must match, and the title outranks keywords', () => {
    assert.deepEqual(titles('algebra zzzz'), []);
    const result = searchPractice(index, 'ielts speaking');
    assert.ok(result.length && result.every(item => item.group === 'IELTS Speaking' || /speaking/i.test(item.keywords + item.title)));
    assert.equal(searchPractice(index, 'listening')[0].group, 'IELTS Listening');
});

test('a section can be found by its name and by a partial word', () => {
    assert.ok(titles('math module').some(title => /^Math module/.test(title)));
    assert.ok(titles('read').length > 0);
    assert.ok(searchPractice(index, 'report').some(item => item.id === 'tool-report'));
});

test('empty, blank and odd queries are safe', () => {
    for (const query of ['', '   ', '%%%', '<script>', undefined, null, 'a'.repeat(500)]) assert.ok(Array.isArray(searchPractice(index, query)), String(query));
    assert.deepEqual(searchPractice(index, ''), []);
    assert.deepEqual(searchPractice([], 'algebra'), []);
    assert.equal(searchPractice(index, 'sat', 3).length, 3);
});

test('accents and case do not matter', () => {
    assert.deepEqual(titles('ALGEBRA'), titles('algebra'));
    assert.deepEqual(titles('Algébra'), titles('algebra'));
});

test('IELTS reading sets are only found by question types they contain', () => {
    const withHeadings = new Set(mockExams.filter(e => e.kind === 'reading' && /heading/i.test(JSON.stringify(e.questions))).map(e => 'reading-' + e.slug));
    const found = searchPractice(index, 'matching headings', 20).filter(item => item.group === 'IELTS Reading').map(item => item.id);
    assert.ok(found.length > 0 && found.every(id => withHeadings.has(id)), 'only sets with heading questions');
    assert.ok(withHeadings.size < mockExams.filter(e => e.kind === 'reading').length, 'the fixture really mixes both kinds');
});

test('mistakes reviews can be found by what people type', () => {
    assert.ok(searchPractice(index, 'mistakes').some(item => item.id === 'mistakes-math'));
    assert.ok(searchPractice(index, 'wrong answers').some(item => item.id === 'mistakes-rw'));
});
