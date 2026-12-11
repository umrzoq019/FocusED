// Grades a class mock test from pasted tables and builds per-student reports.
// Pure functions only: the tool runs in the browser and nothing here touches the network or storage.
import { mockAnswerCorrect, mockNumericValue } from './mock-exam.mjs';
import { SITE_ORIGIN } from './public-site.mjs';
import { SAT_DOMAINS, satStudyHref } from './sat-study-links.mjs';

export const MAX_QUESTIONS = 200;
export const MAX_STUDENTS = 300;
export const MAX_INPUT_CHARS = 400_000;
export const DEFAULT_TOPIC = 'General';
export const REPORT_LANGUAGES = Object.freeze(['en', 'uz', 'ru']);

export const SKILLS = Object.freeze(['knowledge', 'application', 'reasoning']);
const SKILL_WORDS = {
  knowledge: ['knowledge', 'know', 'knowing', 'recall', 'remember', 'remembering', 'fact', 'facts', 'definition', 'understanding', 'bilim', 'знание', 'знания'],
  application: ['application', 'apply', 'applying', 'use', 'using', 'qo\u2018llash', 'qollash', 'применение', 'применять'],
  reasoning: ['reasoning', 'reason', 'analysis', 'analyse', 'analyze', 'analysing', 'analyzing', 'evaluation', 'evaluate', 'problem solving', 'problem-solving', 'mulohaza', 'рассуждение', 'анализ'],
};
/** Map free text such as "Recall" or "Apply" to knowledge, application or reasoning. Returns null when blank or unknown. */
export function normaliseSkill(value) {
  const word = String(value ?? '').trim().toLowerCase();
  if (!word) return null;
  return SKILLS.find(skill => SKILL_WORDS[skill].includes(word)) || null;
}

const KEY_HEADERS = new Set(['answer', 'answers', 'key', 'correct', 'javob', 'javoblar', 'ответ', 'ответы']);
const LABEL_HEADERS = new Set(['question', 'questions', 'q', 'no', 'no.', '#', 'savol', 'вопрос', '№']);

/** Split pasted spreadsheet text into trimmed rows. Handles tabs, semicolons, commas, quotes, CRLF and a BOM. */
export function parseTable(text) {
  const source = String(text ?? '').replace(/^﻿/, '');
  if (!source.trim()) return [];
  const firstLine = source.split(/\r?\n/).find(line => line.trim()) || '';
  let inQuotes = false;
  const counts = { '\t': 0, ';': 0, ',': 0 };
  for (const char of firstLine) {
    if (char === '"') inQuotes = !inQuotes;
    else if (!inQuotes && char in counts) counts[char] += 1;
  }
  const delimiter = counts['\t'] > 0 ? '\t' : counts[';'] > counts[','] ? ';' : ',';
  const rows = [];
  let row = [], cell = '', quoted = false;
  const endCell = () => { row.push(cell.trim()); cell = ''; };
  const endRow = () => { endCell(); if (row.some(value => value !== '')) rows.push(row); row = []; };
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') { if (source[index + 1] === '"') { cell += '"'; index += 1; } else quoted = false; } else cell += char;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === delimiter) endCell();
    else if (char === '\n') endRow();
    else if (char === '\r') { if (source[index + 1] !== '\n') endRow(); } else cell += char;
  }
  if (cell !== '' || row.length) endRow();
  return rows;
}

const normLabel = value => String(value ?? '').toLowerCase().replace(/^(question|savol|вопрос|q|№|#)\s*/, '').trim();

/** Answer key rows: question, answer (use | between accepted answers), then optional topic, subtopic and skill. A header row is optional. */
export function parseAnswerKey(text) {
  const result = { questions: [], errors: [], warnings: [] };
  if (String(text ?? '').length > MAX_INPUT_CHARS) return { ...result, errors: ['The answer key is too large. Keep it under 400,000 characters.'] };
  let rows = parseTable(text);
  if (!rows.length) return result;
  const head = rows[0].map(value => value.toLowerCase());
  if (KEY_HEADERS.has(head[1] ?? '') || LABEL_HEADERS.has(head[0] ?? '')) rows = rows.slice(1);
  const seen = new Set();
  rows.forEach((row, index) => {
    const line = index + 1;
    const label = row[0] ?? '';
    const answers = (row[1] ?? '').split('|').map(value => value.trim()).filter(Boolean);
    if (!label) { result.errors.push(`Key row ${line}: the question number is empty.`); return; }
    if (!answers.length) { result.errors.push(`Key row ${line} (question ${label}): the correct answer is empty.`); return; }
    const id = normLabel(label);
    if (seen.has(id)) { result.errors.push(`Key row ${line}: question ${label} appears twice.`); return; }
    seen.add(id);
    const type = answers.every(answer => mockNumericValue(answer) !== null) ? 'numeric' : 'text';
    const skillText = (row[4] ?? '').trim();
    const skill = normaliseSkill(skillText);
    if (skillText && !skill) result.warnings.push(`Question ${label}: the skill "${skillText.slice(0, 30)}" is not recognised. Use Knowledge, Application or Reasoning. It was left blank.`);
    result.questions.push({ label, id, answers, type, topic: (row[2] ?? '').trim() || DEFAULT_TOPIC, subtopic: (row[3] ?? '').trim(), skill });
  });
  result.hasSubtopics = result.questions.some(question => question.subtopic);
  result.hasSkills = result.questions.some(question => question.skill);
  if (result.questions.length > MAX_QUESTIONS) result.errors.push(`The key has ${result.questions.length} questions. The limit is ${MAX_QUESTIONS}.`);
  return result;
}

/** Student rows: name first, then one answer per question. The header row names the questions. */
export function parseResponses(text, key) {
  const result = { students: [], errors: [], warnings: [], matchedBy: null };
  if (String(text ?? '').length > MAX_INPUT_CHARS) return { ...result, errors: ['The student answers are too large. Keep them under 400,000 characters.'] };
  const rows = parseTable(text);
  if (!rows.length) return result;
  if (!key?.questions?.length) return { ...result, errors: ['Add the answer key first.'] };
  if (rows.length < 2) return { ...result, errors: ['Add a header row with the question numbers, then one row per student.'] };
  const header = rows[0].slice(1).map(normLabel);
  const positions = new Map();
  header.forEach((label, index) => { if (label && !positions.has(label)) positions.set(label, index); });
  const byLabel = key.questions.every(question => positions.has(question.id));
  let columns;
  if (byLabel) {
    columns = key.questions.map(question => positions.get(question.id) + 1);
    result.matchedBy = 'labels';
    const extra = header.length - key.questions.length;
    if (extra > 0) result.warnings.push(`${extra} extra column${extra === 1 ? '' : 's'} in the answers were ignored because they are not in the key.`);
  } else if (header.length === key.questions.length) {
    columns = key.questions.map((_, index) => index + 1);
    result.matchedBy = 'position';
    result.warnings.push('The column headings do not match the key, so answers were matched by column position. Check that the order is the same.');
  } else {
    return { ...result, errors: [`The key has ${key.questions.length} questions but the answers have ${header.length} answer column${header.length === 1 ? '' : 's'}, and the headings do not match the key's question numbers.`] };
  }
  const names = new Map();
  rows.slice(1).forEach((row, index) => {
    const base = row[0] ?? '';
    if (!base) { result.warnings.push(`Answer row ${index + 2} was skipped because it has no student name.`); return; }
    const count = (names.get(base.toLowerCase()) || 0) + 1;
    names.set(base.toLowerCase(), count);
    const name = count > 1 ? `${base} (${count})` : base;
    if (count > 1) result.warnings.push(`The name "${base}" appears more than once. The later row is shown as "${name}".`);
    result.students.push({ name, answers: columns.map(column => row[column] ?? '') });
  });
  if (result.students.length > MAX_STUDENTS) result.errors.push(`There are ${result.students.length} students. The limit is ${MAX_STUDENTS}.`);
  return result;
}

const percentOf = (correct, total) => (total ? Math.round((correct / total) * 100) : 0);
// Weakest first. More missed questions come first on a tie, then the order topics appear in the key.
const byNeed = order => (a, b) => (a.percent - b.percent) || ((b.total - b.correct) - (a.total - a.correct)) || (order.get(a.topic) - order.get(b.topic));

const aggregate = (rows, keyOf, make) => {
  const map = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (key === null) continue;
    const entry = map.get(key) || make(row);
    entry.total += 1;
    if (row.correct) entry.correct += 1;
    map.set(key, entry);
  }
  return [...map.values()].map(entry => ({ ...entry, percent: percentOf(entry.correct, entry.total) }));
};
const SKILL_ORDER = new Map(SKILLS.map((skill, index) => [skill, index]));

/** Short written findings about how knowledge, application and reasoning compare. Needs at least two questions per skill. */
export function skillInsights(skills) {
  const find = name => skills.find(row => row.skill === name && row.total >= 2);
  const knowledge = find('knowledge'), application = find('application'), reasoning = find('reasoning');
  const insights = [];
  if (knowledge && application) {
    const gap = knowledge.percent - application.percent;
    insights.push({ code: gap >= 20 ? 'knowsNotApplies' : gap <= -20 ? 'appliesNotKnows' : 'balanced', knowledge: knowledge.percent, application: application.percent });
  }
  const others = [knowledge, application].filter(Boolean);
  if (reasoning && others.length) {
    const base = Math.round(others.reduce((sum, row) => sum + row.percent, 0) / others.length);
    if (base - reasoning.percent >= 20) insights.push({ code: 'reasoningLow', reasoning: reasoning.percent, base });
  }
  return insights;
}

export function gradeClass(key, students) {
  const order = new Map();
  key.questions.forEach(question => { if (!order.has(question.topic)) order.set(question.topic, order.size); });
  const graded = students.map(student => {
    const results = key.questions.map((question, index) => {
      const given = student.answers[index] ?? '';
      return { label: question.label, topic: question.topic, subtopic: question.subtopic || '', skill: question.skill || null, given, answered: given.trim() !== '', correct: mockAnswerCorrect(question, given) === true };
    });
    const topics = aggregate(results, item => item.topic, item => ({ topic: item.topic, correct: 0, total: 0 })).sort(byNeed(order));
    const subtopics = aggregate(results, item => (item.subtopic ? item.topic + '\u0000' + item.subtopic : null), item => ({ topic: item.topic, subtopic: item.subtopic, correct: 0, total: 0 }));
    const skills = aggregate(results, item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).sort((a, b) => SKILL_ORDER.get(a.skill) - SKILL_ORDER.get(b.skill));
    const correct = results.filter(item => item.correct).length;
    return { name: student.name, correct, total: results.length, percent: percentOf(correct, results.length), unanswered: results.filter(item => !item.answered).length, results, topics, subtopics, skills, insights: skillInsights(skills), missed: results.filter(item => !item.correct).map(item => item.label) };
  });
  // Class figures let each report show how the student compares with the class.
  const classTopics = new Map(aggregate(graded.flatMap(student => student.results), item => item.topic, item => ({ topic: item.topic, correct: 0, total: 0 })).map(row => [row.topic, row.percent]));
  const classSubtopics = new Map(aggregate(graded.flatMap(student => student.results), item => (item.subtopic ? item.topic + '\u0000' + item.subtopic : null), item => ({ topic: item.topic, subtopic: item.subtopic, correct: 0, total: 0 })).map(row => [row.topic + '\u0000' + row.subtopic, row.percent]));
  const classSkills = new Map(aggregate(graded.flatMap(student => student.results), item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).map(row => [row.skill, row.percent]));
  const classAverage = graded.length ? Math.round(graded.reduce((sum, student) => sum + (student.total ? student.correct / student.total : 0), 0) / graded.length * 100) : 0;
  for (const student of graded) {
    for (const row of student.topics) row.classPercent = classTopics.get(row.topic);
    for (const row of student.subtopics) row.classPercent = classSubtopics.get(row.topic + '\u0000' + row.subtopic);
    for (const row of student.skills) row.classPercent = classSkills.get(row.skill);
    student.subtopics.sort(byNeed(order));
    // Competition ranking: equal scores share a rank and the next rank is skipped (1, 2, 2, 4).
    student.rank = 1 + graded.filter(other => other.correct > student.correct).length;
    student.ahead = graded.filter(other => other.correct < student.correct).length;
    student.tied = graded.some(other => other !== student && other.correct === student.correct);
    student.classSize = graded.length;
    student.classAverage = classAverage;
  }
  return graded;
}

export function summariseClass(graded, key, { threshold = 50 } = {}) {
  if (!graded.length) return null;
  const order = new Map();
  key.questions.forEach(question => { if (!order.has(question.topic)) order.set(question.topic, order.size); });
  const topicTotals = new Map();
  for (const student of graded) for (const row of student.topics) {
    const sum = topicTotals.get(row.topic) || { topic: row.topic, correct: 0, total: 0 };
    sum.correct += row.correct; sum.total += row.total;
    topicTotals.set(row.topic, sum);
  }
  const topics = [...topicTotals.values()].map(row => ({ ...row, percent: percentOf(row.correct, row.total) })).sort(byNeed(order));
  const hardest = key.questions.map((question, index) => {
    const right = graded.filter(student => student.results[index].correct).length;
    return { label: question.label, topic: question.topic, correct: right, total: graded.length, percent: percentOf(right, graded.length), index };
  }).sort((a, b) => (a.percent - b.percent) || (a.index - b.index)).slice(0, 5);
  const average = Math.round(graded.reduce((sum, student) => sum + (student.total ? student.correct / student.total : 0), 0) / graded.length * 100);
  const limit = Number.isFinite(Number(threshold)) ? Number(threshold) : 50;
  return {
    count: graded.length, average,
    highest: Math.max(...graded.map(student => student.percent)), lowest: Math.min(...graded.map(student => student.percent)),
    topics, hardest,
    skills: aggregate(graded.flatMap(student => student.results), item => item.skill, item => ({ skill: item.skill, correct: 0, total: 0 })).sort((a, b) => SKILL_ORDER.get(a.skill) - SKILL_ORDER.get(b.skill)),
    ranking: [...graded].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)),
    attention: graded.filter(student => student.percent < limit).sort((a, b) => a.percent - b.percent || a.name.localeCompare(b.name)),
  };
}

/** Lesson link for a topic that matches a FocusED SAT domain name, otherwise null. */
export function studyLinkForTopic(topic) {
  const wanted = String(topic ?? '').trim().toLowerCase();
  for (const kind of ['rw', 'math']) {
    const row = SAT_DOMAINS[kind].find(item => item.domain.toLowerCase() === wanted);
    if (row) return SITE_ORIGIN + satStudyHref(kind, row.domain);
  }
  return null;
}

export const DEFAULT_STUDY_LINK = SITE_ORIGIN + '/mock-exams';

/** Topics a student should work on, weakest first. Topics answered fully correctly are left out. */
export const focusTopics = (student, limit = 3) => student.topics.filter(row => row.percent < 100).slice(0, limit);

export function studyLinksFor(student, limit = 3) {
  return focusTopics(student, limit).map(row => ({ topic: row.topic, href: studyLinkForTopic(row.topic) })).filter(item => item.href);
}

export const REPORT_COPY = Object.freeze({
  en: {
    rank: 'Class rank', rankOf: (r, n, tied) => `${tied ? 'Joint ' : ''}${r} of ${n}`, ahead: (a, n) => `Ahead of ${a} of ${n - 1} classmates`, classAvg: 'Class average', you: 'Student', cls: 'Class',
    subtopics: 'Subtopics to review', skills: 'Knowledge and application', skillNames: { knowledge: 'Knowledge', application: 'Application', reasoning: 'Reasoning' },
    insight: { knowsNotApplies: i => `Knows the content (${i.knowledge}%) but finds it harder to apply it (${i.application}%). Practise using each rule on new problems, not only recalling it.`, appliesNotKnows: i => `Applies ideas well (${i.application}%) but has gaps in the basics (${i.knowledge}%). Review definitions and key facts first.`, balanced: i => `Knowledge (${i.knowledge}%) and application (${i.application}%) are at a similar level.`, reasoningLow: i => `Multi-step reasoning (${i.reasoning}%) is behind the rest of the paper (${i.base}%). Practise explaining each step and checking the answer.` },
    rankLine: (r, n, tied) => `Class rank: ${tied ? 'joint ' : ''}${r} of ${n}.`,
    title: 'Mock exam report', score: 'Score', correctOf: (c, t) => `${c} of ${t} correct`, topics: 'Topic breakdown', topic: 'Topic', correct: 'Correct', share: 'Share',
    focus: 'Work on next', none: 'No questions missed. Well done.', review: 'Questions to review', unanswered: 'Left blank', study: 'Free lessons', note: 'Raw marks from one practice test, not a predicted exam score.', prepared: 'Prepared with FocusED',
    line: (name, c, t, p) => `${name}: ${c} of ${t} correct (${p}%).`, marksLine: (name, c, t, p) => `${name}: ${c} of ${t} marks (${p}%).`, marksOf: (c, t) => `${c} of ${t} marks`, marksHeader: 'Marks', hardestMarks: p => `${p}% of marks`, noBreakdown: 'No question-by-question marks are saved for this paper, so the topic and skill breakdown is not available. The total mark is still ranked.', provisionalNote: 'Includes provisional marks that the teacher has not confirmed yet.', need: topics => `Needs most work: ${topics}.`, perfect: 'No questions missed. Well done!', practice: 'Free practice and lessons:',
  },
  uz: {
    rank: 'Sinfdagi o‘rni', rankOf: (r, n, tied) => `${n} tadan ${r}-o‘rin${tied ? ' (teng)' : ''}`, ahead: (a, n) => `${n - 1} ta sinfdoshdan ${a} tasidan yuqori`, classAvg: 'Sinf o‘rtachasi', you: 'O‘quvchi', cls: 'Sinf',
    subtopics: 'Qayta ko‘rib chiqiladigan kichik mavzular', skills: 'Bilim va qo‘llash', skillNames: { knowledge: 'Bilim', application: 'Qo‘llash', reasoning: 'Mulohaza' },
    insight: { knowsNotApplies: i => `Mavzuni biladi (${i.knowledge}%), lekin uni amalda qo‘llash qiyinroq (${i.application}%). Qoidani eslab qolishdan tashqari, yangi masalalarda ishlatib ko‘ring.`, appliesNotKnows: i => `Bilimni yaxshi qo‘llaydi (${i.application}%), lekin asosiy tushunchalarda bo‘shliqlar bor (${i.knowledge}%). Avval ta’riflar va asosiy faktlarni takrorlang.`, balanced: i => `Bilim (${i.knowledge}%) va qo‘llash (${i.application}%) deyarli bir xil darajada.`, reasoningLow: i => `Ko‘p bosqichli mulohaza (${i.reasoning}%) qolgan savollardan (${i.base}%) past. Har bir qadamni tushuntirib, javobni tekshirib mashq qiling.` },
    rankLine: (r, n, tied) => `Sinfdagi o‘rni: ${n} tadan ${r}-o‘rin${tied ? ' (teng)' : ''}.`,
    title: 'Mock imtihon hisoboti', score: 'Natija', correctOf: (c, t) => `${t} tadan ${c} ta to‘g‘ri`, topics: 'Mavzular bo‘yicha natija', topic: 'Mavzu', correct: 'To‘g‘ri', share: 'Ulush',
    focus: 'Keyingi qadam', none: 'Barcha savollarga to‘g‘ri javob berilgan. Barakalla!', review: 'Qayta ko‘rib chiqiladigan savollar', unanswered: 'Javobsiz', study: 'Bepul darslar', note: 'Bu bitta mashq testining xom natijasi, rasmiy imtihon balining bashorati emas.', prepared: 'FocusED yordamida tayyorlandi',
    line: (name, c, t, p) => `${name}: ${t} tadan ${c} ta to‘g‘ri (${p}%).`, marksLine: (name, c, t, p) => `${name}: ${t} balldan ${c} ball (${p}%).`, marksOf: (c, t) => `${t} balldan ${c} ball`, marksHeader: 'Ball', hardestMarks: p => `ballarning ${p}%`, noBreakdown: 'Bu ish uchun savollar bo‘yicha ballar saqlanmagan, shuning uchun mavzu va ko‘nikmalar bo‘yicha tahlil mavjud emas. Umumiy ball reytingda hisobga olinadi.', provisionalNote: 'O‘qituvchi hali tasdiqlamagan dastlabki ballar kiritilgan.', need: topics => `Ko‘proq e’tibor kerak: ${topics}.`, perfect: 'Barcha savollarga to‘g‘ri javob berilgan. Barakalla!', practice: 'Bepul mashqlar va darslar:',
  },
  ru: {
    rank: 'Место в классе', rankOf: (r, n, tied) => `${tied ? 'Разделённое ' : ''}${r} из ${n}`, ahead: (a, n) => `Впереди ${a} из ${n - 1} одноклассников`, classAvg: 'Среднее по классу', you: 'Ученик', cls: 'Класс',
    subtopics: 'Подтемы для повторения', skills: 'Знание и применение', skillNames: { knowledge: 'Знание', application: 'Применение', reasoning: 'Рассуждение' },
    insight: { knowsNotApplies: i => `Знает материал (${i.knowledge}%), но хуже применяет его (${i.application}%). Тренируйте применение правил в новых задачах, а не только их повторение.`, appliesNotKnows: i => `Хорошо применяет идеи (${i.application}%), но есть пробелы в основах (${i.knowledge}%). Сначала повторите определения и ключевые факты.`, balanced: i => `Знание (${i.knowledge}%) и применение (${i.application}%) на близком уровне.`, reasoningLow: i => `Многошаговые рассуждения (${i.reasoning}%) слабее остальной работы (${i.base}%). Тренируйтесь объяснять каждый шаг и проверять ответ.` },
    rankLine: (r, n, tied) => `Место в классе: ${tied ? 'разделённое ' : ''}${r} из ${n}.`,
    title: 'Отчёт по пробному экзамену', score: 'Результат', correctOf: (c, t) => `${c} из ${t} верно`, topics: 'Результаты по темам', topic: 'Тема', correct: 'Верно', share: 'Доля',
    focus: 'Над чем работать', none: 'Все вопросы решены верно. Отлично!', review: 'Вопросы для повторения', unanswered: 'Без ответа', study: 'Бесплатные уроки', note: 'Это необработанный результат одного тренировочного теста, а не прогноз официального балла.', prepared: 'Подготовлено в FocusED',
    line: (name, c, t, p) => `${name}: ${c} из ${t} верно (${p}%).`, marksLine: (name, c, t, p) => `${name}: ${c} из ${t} баллов (${p}%).`, marksOf: (c, t) => `${c} из ${t} баллов`, marksHeader: 'Баллы', hardestMarks: p => `${p}% баллов`, noBreakdown: 'Для этой работы не сохранены баллы по вопросам, поэтому разбор по темам и навыкам недоступен. Итоговый балл учитывается в рейтинге.', provisionalNote: 'Учтены предварительные баллы, которые учитель ещё не подтвердил.', need: topics => `Нужно подтянуть: ${topics}.`, perfect: 'Все вопросы решены верно. Отлично!', practice: 'Бесплатные задания и уроки:',
  },
});

export const reportCopy = language => REPORT_COPY[language] || REPORT_COPY.en;

/** The best lesson link for a parent message: the weakest topic that has one, else the practice hub. */
export function parentLink(student) {
  return studyLinksFor(student, 3)[0]?.href || DEFAULT_STUDY_LINK;
}

/** Text a teacher can paste into Telegram. The link is left out when it is passed separately to the share URL. */
export function parentMessage(student, { language = 'en', centre = '', test = '', date = '', includeLink = true, includeRank = false, practiceUrl } = {}) {
  const copy = reportCopy(language);
  const lines = [];
  const heading = [centre, test, date].map(value => String(value ?? '').trim()).filter(Boolean).join(' · ');
  if (heading) lines.push(heading);
  lines.push((student.unit === 'marks' ? copy.marksLine : copy.line)(student.name, student.correct, student.total, student.percent));
  const weak = focusTopics(student, 2);
  lines.push(weak.length ? copy.need(weak.map(row => row.topic).join(', ')) : copy.perfect);
  if (includeRank && student.classSize > 1) lines.push(copy.rankLine(student.rank, student.classSize, student.tied));
  if (includeLink) lines.push(`${copy.practice} ${practiceUrl || parentLink(student)}`);
  return lines.join('\n');
}

export const telegramShareHref = (text, url) => 'https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text);

const csvCell = value => {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text; // stop spreadsheets reading a cell as a formula
  return /[",\n\r]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
};

/** One row per student with a 1 or 0 for every question, ready to chart in a spreadsheet. */
export function resultsCsv(graded, key) {
  const skillCells = student => SKILLS.map(skill => student.skills.find(row => row.skill === skill)?.percent ?? '');
  const marks = graded.some(student => student.unit === 'marks');
  const header = ['Name', marks ? 'Marks' : 'Correct', marks ? 'Out of' : 'Total', 'Percent', 'Rank', 'Knowledge %', 'Application %', 'Reasoning %', 'Work on next', ...key.questions.map(question => question.label)];
  // Marks reports show the marks earned on each question, because answers can earn part marks.
  const cells = student => key.questions.map((question, index) => {
    if (student.unit === 'marks') return student.results.find(item => item.label === question.label)?.earned ?? '';
    return student.results[index].correct ? 1 : 0;
  });
  const rows = graded.map(student => [student.name, student.correct, student.total, student.percent, student.rank, ...skillCells(student), focusTopics(student, 3).map(row => row.topic).join('; '), ...cells(student)]);
  return [header, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export const SAMPLE_CENTRE = 'Sample learning centre';
export const SAMPLE_TEST = 'Friday SAT Math mock (sample data)';
export const SAMPLE_KEY = ['Question,Answer,Topic,Subtopic,Skill', '1,B,Algebra,Linear equations,Knowledge', '2,12,Algebra,Linear equations,Application', '3,C,Algebra,Systems of equations,Application', '4,0.5|1/2,Algebra,Linear functions,Knowledge', '5,A,Advanced math,Quadratics,Knowledge', '6,D,Advanced math,Quadratics,Application', '7,3,Advanced math,Exponentials,Reasoning', '8,B,Problem-solving and data analysis,Percentages,Knowledge', '9,25,Problem-solving and data analysis,Percentages,Application', '10,C,Problem-solving and data analysis,Statistics,Reasoning', '11,A,Geometry and trigonometry,Circles,Knowledge', '12,60,Geometry and trigonometry,Triangles,Application'].join('\n');
export const SAMPLE_RESPONSES = ['Name,1,2,3,4,5,6,7,8,9,10,11,12', 'Aziza,B,12,C,1/2,A,D,3,B,25,C,A,60', 'Bekzod,B,12,C,0.5,A,B,3,B,20,C,D,60', 'Dilnoza,B,10,A,1/2,C,D,3,A,25,C,A,45', 'Javlon,A,12,C,2,A,D,7,B,25,B,A,60', 'Madina,B,12,C,1/2,A,D,3,B,25,C,A,45', 'Nigora,B,8,A,3,B,D,2,C,25,A,B,30', 'Sardor,B,12,C,1/2,C,D,3,B,25,A,A,60', 'Timur,B,12,A,0.5,A,A,,B,25,C,B,60'].join('\n');
