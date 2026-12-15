import assert from 'node:assert/strict';
import { admissionRate, countBands, matchBand, parseSat, rangeFromRow, satFromTestScores, satRange } from '../app/lib/university-match.mjs';
import { catalogParameters, selectCatalog } from '../app/lib/university-catalog.mjs';
import { applicationPipeline, deadlineInfo, stageOf } from '../app/lib/application-pipeline.mjs';

let passed = 0;
const test = (name, run) => { run(); passed++; console.log('PASS ' + name); };
const figures = (vr25, mt25, vr75, mt75) => [['SATVR25', vr25], ['SATMT25', mt25], ['SATVR75', vr75], ['SATMT75', mt75]].map(([metric, value]) => ({ metric, value }));

test('SAT range adds section percentiles and rejects incomplete or impossible data', () => {
    assert.deepEqual(satRange(figures(620, 713, 720, 790)), { low: 1333, high: 1510 });
    assert.equal(satRange(figures(620, 713, 720, null)), null);
    assert.equal(satRange(figures(620, 900, 720, 790)), null);
    assert.equal(satRange(undefined), null);
    assert.deepEqual(rangeFromRow({ vr25: '600', mt25: 610, vr75: 710, mt75: 740 }), { low: 1210, high: 1450 });
});

test('Bands describe score position; very selective universities are always a reach', () => {
    const range = { low: 1210, high: 1450 };
    assert.equal(matchBand(1100, range, 60).band, 'reach');
    assert.equal(matchBand(1210, range, 60).band, 'target');
    assert.equal(matchBand(1450, range, 60).band, 'target');
    assert.equal(matchBand(1500, range, 60).band, 'safety');
    assert.equal(matchBand(1500, range, 20).band, 'target');
    assert.equal(matchBand(1600, range, 4.6).band, 'reach');
    assert.equal(matchBand(1500, range, null).band, 'safety');
    assert.equal(matchBand(1500, null, 60), null);
    assert.equal(matchBand('', range, 60), null);
    assert.ok(matchBand(1300, range, 60).reason.includes('1210–1450'));
    assert.deepEqual(countBands([{ band: 'reach' }, null, { band: 'safety' }]), { reach: 1, target: 0, safety: 1, unknown: 1 });
});

test('Scores and rates parse only real values', () => {
    assert.equal(parseSat('1350'), 1350);
    for (const value of ['399', '1601', '13.5', 'abc', '']) assert.equal(parseSat(value), null);
    assert.equal(admissionRate([{ metric: 'acceptance_rate', numeric_value: '4.6', value_text: '4.6%' }]), 4.6);
    assert.equal(admissionRate([{ metric: 'acceptance_rate', numeric_value: null, value_text: '26.71%' }]), 26.7);
    assert.equal(admissionRate([{ metric: 'acceptance_rate', numeric_value: 0.42, value_text: '0.42' }]), 42);
    assert.equal(admissionRate([{ metric: 'ranking', numeric_value: 3 }]), null);
    assert.equal(satFromTestScores([{ test: 'IELTS', score: '7.5', date: '2026-09-01' }, { test: 'SAT', score: '1380', date: '2026-03-01' }, { test: 'Digital SAT', score: '1450 (RW 720, M 730)', date: '2026-10-05' }]), 1450);
    assert.equal(satFromTestScores([{ test: 'SAT Subject', score: 'pending' }]), null);
});

test('Catalog filters by band and counts every band before filtering', () => {
    const rows = ['low', 'mid', 'high', 'elite', 'abroad'].map(id => ({ id, name: id, location: 'City, United States', tags: [] }));
    const facts = [{ id: 'f1', university_id: 'elite', metric: 'acceptance_rate', numeric_value: 5, value_text: '5%', published: true, verified_at: '2026-10-01' }];
    const ranges = new Map([['low', { low: 900, high: 1100 }], ['mid', { low: 1200, high: 1400 }], ['high', { low: 1450, high: 1560 }], ['elite', { low: 1200, high: 1400 }]]);
    const options = query => catalogParameters(new URLSearchParams(query));
    const all = selectCatalog(rows, facts, options('sat=1300&sort=name'), ranges);
    assert.deepEqual(all.bandCounts, { reach: 2, target: 1, safety: 1, unknown: 1 });
    assert.equal(all.total, 5);
    assert.deepEqual(selectCatalog(rows, facts, options('sat=1300&band=reach&sort=name'), ranges).ids, ['elite', 'high']);
    assert.deepEqual(selectCatalog(rows, facts, options('sat=1300&band=safety'), ranges).ids, ['low']);
    assert.equal(selectCatalog(rows, facts, options('sort=name'), ranges).bandCounts, null);
    assert.deepEqual(options('ids=a,b,c,d').ids, ['a', 'b', 'c', 'd']);
});

test('Pipeline groups statuses into four stages with deadline urgency', () => {
    assert.equal(stageOf('preparing').id, 'drafting');
    assert.equal(stageOf('interview').id, 'submitted');
    assert.equal(stageOf('waitlist').id, 'decision');
    assert.equal(stageOf('unknown').id, 'researching');
    assert.deepEqual(deadlineInfo('2027-01-01', '2026-12-15'), { days: 17, text: '17 days left', level: 'later' });
    assert.equal(deadlineInfo('2026-12-20', '2026-12-15').level, 'soon');
    assert.equal(deadlineInfo('2026-12-14', '2026-12-15').text, 'Overdue by 1 day');
    assert.equal(deadlineInfo('2026-12-14', '2026-12-15', 'submitted').level, 'done');
    assert.equal(deadlineInfo('2026-12-15', '2026-12-15').text, 'Due today');
    assert.equal(deadlineInfo('not a date', '2026-12-15'), null);
    const board = applicationPipeline([
        { id: '1', name: 'Later U', status: 'researching', deadline: '2027-01-15' },
        { id: '2', name: 'Soon U', status: 'preparing', deadline: '2026-12-20' },
        { id: '3', name: 'Done U', status: 'offer', deadline: '2026-11-01' },
        { id: '4', name: 'No Date U', status: 'researching', deadline: '' },
        { id: '5', name: '', universityId: '', status: 'researching' },
    ], '2026-12-15');
    assert.equal(board.total, 4);
    assert.deepEqual(board.stages.map(stage => stage.items.length), [2, 1, 0, 1]);
    assert.deepEqual(board.stages[0].items.map(item => item.name), ['Later U', 'No Date U']);
    assert.deepEqual(board.upcoming.map(item => item.name), ['Soon U', 'Later U']);
    assert.equal(board.missingDeadline, 1);
});

console.log(`University match and pipeline: ${passed}/${passed} checks passed.`);
