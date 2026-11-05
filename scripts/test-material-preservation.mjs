import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyStudyMaterials, materialStudyContent, studyResourceHref } from '../app/lib/study-materials.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';

test('A resource with explanatory text and an external file retains both destinations', () => {
    const text = '## Cell structure\nA nucleus contains DNA.\n\nWorked example: Compare two cell images.';
    const source = { id: 'mixed', title: 'Cell guide', content: text, url: 'https://example.org/cells.pdf' };
    const result = classifyStudyMaterials([source]);
    assert.equal(result.lessons.length, 1); assert.equal(result.sources.length, 1);
    assert.equal(result.lessons[0].studyContent, text);
    assert.equal(result.sources[0].href, source.url);
    assert.equal(source.studyContent, undefined);
});

test('A URL at the start of prose is teaching text and cannot hide its remaining sections', () => {
    const body = 'https://example.org/reference\n\n## Explanation\n' + 'Detailed original teaching. '.repeat(200) + '\n\n## Final check\nUse the full explanation.';
    const result = classifyStudyMaterials([{ id: 'text', title: 'Complete material', url: body }]);
    assert.equal(result.sources.length, 0); assert.equal(result.lessons.length, 1);
    assert.equal(result.lessons[0].studyContent, body);
    assert.equal(parseLessonContent(result.lessons[0].studyContent).source, body);
});

test('Distinct historical text fields remain complete, duplicates collapse, and missing file rows remain visible', () => {
    assert.equal(materialStudyContent({ content: 'Part A', url: 'Part B' }), 'Part A\n\nPart B');
    assert.equal(materialStudyContent({ content: 'Identical', url: 'Identical' }), 'Identical');
    const result = classifyStudyMaterials([{ id: 'missing', title: 'Uploaded PDF', type: 'PDF', url: null }, { id: 'guide', title: 'Start here: syllabus', url: 'Read all units.' }]);
    assert.equal(result.lessons[0].id, 'missing'); assert.equal(result.lessons[0].studyContent, '');
    assert.equal(result.guides[0].studyContent, 'Read all units.');
});

test('Only complete web URLs become external links', () => {
    assert.equal(studyResourceHref('https://example.org/x?q=1'), 'https://example.org/x?q=1');
    for (const value of ['javascript:alert(1)', 'data:text/html,test', 'https://example.org/ Explanation', 'https://example.org/\nMore text', null]) assert.equal(studyResourceHref(value), null);
});
