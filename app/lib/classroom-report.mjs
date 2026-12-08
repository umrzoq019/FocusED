// Builds the detailed report (topics, subtopics, knowledge and application, class rank) from a summative assigned to a
// classroom. Unlike the pasted mock test, marks here can be partial, so every figure is weighted by marks.
// Pure functions only: nothing here reads storage or the network.
import { DEFAULT_TOPIC, SKILLS, normaliseSkill, skillInsights } from './mock-report.mjs';
import { isPaperSubmitted } from './exam-validation.mjs';

const SKILL_ORDER = new Map(SKILLS.map((skill, index) => [skill, index]));
const percentOf = (earned, possible) => (possible > 0 ? Math.round((earned / possible) * 100) : 0);
const whole = value => (Number.isFinite(Number(value)) && value !== null && value !== '' ? Number(value) : null);
const cleanText = (value, limit = 120) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, limit);

/** Teacher-chosen topic, subtopic and skill for a question. Kept on the device, so it can be applied to older summatives too. */
export function sanitizeTagOverrides(input) {
  const result = {};
  if (!input || typeof input !== 'object' || Array.isArray(input)) return result;
  for (const [label, value] of Object.entries(input).slice(0, 200)) {
    if (!value || typeof value !== 'object') continue;
    const tag = { topic: cleanText(value.topic), subtopic: cleanText(value.subtopic), skill: normaliseSkill(value.skill) || '' };
    if (tag.topic || tag.subtopic || tag.skill) result[cleanText(label, 80)] = tag;
  }
  return result;
}

const paperMarkRows = paper => (Array.isArray(paper?.grading_results?.results) ? paper.grading_results.results : []);

/** The questions to report on. Typed summatives list their own questions; uploaded-paper summatives use what grading recorded. */
export function reportQuestions(exam, papers = [], overrides = {}) {
  const tags = sanitizeTagOverrides(overrides);
  const base = [];
  if (Array.isArray(exam?.questions) && exam.questions.length) {
    exam.questions.forEach((question, index) => {
      const label = String(question.id ?? index + 1);
      const partMarks = Array.isArray(question.parts) ? question.parts.reduce((sum, part) => sum + (Number(part.marks) || 0), 0) : 0;
      base.push({ label, marks: Number(question.marks) || partMarks || 0, topic: cleanText(question.topic), subtopic: cleanText(question.subtopic), skill: normaliseSkill(question.skill) || '', text: cleanText(question.text, 160) });
    });
  } else {
    const seen = new Map();
    for (const paper of papers) for (const row of paperMarkRows(paper)) {
      const label = String(row.questionId ?? '').trim();
      if (label && !seen.has(label)) seen.set(label, { label, marks: Number(row.marksAvailable) || 0, topic: '', subtopic: '', skill: '', text: '' });
    }
    const scheme = Array.isArray(exam?.markScheme || exam?.mark_scheme) ? exam.markScheme || exam.mark_scheme : [];
    for (const row of scheme) { const entry = seen.get(String(row?.questionId ?? '')); if (entry && row.topic) entry.topic = cleanText(row.topic); }
    base.push(...seen.values());
  }
  return base.map(question => {
    const tag = tags[question.label] || {};
    return { ...question, topic: tag.topic || question.topic || DEFAULT_TOPIC, subtopic: tag.subtopic ?? question.subtopic ?? '', skill: tag.skill || question.skill || null };
  });
}

const aggregate = (items, keyOf, make) => {
  const map = new Map();
  for (const item of items) {
    const key = keyOf(item);
    if (key === null) continue;
    const entry = map.get(key) || make(item);
    entry.correct += item.earned; entry.total += item.possible;
    map.set(key, entry);
  }
  return [...map.values()].map(entry => ({ ...entry, percent: percentOf(entry.correct, entry.total) }));
};
const SUB_KEY = item => (item.subtopic ? item.topic + '\u0000' + item.subtopic : null);
// Weakest first. A larger gap in marks comes first on a tie, then the order topics appear on the paper.
const byNeed = order => (a, b) => (a.percent - b.percent) || ((b.total - b.correct) - (a.total - a.correct)) || ((order.get(a.topic) ?? 0) - (order.get(b.topic) ?? 0));

function answeredQuestion(paper, question, row) {
  if (row?.gradingMethod === 'unanswered') return false;
  if (!paper?.answers || typeof paper.answers !== 'object' || Array.isArray(paper.answers)) return true;
  const own = String(paper.answers[question.label] ?? '').trim();
  return own !== '' || Object.entries(paper.answers).some(([id, value]) => id.startsWith(question.label + '_') && String(value ?? '').trim() !== '');
}

/**
 * Build the report for one summative.
 * `students` are `{ userId, name }`; papers come from `exam.studentPapers[userId]`. Students without a submission are listed as
 * `absent` and never counted, so they cannot lower the class average or take a rank.
 */
export function buildClassroomReport(exam, students = [], { overrides = {} } = {}) {
  const papers = students.map(student => exam?.studentPapers?.[student.userId]).filter(Boolean);
  const questions = reportQuestions(exam, papers, overrides);
  const byLabel = new Map(questions.map(question => [question.label, question]));
  const examTotal = whole(exam?.totalMarks ?? exam?.total_marks);
  const possibleTotal = examTotal > 0 ? examTotal : questions.reduce((sum, question) => sum + question.marks, 0);
  const order = new Map();
  questions.forEach(question => { if (!order.has(question.topic)) order.set(question.topic, order.size); });

  const absent = [];
  const graded = [];
  const usedNames = new Map();
  for (const student of students) {
    const paper = exam?.studentPapers?.[student.userId];
    const finalMark = whole(paper?.mark), provisionalMark = whole(paper?.provisional_mark), awarded = whole(paper?.grading_results?.totalAwarded);
    const total = finalMark ?? provisionalMark ?? awarded;
    if (!paper || total === null || !(isPaperSubmitted(paper) || finalMark !== null)) { absent.push({ id: student.userId, name: student.name || 'Student', status: !paper ? 'notStarted' : total === null ? 'awaitingMark' : 'notSubmitted' }); continue; }
    const rows = new Map(paperMarkRows(paper).map(row => [String(row.questionId), row]));
    const results = [];
    for (const question of questions) {
      const row = rows.get(question.label);
      if (!row) continue;
      const possible = Number(row.marksAvailable) || question.marks;
      const earned = Math.min(possible, Math.max(0, Number(row.marksAwarded) || 0));
      results.push({ label: question.label, topic: question.topic, subtopic: question.subtopic, skill: question.skill, given: '', answered: answeredQuestion(paper, question, row), earned, possible, correct: possible > 0 && earned >= possible });
    }
    const questionSum = results.reduce((sum, item) => sum + item.earned, 0);
    const base = student.name || 'Student';
    const count = (usedNames.get(base.toLowerCase()) || 0) + 1;
    usedNames.set(base.toLowerCase(), count);
    const skills = aggregate(results, item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).sort((a, b) => SKILL_ORDER.get(a.skill) - SKILL_ORDER.get(b.skill));
    graded.push({
      id: student.userId, name: count > 1 ? `${base} (${count})` : base, unit: 'marks',
      correct: total, total: possibleTotal, percent: percentOf(total, possibleTotal),
      provisional: finalMark === null, adjusted: results.length > 0 && questionSum !== total, hasBreakdown: results.length > 0,
      unanswered: results.filter(item => !item.answered).length, results,
      topics: aggregate(results, item => item.topic, item => ({ topic: item.topic, correct: 0, total: 0 })).sort(byNeed(order)),
      subtopics: aggregate(results, SUB_KEY, item => ({ topic: item.topic, subtopic: item.subtopic, correct: 0, total: 0 })).sort(byNeed(order)),
      skills, insights: skillInsights(skills),
      missed: results.filter(item => !item.correct).map(item => item.label),
    });
  }

  // The class figures pool marks across everyone who has a question-level breakdown.
  const pooled = graded.flatMap(student => student.results);
  const classTopics = new Map(aggregate(pooled, item => item.topic, item => ({ topic: item.topic, correct: 0, total: 0 })).map(row => [row.topic, row.percent]));
  const classSubtopics = new Map(aggregate(pooled, SUB_KEY, item => ({ topic: item.topic, subtopic: item.subtopic, correct: 0, total: 0 })).map(row => [row.topic + '\u0000' + row.subtopic, row.percent]));
  const classSkills = new Map(aggregate(pooled, item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).map(row => [row.skill, row.percent]));
  const classAverage = graded.length ? Math.round(graded.reduce((sum, student) => sum + student.percent, 0) / graded.length) : 0;
  for (const student of graded) {
    for (const row of student.topics) row.classPercent = classTopics.get(row.topic);
    for (const row of student.subtopics) row.classPercent = classSubtopics.get(row.topic + '\u0000' + row.subtopic);
    for (const row of student.skills) row.classPercent = classSkills.get(row.skill);
    // Competition ranking on marks: equal totals share a rank and the next rank is skipped (1, 2, 2, 4).
    student.rank = 1 + graded.filter(other => other.correct > student.correct).length;
    student.ahead = graded.filter(other => other.correct < student.correct).length;
    student.tied = graded.some(other => other !== student && other.correct === student.correct);
    student.classSize = graded.length;
    student.classAverage = classAverage;
  }

  const key = { questions: questions.map(question => ({ label: question.label, id: question.label, topic: question.topic, subtopic: question.subtopic, skill: question.skill, marks: question.marks, text: question.text })), unit: 'marks' };
  key.hasSubtopics = key.questions.some(question => question.subtopic);
  key.hasSkills = key.questions.some(question => question.skill);
  return {
    key, graded, absent, questions,
    provisionalCount: graded.filter(student => student.provisional).length,
    adjustedCount: graded.filter(student => student.adjusted).length,
    noBreakdownCount: graded.filter(student => !student.hasBreakdown).length,
  };
}

/** Class overview for a marks-based report. Same shape as the pasted-test overview so one view can show both. */
export function summariseClassroom(graded, key, { threshold = 50 } = {}) {
  if (!graded.length) return null;
  const order = new Map();
  key.questions.forEach(question => { if (!order.has(question.topic)) order.set(question.topic, order.size); });
  const pooled = graded.flatMap(student => student.results);
  const topics = aggregate(pooled, item => item.topic, item => ({ topic: item.topic, correct: 0, total: 0 })).sort(byNeed(order));
  const subtopics = aggregate(pooled, SUB_KEY, item => ({ topic: item.topic, subtopic: item.subtopic, correct: 0, total: 0 })).sort(byNeed(order));
  const hardest = aggregate(pooled, item => item.label, item => ({ label: item.label, topic: item.topic, correct: 0, total: 0 }))
    .map(row => ({ ...row, index: key.questions.findIndex(question => question.label === row.label) }))
    .sort((a, b) => (a.percent - b.percent) || (a.index - b.index)).slice(0, 5);
  const limit = Number.isFinite(Number(threshold)) ? Number(threshold) : 50;
  return {
    unit: 'marks', count: graded.length,
    average: Math.round(graded.reduce((sum, student) => sum + student.percent, 0) / graded.length),
    highest: Math.max(...graded.map(student => student.percent)), lowest: Math.min(...graded.map(student => student.percent)),
    topics, subtopics, hardest,
    skills: aggregate(pooled, item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).sort((a, b) => SKILL_ORDER.get(a.skill) - SKILL_ORDER.get(b.skill)),
    ranking: [...graded].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)),
    attention: graded.filter(student => student.percent < limit).sort((a, b) => a.percent - b.percent || a.name.localeCompare(b.name)),
  };
}
