import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SAMPLE_KEY, SAMPLE_RESPONSES, focusTopics, gradeClass, parentLink, parentMessage, parseAnswerKey, parseResponses, parseTable,
  resultsCsv, studyLinkForTopic, studyLinksFor, summariseClass, telegramShareHref,
} from '../app/lib/mock-report.mjs';

const sample = () => {
  const key = parseAnswerKey(SAMPLE_KEY);
  const parsed = parseResponses(SAMPLE_RESPONSES, key);
  const graded = gradeClass(key, parsed.students);
  return { key, parsed, graded, byName: Object.fromEntries(graded.map(student => [student.name, student])) };
};

test('tables parse from tabs, semicolons, commas, quotes, CRLF and a BOM', () => {
  assert.deepEqual(parseTable('﻿a\tb\tc\r\n1\t2\t3\r\n'), [['a', 'b', 'c'], ['1', '2', '3']]);
  assert.deepEqual(parseTable('a;b;c\n1;0,5;x'), [['a', 'b', 'c'], ['1', '0,5', 'x']]);
  assert.deepEqual(parseTable('name,answer\n"Smith, Ann","say ""hi"""\n\n'), [['name', 'answer'], ['Smith, Ann', 'say "hi"']]);
  assert.deepEqual(parseTable('  \n\n'), []);
  assert.deepEqual(parseTable('a,b\r1,2'), [['a', 'b'], ['1', '2']]);
});

test('the answer key accepts a header or none, alternative answers and a default topic', () => {
  const withHeader = parseAnswerKey('Question,Answer,Topic\n1,B,Algebra\n2,colour|color\n3,0.5|1/2,Algebra');
  assert.deepEqual(withHeader.errors, []);
  assert.equal(withHeader.questions.length, 3);
  assert.equal(withHeader.questions[1].topic, 'General');
  assert.deepEqual(withHeader.questions[1].answers, ['colour', 'color']);
  assert.equal(withHeader.questions[2].type, 'numeric');
  assert.equal(parseAnswerKey('1,B\n2,C').questions.length, 2);
  const bad = parseAnswerKey('1,B\n1,C\n,D\n4,');
  assert.equal(bad.errors.length, 3, 'duplicate number, missing number and missing answer are all reported');
  assert.match(bad.errors.join(' '), /appears twice/);
});

test('answers are matched by question number even when the columns are in a different order', () => {
  const key = parseAnswerKey('1,A\n2,B\n3,C');
  const parsed = parseResponses('Name,3,1,2\nAnna,C,A,B\nBen,A,A,B', key);
  assert.equal(parsed.matchedBy, 'labels');
  const [anna, ben] = gradeClass(key, parsed.students);
  assert.equal(anna.correct, 3);
  assert.equal(ben.correct, 2);
  const withQ = parseResponses('Name,Q1,Q2,Q3\nAnna,A,B,C', key);
  assert.equal(withQ.matchedBy, 'labels');
});

test('mismatched headings fall back to column position only when the counts agree', () => {
  const key = parseAnswerKey('1,A\n2,B');
  const byPosition = parseResponses('Student,First,Second\nAnna,A,B', key);
  assert.equal(byPosition.matchedBy, 'position');
  assert.match(byPosition.warnings[0], /column position/);
  const wrongCount = parseResponses('Student,First\nAnna,A', key);
  assert.equal(wrongCount.students.length, 0);
  assert.match(wrongCount.errors[0], /2 questions but the answers have 1 answer column/);
  assert.match(parseResponses('Name,1,2', key).errors[0], /header row/);
  assert.match(parseResponses('Name,1\nAnna,A', { questions: [] }).errors[0], /answer key first/);
});

test('rows without names are skipped and repeated names stay separate', () => {
  const key = parseAnswerKey('1,A');
  const parsed = parseResponses('Name,1\nAnna,A\n,A\nAnna,B', key);
  assert.deepEqual(parsed.students.map(student => student.name), ['Anna', 'Anna (2)']);
  assert.equal(parsed.warnings.length, 2);
});

test('marking handles letters, numbers, fractions, alternatives and blanks', () => {
  const { graded, byName } = sample();
  assert.equal(graded.length, 8);
  assert.deepEqual(Object.fromEntries(graded.map(student => [student.name, student.correct])), { Aziza: 12, Bekzod: 9, Dilnoza: 7, Javlon: 8, Madina: 11, Nigora: 3, Sardor: 10, Timur: 8 });
  assert.equal(byName.Aziza.percent, 100);
  assert.equal(byName.Madina.percent, 92);
  assert.equal(byName.Timur.unanswered, 1, 'a blank cell is wrong and counted as left blank');
  assert.deepEqual(byName.Bekzod.missed, ['6', '9', '11']);
  const letters = gradeClass(parseAnswerKey('1,B\n2,colour|color'), [{ name: 'X', answers: [' b ', 'COLOR'] }]);
  assert.equal(letters[0].correct, 2, 'case and spacing do not matter');
  const decimals = gradeClass(parseAnswerKey('1,0.5'), [{ name: 'X', answers: ['1/2'] }, { name: 'Y', answers: ['0,5'] }]);
  assert.equal(decimals[0].correct, 1);
  assert.equal(decimals[1].correct, 0, 'a comma decimal is not guessed at');
});

test('each student gets topics ordered weakest first with ties broken by missed count and key order', () => {
  const { byName } = sample();
  assert.deepEqual(byName.Dilnoza.topics.map(row => [row.topic, row.correct, row.total]), [
    ['Algebra', 2, 4], ['Geometry and trigonometry', 1, 2], ['Advanced math', 2, 3], ['Problem-solving and data analysis', 2, 3]]);
  assert.deepEqual(focusTopics(byName.Dilnoza, 2).map(row => row.topic), ['Algebra', 'Geometry and trigonometry']);
  assert.deepEqual(focusTopics(byName.Aziza), [], 'a perfect paper has nothing to work on');
  const tie = gradeClass(parseAnswerKey('1,A,One\n2,A,Two\n3,A,Two'), [{ name: 'T', answers: ['B', 'B', 'B'] }])[0];
  assert.deepEqual(tie.topics.map(row => row.topic), ['Two', 'One'], 'the topic with more missed questions comes first');
});

test('the class summary reports the average, the weakest topics, the hardest questions and who needs support', () => {
  const { key, graded } = sample();
  const summary = summariseClass(graded, key, { threshold: 50 });
  assert.equal(summary.count, 8);
  assert.equal(summary.average, 71);
  assert.equal(summary.highest, 100);
  assert.equal(summary.lowest, 25);
  assert.deepEqual(summary.attention.map(student => student.name), ['Nigora']);
  assert.deepEqual(summariseClass(graded, key, { threshold: 70 }).attention.map(student => student.name), ['Nigora', 'Dilnoza', 'Javlon', 'Timur']);
  assert.equal(summary.topics[0].topic, 'Geometry and trigonometry');
  assert.equal(summary.hardest.length, 5);
  assert.equal(summary.hardest[0].percent <= summary.hardest[4].percent, true);
  assert.equal(summariseClass([], key), null);
});

test('only topics named like a FocusED SAT domain get a lesson link', () => {
  assert.match(studyLinkForTopic('Algebra'), /^https:\/\/focused-edu\.vercel\.app\/exam-prep\/sat\?subject=.*sat-mathematics.*unit=.*algebra/);
  assert.match(studyLinkForTopic(' craft and structure '), /sat-reading-writing/);
  assert.equal(studyLinkForTopic('Quadratics'), null);
  const { byName } = sample();
  assert.equal(studyLinksFor(byName.Dilnoza).length, 3);
  assert.equal(parentLink(byName.Aziza), 'https://focused-edu.vercel.app/mock-exams');
  assert.match(parentLink(byName.Dilnoza), /sat-mathematics-algebra/, 'the weakest topic with a lesson is linked');
});

test('the parent message is short, names the weak topics and is available in three languages', () => {
  const { byName } = sample();
  const en = parentMessage(byName.Dilnoza, { centre: 'Centre', test: 'Mock 4', date: '5 December 2026' });
  assert.equal(en.split('\n').length, 4);
  assert.match(en, /^Centre · Mock 4 · 5 December 2026\nDilnoza: 7 of 12 correct \(58%\)\.\nNeeds most work: Algebra, Geometry and trigonometry\.\nFree practice and lessons: https:/);
  assert.match(parentMessage(byName.Dilnoza, { language: 'uz' }), /12 tadan 7 ta to‘g‘ri \(58%\)\.\nKo‘proq e’tibor kerak: /);
  assert.match(parentMessage(byName.Dilnoza, { language: 'ru' }), /7 из 12 верно \(58%\)\.\nНужно подтянуть: /);
  assert.match(parentMessage(byName.Aziza, { language: 'en' }), /No questions missed/);
  assert.equal(parentMessage(byName.Aziza, { includeLink: false }).includes('https://'), false);
  assert.match(parentMessage(byName.Aziza, { language: 'xx' }), /12 of 12 correct/, 'an unknown language falls back to English');
});

test('the Telegram share link encodes the link and the text separately', () => {
  const href = telegramShareHref('A & B: 7/12\nnext', 'https://focused-edu.vercel.app/x?a=1&b=2');
  assert.equal(href, 'https://t.me/share/url?url=https%3A%2F%2Ffocused-edu.vercel.app%2Fx%3Fa%3D1%26b%3D2&text=A%20%26%20B%3A%207%2F12%0Anext');
});

test('the results export quotes cells and neutralises spreadsheet formulas', () => {
  const key = parseAnswerKey('1,A,Topic one\n2,B,Topic two');
  const graded = gradeClass(key, [{ name: '=HYPERLINK("x")', answers: ['A', 'C'] }, { name: 'Lee, Ann', answers: ['A', 'B'] }]);
  const lines = resultsCsv(graded, key).trimEnd().split('\r\n');
  assert.equal(lines[0], 'Name,Correct,Total,Percent,Work on next,1,2');
  assert.equal(lines[1], '"\'=HYPERLINK(""x"")",1,2,50,Topic two,1,0');
  assert.equal(lines[2], '"Lee, Ann",2,2,100,,1,1');
});

test('oversized input is refused instead of freezing the page', () => {
  assert.match(parseAnswerKey('1,A\n'.repeat(130_000)).errors[0], /too large/);
  const key = parseAnswerKey('1,A');
  assert.match(parseResponses('x'.repeat(400_001), key).errors[0], /too large/);
  const many = parseAnswerKey(Array.from({ length: 201 }, (_, index) => `${index + 1},A`).join('\n'));
  assert.match(many.errors[0], /limit is 200/);
});
