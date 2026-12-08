import assert from 'node:assert/strict';
import test from 'node:test';
import { buildClassroomReport, reportQuestions, sanitizeTagOverrides, summariseClassroom } from '../app/lib/classroom-report.mjs';
import { SKILLS, parentMessage, resultsCsv } from '../app/lib/mock-report.mjs';
import { normalizeExam } from '../app/lib/exam-validation.mjs';
import { examOutputSchema } from '../app/lib/exam-output-schema.mjs';

const row = (questionId, marksAwarded, marksAvailable) => ({ questionId, marksAwarded, marksAvailable, feedback: 'ok' });
const paper = (marks, extra = {}) => ({ submitted_at: '2026-12-01T09:00:00Z', mark: marks.reduce((a, b) => a + b, 0), grading_results: { results: [row(1, marks[0], 2), row(2, marks[1], 3), row(3, marks[2], 4), row(4, marks[3], 2)] }, ...extra });
const exam = () => ({
  id: 'sum1', name: 'Unit 3 test', total_marks: 11,
  questions: [
    { id: 1, type: 'mcq', text: 'Solve x+1=3', marks: 2, topic: 'Algebra', subtopic: 'Linear equations', skill: 'knowledge' },
    { id: 2, type: 'short', text: 'Solve 2x+3=11', marks: 3, topic: 'Algebra', subtopic: 'Linear equations', skill: 'application' },
    { id: 3, type: 'structured', text: 'Circle problem', marks: 4, topic: 'Geometry', subtopic: 'Circles', skill: 'application', parts: [{ label: '(a)', marks: 2 }, { label: '(b)', marks: 2 }] },
    { id: 4, type: 'essay', text: 'Explain the proof', marks: 2, topic: 'Geometry', subtopic: 'Circles', skill: 'reasoning' },
  ],
  studentPapers: {
    ava: paper([2, 3, 4, 2]),
    ben: paper([2, 2, 2, 1]),
    cem: paper([2, 2, 2, 1]),
    dina: { submitted_at: '2026-12-01T09:00:00Z', mark: null, provisional_mark: 1, is_ai_submission: true, grading_results: { gradingMethod: 'ai', results: [row(1, 0, 2), row(2, 0, 3), row(3, 1, 4), row(4, 0, 2)] } },
    fay: { submitted_at: '2026-12-01T09:00:00Z' },
  },
});
const roster = [{ userId: 'ava', name: 'Ava' }, { userId: 'ben', name: 'Ben' }, { userId: 'cem', name: 'Cem' }, { userId: 'dina', name: 'Dina' }, { userId: 'eli', name: 'Eli' }, { userId: 'fay', name: 'Fay' }];
const byName = (report, name) => report.graded.find(student => student.name === name);

test('marks, percent and competition rank use real marks, and ties share a rank', () => {
  const report = buildClassroomReport(exam(), roster);
  assert.deepEqual(report.graded.map(s => [s.name, s.correct, s.total, s.percent, s.rank, s.tied]), [['Ava', 11, 11, 100, 1, false], ['Ben', 7, 11, 64, 2, true], ['Cem', 7, 11, 64, 2, true], ['Dina', 1, 11, 9, 4, false]]);
  assert.equal(byName(report, 'Ava').ahead, 3);
  assert.equal(byName(report, 'Ben').ahead, 1);
  assert.equal(byName(report, 'Ava').classSize, 4);
  assert.equal(byName(report, 'Ava').classAverage, 59);
  assert.ok(report.graded.every(student => student.unit === 'marks'));
});

test('students without a mark are listed as absent and never ranked or averaged', () => {
  const report = buildClassroomReport(exam(), roster);
  assert.deepEqual(report.absent.map(item => [item.name, item.status]), [['Eli', 'notStarted'], ['Fay', 'awaitingMark']]);
  assert.equal(report.graded.length, 4);
});

test('provisional AI marks are included and flagged until the teacher confirms them', () => {
  const report = buildClassroomReport(exam(), roster);
  assert.equal(report.provisionalCount, 1);
  assert.equal(byName(report, 'Dina').provisional, true);
  assert.equal(byName(report, 'Ava').provisional, false);
  const confirmed = exam(); confirmed.studentPapers.dina.mark = 1; confirmed.studentPapers.dina.is_ai_submission = false;
  assert.equal(buildClassroomReport(confirmed, roster).provisionalCount, 0);
});

test('topics, subtopics and skills are weighted by marks, with class comparison', () => {
  const report = buildClassroomReport(exam(), roster);
  const ben = byName(report, 'Ben');
  assert.deepEqual(ben.topics.map(r => [r.topic, r.correct, r.total, r.percent, r.classPercent]), [['Geometry', 3, 6, 50, 54], ['Algebra', 4, 5, 80, 65]]);
  assert.deepEqual(ben.subtopics.map(r => [r.subtopic, r.correct, r.total]), [['Circles', 3, 6], ['Linear equations', 4, 5]]);
  assert.deepEqual(ben.skills.map(r => [r.skill, r.correct, r.total, r.percent, r.classPercent]), [['knowledge', 2, 2, 100, 75], ['application', 4, 7, 57, 57], ['reasoning', 1, 2, 50, 50]]);
  assert.deepEqual(ben.insights.map(item => item.code), ['knowsNotApplies', 'reasoningLow']);
  assert.deepEqual(ben.missed, ['2', '3', '4']);
});

test('a teacher-changed total is ranked as entered and flagged', () => {
  const changed = exam(); changed.studentPapers.cem.mark = 9;
  const report = buildClassroomReport(changed, roster);
  assert.deepEqual(report.graded.map(s => [s.name, s.rank]), [['Ava', 1], ['Ben', 3], ['Cem', 2], ['Dina', 4]]);
  assert.equal(byName(report, 'Cem').adjusted, true);
  assert.equal(report.adjustedCount, 1);
});

test('a paper with only a typed-in total is ranked but has no breakdown', () => {
  const quick = exam(); quick.studentPapers.ben = { submitted_at: '2026-12-01T09:00:00Z', mark: 8 };
  const report = buildClassroomReport(quick, roster);
  const ben = byName(report, 'Ben');
  assert.equal(ben.hasBreakdown, false);
  assert.equal(ben.rank, 2);
  assert.deepEqual(ben.topics, []);
  assert.equal(report.noBreakdownCount, 1);
  assert.equal(summariseClassroom(report.graded, report.key).count, 4);
});

test('duplicate names stay distinct and keep their own marks', () => {
  const twin = exam();
  twin.studentPapers.ben2 = paper([0, 0, 0, 0]);
  const report = buildClassroomReport(twin, [...roster, { userId: 'ben2', name: 'Ben' }]);
  assert.deepEqual(report.graded.filter(s => s.name.startsWith('Ben')).map(s => [s.name, s.correct]), [['Ben', 7], ['Ben (2)', 0]]);
});

test('teacher tags fill gaps and override exam tags; unknown skills are dropped', () => {
  const plain = exam(); plain.questions.forEach(q => { delete q.subtopic; delete q.skill; });
  const tagged = reportQuestions(plain, [], { 1: { topic: 'Number', subtopic: 'Equations', skill: 'Recall' }, 2: { skill: 'banana' } });
  assert.deepEqual(tagged.slice(0, 2).map(q => [q.topic, q.subtopic, q.skill]), [['Number', 'Equations', 'knowledge'], ['Algebra', '', null]]);
  assert.deepEqual(sanitizeTagOverrides({ 1: { topic: '  A\u0000  B ', skill: 'APPLY' }, 2: {}, 3: 'x' }), { 1: { topic: 'A B', subtopic: '', skill: 'application' } });
  assert.deepEqual(sanitizeTagOverrides(null), {});
  assert.ok(SKILLS.includes('reasoning'));
});

test('uploaded-paper summatives are reported from the marks grading recorded', () => {
  const uploaded = { id: 's2', name: 'Paper 2', total_marks: 6, mark_scheme: [{ questionId: '1', topic: 'Reading' }], studentPapers: {
    a: { uploaded_at: '2026-12-01T09:00:00Z', files: [{ name: 'a.pdf' }], mark: 5, grading_results: { results: [row('1', 3, 4), row('2', 2, 2)] } },
    b: { uploaded_at: '2026-12-01T09:00:00Z', files: [{ name: 'b.pdf' }], mark: 2, grading_results: { results: [row('1', 1, 4), row('2', 1, 2)] } },
  } };
  const report = buildClassroomReport(uploaded, [{ userId: 'a', name: 'A' }, { userId: 'b', name: 'B' }]);
  assert.deepEqual(report.key.questions.map(q => [q.label, q.topic, q.marks]), [['1', 'Reading', 4], ['2', 'General', 2]]);
  assert.deepEqual(report.graded.map(s => [s.name, s.correct, s.rank]), [['A', 5, 1], ['B', 2, 2]]);
});

test('class overview pools marks and finds the hardest questions by share of marks', () => {
  const report = buildClassroomReport(exam(), roster);
  const summary = summariseClassroom(report.graded, report.key, { threshold: 50 });
  assert.equal(summary.count, 4); assert.equal(summary.average, 59); assert.equal(summary.highest, 100); assert.equal(summary.lowest, 9);
  assert.deepEqual(summary.hardest.map(item => [item.label, item.percent]).slice(0, 2), [['4', 50], ['3', 56]]);
  assert.deepEqual(summary.attention.map(s => s.name), ['Dina']);
  assert.deepEqual(summary.ranking.map(s => s.name), ['Ava', 'Ben', 'Cem', 'Dina']);
});

test('parent messages and the CSV speak in marks, not right and wrong', () => {
  const report = buildClassroomReport(exam(), roster);
  const ben = byName(report, 'Ben');
  assert.match(parentMessage(ben, { language: 'en', includeLink: false, includeRank: true }), /Ben: 7 of 11 marks \(64%\)\.\n.*\nClass rank: joint 2 of 4\./);
  assert.match(parentMessage(ben, { language: 'uz', includeLink: false }), /11 balldan 7 ball/);
  assert.match(parentMessage(ben, { language: 'ru', includeLink: false }), /7 из 11 баллов/);
  const csv = resultsCsv(report.graded, report.key).split('\r\n');
  assert.equal(csv[0], 'Name,Marks,Out of,Percent,Rank,Knowledge %,Application %,Reasoning %,Work on next,1,2,3,4');
  assert.equal(csv[2], 'Ben,7,11,64,2,100,57,50,Geometry; Algebra,2,2,2,1');
});

test('newly generated exams keep a valid subtopic and skill, and older output still validates', () => {
  const base = index => ({ id: index, type: 'short', text: 'Q' + index, marks: 2, topic: 'Algebra', parts: null, options: null });
  const scheme = index => ({ questionId: index, answers: 'A', markAllocation: '2', totalMarks: 2, criteria: [{ id: 'm1', description: 'x', marks: 2, partLabel: '' }] });
  const data = { title: 'T', questions: [{ ...base(1), subtopic: '  Linear   equations ', skill: 'Application' }, { ...base(2), skill: 'banana' }, base(3)], markScheme: [scheme(1), scheme(2), scheme(3)] };
  const { questions } = normalizeExam(data, { expectedCount: 3 }) ;
  assert.deepEqual([questions[0].subtopic, questions[0].skill], ['Linear equations', 'application']);
  assert.ok(!('skill' in questions[1]) && !('subtopic' in questions[1]) && !('subtopic' in questions[2]));
  const item = examOutputSchema(2, 'short').properties.questions.items;
  assert.ok(item.required.includes('subtopic') && item.required.includes('skill'));
  assert.deepEqual(item.properties.skill.enum, ['knowledge', 'application', 'reasoning']);
});
