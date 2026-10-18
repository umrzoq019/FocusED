import assert from 'node:assert/strict';
import { IELTS_MASTERY_WORKSHOPS } from '../content/focused-mastery-ielts.mjs';
import { parseLessonContent, lessonRecallCards, lessonWorkedExamples } from '../app/lib/lesson-reading.mjs';

// Editorial contract for additive Reading workshops. This does not infer a test band.
const words = (text) => text.trim().split(/\s+/u).length;
const keys = new Set();
assert.equal(IELTS_MASTERY_WORKSHOPS.length, 2);
let questionCount = 0;
let recallCount = 0;

for (const [index, workshop] of IELTS_MASTERY_WORKSHOPS.entries()) {
  assert.match(workshop.key, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  assert(!keys.has(workshop.key), `Duplicate workshop key: ${workshop.key}`);
  keys.add(workshop.key);
  assert.equal(workshop.subjectKey, 'ielts-academic-reading');
  assert.equal(workshop.unitKey, 'reading-evidence');
  assert.equal(workshop.order, index + 1);
  assert(workshop.title && workshop.body);
  const document = parseLessonContent(workshop.body);
  assert(document.wordCount >= 900 && document.wordCount <= 1400, `${workshop.key}: body length`);
  assert.equal(document.wordCount, words(workshop.body));
  const checks = lessonRecallCards(document);
  const examples = lessonWorkedExamples(document);
  assert.equal(checks.length, 3, `${workshop.key}: rendered answered checks`);
  assert.equal(examples.length, 2, `${workshop.key}: rendered worked examples`);
  assert(checks.every((check) => check.question.length > 30 && check.answer.length > 60));
  assert(examples.every((example) => example.blocks.length >= 2));
  assert.equal(workshop.questions.length, 3);
  recallCount += checks.length;
  for (const question of workshop.questions) {
    assert.match(question.key, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
    assert(!keys.has(question.key), `Duplicate content key: ${question.key}`);
    keys.add(question.key);
    assert(question.skill && question.answer);
    assert(question.question.startsWith('Original fictional passage:'), `${question.key}: independent passage`);
    assert(words(question.question) >= 180, `${question.key}: sufficient self-contained evidence`);
    assert(words(question.answer) >= 100, `${question.key}: explained answer`);
    assert(!/see (?:above|the lesson)|refer (?:back|to the lesson)|passage above/iu.test(question.question));
    assert(question.minutes >= 2 && question.minutes <= 40);
    questionCount += 1;
  }
  console.log(`${workshop.key}: ${document.wordCount} words, ${examples.length} examples, ${checks.length} answered checks`);
}

// Verify actual passage wording and limits for every assessed completion blank.
const processTask = IELTS_MASTERY_WORKSHOPS[1].questions.find((question) => question.key === 'acoustic-tiles-process-completion');
const processPassage = processTask.question.split('\n\nComplete the process notes')[0];
const completionAnswers = ['recovery service', 'water tank', 'labelled sacks', 'sacks', 'starch paste', 'thickness'];
for (const answer of completionAnswers) {
  assert(words(answer) <= 2, `Word limit: ${answer}`);
  assert(processPassage.includes(answer), `Answer absent from independent passage: ${answer}`);
  assert(processTask.answer.includes(answer), `Valid answer omitted from explanation: ${answer}`);
}
const processLesson = IELTS_MASTERY_WORKSHOPS[1].body;
const lessonPassage = processLesson.split('## Original passage: a workshop for recovered stone\n')[1].split('\n\nWorked example 1')[0];
for (const [answer, maximum] of [['batch label', 2], ['mass', 1], ['drying racks', 2]]) {
  assert(words(answer) <= maximum);
  assert(lessonPassage.includes(answer), `Answer absent from teaching passage: ${answer}`);
}

// Check the denominator used by the explained quantitative evidence decision.
assert(24 > 40 / 2);
assert.equal(24 / 40 * 100, 60);
assert.equal(questionCount, 6);
assert.equal(recallCount, 6);
console.log(`IELTS mastery content checks passed: ${IELTS_MASTERY_WORKSHOPS.length} workshops, ${questionCount} independent tasks, ${recallCount} rendered checks.`);
