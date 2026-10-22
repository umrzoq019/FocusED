import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { IELTS_TASK_ONE_VISUAL_WORKSHOPS, TASK_ONE_TRANSPORT_CHART, TASK_ONE_LIBRARY_CHART } from '../content/ielts-task-one-visuals.mjs';
import { parseLessonDiagram } from '../app/lib/lesson-diagrams.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';
import * as charts from '../app/lib/ielts-task-one-chart.mjs';
import { buildIeltsVisualTables, planIeltsVisualImport, IELTS_VISUAL_UNIT } from './lib/ielts-visual-import.mjs';

test('Task 1 charts reject malformed/unbounded data and remove active extras', () => {
    const parse = value => parseLessonDiagram(JSON.stringify(value));
    for (const chart of [TASK_ONE_TRANSPORT_CHART, TASK_ONE_LIBRARY_CHART]) assert.equal(parse(chart).type, 'data-chart');
    for (const edit of [{ maximum: 0 }, { maximum: 1e12 }, { categories: ['A', 'A'] }, { kind: 'raw-svg' }, { series: [{ name: 'A', values: [-1, 0, 1, 2] }] }, { series: [{ name: 'A', values: [1, 2] }] }, { unit: '' }]) assert.equal(parse({ ...TASK_ONE_TRANSPORT_CHART, ...edit }), null);
    const safe = parse({ ...TASK_ONE_TRANSPORT_CHART, src: 'https://evil.test/a.svg', html: '<script>x</script>' });
    assert.ok(!JSON.stringify(safe).includes('evil') && !JSON.stringify(safe).includes('<script>'));
    const layout = charts.taskOneChartLayout(safe);
    assert.ok(layout.series.flatMap(series => series.points).every(point => point.y >= layout.top && point.y <= layout.top + layout.plotHeight));
});

test('Original workshops contain real diagrams, complete reports and six answered tasks', () => {
    const tables = buildIeltsVisualTables();
    assert.equal(tables.course_lectures.length, 2); assert.equal(tables.prep_materials.length, 2); assert.equal(tables.prep_questions.length, 6);
    assert.equal(new Set(tables.prep_questions.map(row => row.id)).size, 6);
    assert.ok(tables.prep_questions.every(row => row.unit_id === IELTS_VISUAL_UNIT && row.answer.length > 170));
    for (const workshop of IELTS_TASK_ONE_VISUAL_WORKSHOPS) {
        assert.ok(workshop.model.split(/\s+/).length >= 150);
        assert.ok(parseLessonContent(workshop.body).blocks.some(block => block.type === 'diagram'));
        assert.ok(/not an official IELTS paper|No model or excerpt has an official examiner score/.test(workshop.body));
    }
    assert.ok(IELTS_TASK_ONE_VISUAL_WORKSHOPS[1].body.includes('Band 8'));
    const edited = { ...tables.prep_questions[0], question: 'Administrator correction', answer: 'Preserved explanation' };
    const plan = planIeltsVisualImport(tables, { prep_questions: [edited] });
    assert.equal(plan[0].preservedRows, 1); assert.equal(plan[0].missingRows.length, 5);
    assert.throws(() => planIeltsVisualImport(tables, { prep_questions: [{ ...edited, unit_id: 'moved' }] }), /moved/);
});

test('Rendered chart exposes every exact value and inert labels in accessible markup', async () => {
    const require = createRequire(import.meta.url), swc = require('next/dist/build/swc'); await swc.loadBindings();
    const { code } = await swc.transform(readFileSync(new URL('../app/components/IeltsTaskOneChart.js', import.meta.url), 'utf8'), { filename: 'IeltsTaskOneChart.js', jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } }, module: { type: 'commonjs' } });
    const module = { exports: {} };
    vm.runInNewContext(code, { module, exports: module.exports, require: name => name.endsWith('ielts-task-one-chart.mjs') ? charts : name.endsWith('.module.css') ? { __esModule: true, default: new Proxy({}, { get: (_, key) => String(key) }) } : require(name) });
    const React = require('react'), { renderToStaticMarkup } = require('react-dom/server');
    const diagram = parseLessonDiagram(JSON.stringify({ ...TASK_ONE_TRANSPORT_CHART, title: '<script>bad()</script>' }));
    const html = renderToStaticMarkup(React.createElement(module.exports.default, { diagram }));
    assert.ok(html.includes('<table>') && html.includes('<caption>') && html.includes('scope="row"'));
    assert.ok(html.includes('48') && html.includes('32') && html.includes('2015') && html.includes('2025'));
    assert.ok(html.includes('&lt;script&gt;') && !html.includes('<script>'));
});
