import assert from 'node:assert/strict';
import { mockExams } from '../content/mock-exams.mjs';
import { alevelMocks } from '../content/alevel-pure-mocks.mjs';
import { THINKING, analyseAttempt, analysisSummary, questionSubtopic, questionThinking, satMathSubtopic } from '../app/lib/performance-analysis.mjs';

const answerAll = (exam, wrong = () => false) => ({ mode: 'timed', flags: {}, answers: Object.fromEntries(exam.questions.map((q, i) => [q.id, wrong(q, i) ? (q.type === 'choice' ? q.options.find(o => o !== q.answers[0]) : '999999') : q.answers[0]])) });

// Every question in every bank gets a known kind of thinking and a non-empty subtopic.
for (const exam of [...mockExams, ...alevelMocks]) for (const question of exam.questions) {
    assert.ok(THINKING[questionThinking(exam, question)], `${exam.slug} ${question.id} has a thinking kind`);
    assert.ok(questionSubtopic(exam, question), `${exam.slug} ${question.id} has a subtopic`);
}

// SAT Math keyword subtopics.
assert.equal(satMathSubtopic({ domain: 'Algebra', prompt: 'The system of equations 2x + y = 7 and x − y = 2 …' }), 'Systems of linear equations');
assert.equal(satMathSubtopic({ domain: 'Geometry and trigonometry', prompt: 'A circle has radius 4.' }), 'Circles');
assert.equal(satMathSubtopic({ domain: 'Problem-solving and data analysis', prompt: 'What is the median of the data?' }), 'Statistics');

// A perfect attempt has no weaknesses and is called strong.
const sat = mockExams.find(exam => exam.kind === 'math');
const perfect = analyseAttempt(sat, answerAll(sat));
assert.equal(perfect.correct, perfect.total);
assert.equal(perfect.weakTopics.length, 0);
assert.ok(perfect.patterns.some(p => p.key === 'strong'));

// Missing every geometry question makes a geometry subtopic the top weakness, and lists its question numbers.
const geo = analyseAttempt(sat, answerAll(sat, q => q.domain === 'Geometry and trigonometry'));
assert.equal(geo.weakTopics[0].domain, 'Geometry and trigonometry');
assert.ok(geo.lost.every(item => item.number >= 1));
assert.match(analysisSummary(geo), /Most marks were lost in/);

// Blank answers and a second-half collapse are reported as patterns.
const rw = mockExams.find(exam => exam.kind === 'rw');
const tired = answerAll(rw); rw.questions.forEach((q, i) => { if (i >= rw.questions.length / 2) tired.answers[q.id] = ''; });
const faded = analyseAttempt(rw, tired);
assert.ok(faded.patterns.some(p => p.key === 'unanswered'));
assert.ok(faded.patterns.some(p => p.key === 'fade'));
assert.ok(faded.byThinking.every(row => row.label));

// IELTS question types map to kinds of thinking.
const ielts = mockExams.find(exam => exam.slug === 'ielts-academic-reading-full-1');
assert.equal(questionThinking(ielts, ielts.questions.find(q => q.domain === 'True / False / Not given')), 'reasoning');
assert.equal(questionThinking(ielts, ielts.questions.find(q => q.domain === 'Summary completion')), 'data');

// Written questions are not marked.
const written = { kind: 'topic', questions: [{ id: 'w', type: 'written', domain: 'X', prompt: 'Explain.' }, { id: 'c', type: 'choice', domain: 'X', prompt: 'State the unit.', options: ['a', 'b'], answers: ['a'] }] };
assert.equal(analyseAttempt(written, { answers: { c: 'a' }, flags: {} }).total, 1);
console.log('Performance analysis checks passed');
