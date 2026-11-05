import test from 'node:test';
import assert from 'node:assert/strict';
import { mockExams, satMathMock, findMockExam } from '../content/mock-exams.mjs';
import { ieltsReadingMocks } from '../content/mock-ielts.mjs';
import { validateMockExam, normalizeMockAnswer, mockNumericValue, mockAnswerCorrect, createMockAttempt, mockAttemptExpired, mockSecondsRemaining, finishMockAttempt, changeMockAttempt, mockResults, reviewMockWritten } from '../app/lib/mock-exam.mjs';
import { buildTopicMock } from '../app/lib/topic-mock.mjs';

test('The public collection contains one complete math module and two honestly scoped reading sets', () => {
  assert.ok(mockExams.length >= 3);
  assert.ok(mockExams.reduce((sum, exam) => sum + exam.questions.length, 0) >= 42);
  assert.equal(new Set(mockExams.map(exam => exam.slug)).size, mockExams.length);
  assert.equal(satMathMock.questions.length, 22);
  assert.equal(satMathMock.minutes, 35);
  assert.match(satMathMock.scope, /not a complete adaptive SAT/);
  const ids = new Set();
  for (const exam of mockExams) {
    assert.deepEqual(validateMockExam(exam), []);
    assert.equal(findMockExam(exam.slug), exam);
    assert.ok(exam.instructions.length >= 3);
    for (const question of exam.questions) {
      assert.ok(!ids.has(question.id), question.id); ids.add(question.id);
      assert.ok(question.prompt.length > 25 && question.explanation.length > 50);
      assert.ok(question.answers.length > 0 && question.answers.every(answer => typeof answer === 'string' && answer.trim()));
      if (question.type === 'choice') {
        assert.equal(new Set(question.options).size, question.options.length);
        assert.ok(question.options.length >= 3);
        assert.ok(question.answers.every(answer => question.options.includes(answer)));
      }
    }
    if (ieltsReadingMocks.includes(exam)) {
      assert.equal(exam.minutes, 20); assert.equal(exam.questions.length, 10);
      assert.match(exam.scope, /not a complete 40-question, 60-minute/);
      assert.equal(exam.passages.length, 1);
      const passage = exam.passages[0];
      const text = passage.paragraphs.map(paragraph => paragraph.text).join(' ');
      assert.ok(text.split(/\s+/).length >= 500);
      assert.match(text, /fictional|imaginary/);
      for (const question of exam.questions) {
        assert.equal(question.passageId, passage.id);
        assert.match(question.explanation, /Paragraph [A-F]/);
        if (question.type === 'text') {
          assert.equal(question.maxWords, 2);
          for (const answer of question.answers) { assert.ok(text.toLowerCase().includes(answer)); assert.ok(answer.split(' ').length <= 2); }
        }
      }
    }
  }
  assert.equal(findMockExam('unpublished'), undefined);
});

test('The runner contract supports different question counts and rejects malformed banks', () => {
  const short = { ...satMathMock, questions: satMathMock.questions.slice(0, 3), minutes: 5 };
  assert.deepEqual(validateMockExam(short), []);
  assert.equal(mockResults(short, createMockAttempt(short, 'untimed')).total, 3);
  for (const bad of [null, { ...short, minutes: -2 }, { ...short, questions: [] }, { ...short, questions: [null] }, { ...short, questions: [short.questions[0], short.questions[0]] }, { ...short, questions: [{ ...short.questions[0], answers: ['not an option'] }] }, { ...ieltsReadingMocks[0], passages: [] }, { ...ieltsReadingMocks[0], passages: [null] }, { ...ieltsReadingMocks[0], passages: [{ id: 'broken', paragraphs: [null] }] }]) assert.ok(validateMockExam(bad).length > 0);
});

test('All SAT mathematics answers agree with independent calculations', () => {
  // Each calculation follows the problem data rather than its stored answer.
  const calculated = {
    'sm2-01': (27 + 4 * 2) / (4 * 3 - 5),
    'sm2-02': (191 - 65) / 18,
    'sm2-03': (() => { const y = (19 - 2 * 2) / (2 + 3); return (y + 2) + y; })(),
    'sm2-05': 5 + (-3),
    'sm2-06': (6 ** 2 - 16) / (6 - 4),
    'sm2-07': 13 - (-10) ** 2 / 4,
    'sm2-08': [ -2, 2, 3, 6 ].find(x => Math.sqrt(x + 6) === x),
    'sm2-09': -1 / (2 / 3),
    'sm2-10': 240 * (1 - 15 / 100) * (1 + 10 / 100),
    'sm2-11': (18 * 72 + 12 * 87) / (18 + 12),
    'sm2-13': 36 / (36 + 30),
    'sm2-15': 2 * Math.sqrt(81),
    'sm2-16': 9 / Math.hypot(9, 12),
    'sm2-18': 24 * (15 / 6) ** 2,
    'sm2-19': Math.sqrt(4 * 25),
    'sm2-20': (-2 * 2 - 3) / (3 - 2),
    'sm2-21': 360 * Math.sqrt(360 / 250),
    'sm2-22': -(-4 - 2),
  };
  for (const [id, expected] of Object.entries(calculated)) {
    const question = satMathMock.questions.find(item => item.id === id);
    assert.ok(Math.abs(mockNumericValue(question.answers[0]) - expected) < 1e-10, id);
  }
  assert.equal(satMathMock.questions.find(item => item.id === 'sm2-04').answers[0], 'The amount decreases by 15% each hour.');
  const before = [5, 7, 8, 8, 10, 16], after = [5, 7, 8, 8, 10, 28];
  const mean = values => values.reduce((sum, n) => sum + n, 0) / values.length;
  assert.equal(mean(after) - mean(before), 2); assert.equal((before[2] + before[3]) / 2, (after[2] + after[3]) / 2);
  assert.equal(satMathMock.questions.find(item => item.id === 'sm2-12').answers[0], 'The mean increases by 2, and the median is unchanged.');
  assert.equal(satMathMock.questions.find(item => item.id === 'sm2-14').answers[0], 'The amount of water, in liters, when draining began.');
  assert.equal(satMathMock.questions.find(item => item.id === 'sm2-17').answers[0], `${(1 / 3) * 3 ** 2 * 8}π`);
});

test('Numeric answers accept equivalent fractions and sensible decimals without accepting malformed input', () => {
  for (const [input, expected] of [['−7', -7], [' 3 / 5 ', .6], ['+.6', .6], ['6.', 6], ['1/-2', -.5]]) assert.equal(mockNumericValue(input), expected);
  for (const input of ['', ' ', '1/0', 'Infinity', '1e3', '3 cm', '1/2/3', '--1', '.', '0x10']) assert.equal(mockNumericValue(input), null, input);
  const probability = satMathMock.questions.find(question => question.id === 'sm2-13');
  for (const input of ['6/11', '36/66', '0.5455']) assert.equal(mockAnswerCorrect(probability, input), true, input);
  for (const input of ['0.5454', '.54', '6/10', '']) assert.equal(mockAnswerCorrect(probability, input), false, input);
});

test('Reading answers accept case and space variation while requiring the supported words', () => {
  const question = ieltsReadingMocks[0].questions.find(item => item.type === 'text');
  assert.equal(normalizeMockAnswer('  SOWING   window  '), 'sowing window');
  assert.equal(mockAnswerCorrect(question, ' SOWING  WINDOW '), true);
  for (const answer of ['window', 'a sowing window', 'sowing windows', '']) assert.equal(mockAnswerCorrect(question, answer), false);
});

test('A timed deadline includes hidden-tab time and closes at the exact boundary', () => {
  const start = 2000000;
  const attempt = createMockAttempt(satMathMock, 'timed', start);
  assert.equal(attempt.deadline, start + 35 * 60000);
  assert.equal(mockSecondsRemaining(attempt, start), 2100);
  assert.equal(mockSecondsRemaining(attempt, attempt.deadline - 1), 1);
  assert.equal(mockAttemptExpired(attempt, attempt.deadline - 1), false);
  assert.equal(mockAttemptExpired(attempt, attempt.deadline), true);
  assert.equal(mockSecondsRemaining(attempt, attempt.deadline + 120000), 0);
  const resumed = changeMockAttempt(attempt, value => ({ ...value, answers: { late: 'answer' } }), attempt.deadline + 120000);
  assert.equal(resumed.status, 'review'); assert.equal(resumed.reason, 'expired');
  assert.equal(resumed.endedAt, attempt.deadline); assert.deepEqual(resumed.answers, {});
});

test('Answers are editable until submission, then remain immutable; untimed attempts never expire', () => {
  const attempt = createMockAttempt(ieltsReadingMocks[0], 'untimed', 1000);
  assert.equal(attempt.deadline, null); assert.equal(mockSecondsRemaining(attempt, 1e12), null); assert.equal(mockAttemptExpired(attempt, 1e12), false);
  const changed = changeMockAttempt(attempt, value => ({ ...value, answers: { 'seed-01': 'False' } }), 1e12);
  assert.deepEqual(attempt.answers, {}); assert.equal(changed.answers['seed-01'], 'False');
  const finished = finishMockAttempt(changed, 1e12);
  assert.equal(finished.reason, 'submitted');
  assert.equal(changeMockAttempt(finished, value => ({ ...value, answers: {} }), 1e12 + 1), finished);
  assert.equal(finishMockAttempt(finished, 1e12 + 2), finished);
});

test('Results distinguish correct, incorrect and unanswered responses by domain', () => {
  const attempt = createMockAttempt(satMathMock, 'untimed', 0);
  attempt.answers = { 'sm2-01': '5', 'sm2-02': '6', 'sm2-16': '.6', 'sm2-17': '   ' };
  attempt.flags = { 'sm2-01': true, 'sm2-22': true, 'not-in-this-exam': true };
  const result = mockResults(satMathMock, attempt);
  assert.equal(result.total, 22); assert.equal(result.correct, 2); assert.equal(result.answered, 3); assert.equal(result.unanswered, 19); assert.equal(result.flagged, 2);
  assert.equal(result.byDomain.Algebra.correct, 1); assert.equal(result.byDomain['Geometry and trigonometry'].correct, 1);
  assert.equal(Object.values(result.byDomain).reduce((sum, value) => sum + value.total, 0), 22);
});

test('Live topic adapters preserve complete question and answer text and do not infer answer formats', () => {
  const unit = { id: 'unit-live', name: 'A topic' };
  const prompt = 'Read the table:\n\n| x | y |\n| --- | --- |\n| 1 | 2 |\n\nExplain $y=2x$.';
  const solution = '## A complete method\n\nCompare the values.\n\n```text\ny = 2 * x\n```';
  const questions = [{ id: 'q-live', unitId: unit.id, question: prompt, answer: solution }, { id: 'q-other', unitId: 'other-unit', question: 'Excluded', answer: 'Excluded' }];
  const exam = buildTopicMock({ unit, subject: { name: 'Published subject' }, questions });
  assert.deepEqual(validateMockExam(exam), []); assert.equal(exam.questions.length, 1);
  assert.equal(exam.questions[0].prompt, prompt); assert.equal(exam.questions[0].explanation, solution);
  assert.equal(exam.questions[0].type, 'written'); assert.deepEqual(exam.questions[0].answers, []);
  assert.match(exam.scope, /not a structured full mock/);
  assert.equal(buildTopicMock({ unit, questions: [] }), null);
  assert.equal(buildTopicMock({ unit: null, questions }), null);
  const missing = buildTopicMock({ unit, questions: [{ id: 'no-solution', unitId: unit.id, question: 'Explain the result.', answer: '' }] });
  assert.match(missing.questions[0].explanation, /has not been added/);
});

test('Written topics never receive automatic marks and self-review is permitted only after submission', () => {
  const exam = buildTopicMock({ unit: { id: 'u', name: 'Live topic' }, questions: [{ id: 'q', unitId: 'u', question: 'Show your reasoning.', answer: 'A worked explanation.' }] });
  const question = exam.questions[0];
  const active = createMockAttempt(exam, 'untimed', 1000);
  active.answers.q = 'A worked explanation.';
  assert.equal(mockAnswerCorrect(question, active.answers.q), null);
  assert.equal(reviewMockWritten(active, question, 'understood'), active);
  let result = mockResults(exam, active);
  assert.equal(result.answered, 1); assert.equal(result.correct, 0); assert.equal(result.scoredTotal, 0); assert.equal(result.manualTotal, 1);
  const submitted = finishMockAttempt(active, 2000);
  const reviewed = reviewMockWritten(submitted, question, 'understood');
  result = mockResults(exam, reviewed);
  assert.equal(result.understood, 1); assert.equal(result.revisit, 0); assert.equal(result.correct, 0); assert.equal(result.scoredTotal, 0);
  const revisit = reviewMockWritten(reviewed, question, 'revisit');
  assert.equal(mockResults(exam, revisit).revisit, 1); assert.equal(mockResults(exam, revisit).understood, 0);
  assert.equal(reviewMockWritten(reviewed, question, 'correct'), reviewed);
  assert.equal(reviewMockWritten(reviewed, satMathMock.questions[0], 'understood'), reviewed);
});
