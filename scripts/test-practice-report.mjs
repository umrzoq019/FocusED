import assert from 'node:assert/strict';
import { createPracticeReport, listeningReportItems, objectiveReportItems, practiceReportKey, readPracticeReport, satReportItems } from '../app/lib/practice-report.mjs';
import { parentMessage } from '../app/lib/mock-report.mjs';

const exam = { questions: [
    { id: 'a', type: 'numeric', answers: ['1/2'], domain: 'Algebra' },
    { id: 'b', type: 'choice', answers: ['A'], domain: 'Geometry' },
    { id: 'c', type: 'choice', answers: ['C'], domain: 'Geometry' },
    { id: 'd', type: 'written', domain: 'Writing' },
] };
const items = objectiveReportItems(exam, { a: '0.5', b: 'B', d: 'Private working' });
assert.equal(items.length, 3);
assert.deepEqual(items.map(item => [item.correct, item.answered]), [[true, true], [false, true], [false, false]]);
assert.doesNotMatch(JSON.stringify(items), /0\.5|Private working/);
const openedAt = Date.parse('2026-12-10T19:05:00Z');
const raw = JSON.stringify({ title: 'Math module', openedAt, finishedAt: openedAt - 1000, items });
const data = readPracticeReport(raw, openedAt);
const report = createPracticeReport(data, 'Practice', 'General');
assert.equal(report.graded[0].correct, 1);
assert.equal(report.graded[0].total, 3);
assert.equal(report.graded[0].unanswered, 1);
assert.equal(report.date, '2026-12-11');
assert.match(parentMessage(report.graded[0], { language: 'uz' }), /3 tadan 1 ta/);
assert.notEqual(practiceReportKey('one'), practiceReportKey('two'));
assert.equal(readPracticeReport(raw, openedAt + 60 * 60 * 1000 + 1), null);
assert.equal(readPracticeReport(raw, openedAt - 1), null);
console.log('Completed attempt reports preserve grades and blanks without including answer text.');

const sat = satReportItems([
    { id: 's1', unitKey: 'information-and-ideas', skill: 'Inferences', format: 'choice', correct: 'B' },
    { id: 's2', unitKey: 'algebra', skill: 'Linear equations', format: 'numeric', correct: '3' },
    { id: 's3', unitKey: 'algebra', skill: 'Systems', format: 'choice', correct: 'A' },
], { answers: { s1: 'B', s2: '4' } }, (question, answer) => answer === question.correct);
assert.deepEqual(sat.map(item => [item.topic, item.correct, item.answered]), [['information and ideas', true, true], ['algebra', false, true], ['algebra', false, false]]);
assert.doesNotMatch(JSON.stringify(sat), /"B"|"4"/);
const listening = listeningReportItems([{ key: 'q1' }, { key: 'q2' }], [{ response: 'library', correct: true }, { response: '', correct: false }], 'Campus tour');
assert.deepEqual(listening.map(item => [item.topic, item.correct, item.answered]), [['Campus tour', true, true], ['Campus tour', false, false]]);
assert.doesNotMatch(JSON.stringify(listening), /library/);
assert.equal(readPracticeReport(JSON.stringify({ title: 'SAT Math module', openedAt, finishedAt: openedAt, items: sat }), openedAt).items.length, 3);
console.log('SAT module and listening drill reports keep marks and blanks, never answer text.');
