// Pure attempt logic. Browser draft recovery is kept in mock-attempt-storage.mjs.
export const normalizeMockAnswer = value => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

// The runner accepts any authored set satisfying this contract; neither its
// navigation nor its attempt logic assumes a particular question count.
export function validateMockExam(exam) {
  const errors = [];
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  if (!exam || typeof exam !== 'object') return ['An exam object is required.'];
  for (const field of ['slug', 'title', 'qualification', 'description', 'scope']) if (!hasText(exam[field])) errors.push(`Missing ${field}.`);
  if (!['math', 'reading', 'rw', 'topic'].includes(exam.kind)) errors.push('Unsupported exam kind.');
  if (!Number.isFinite(exam.minutes) || exam.minutes <= 0 || exam.minutes > 600) errors.push('Duration must be between 0 and 600 minutes.');
  if (!Array.isArray(exam.instructions) || !exam.instructions.length || !exam.instructions.every(hasText)) errors.push('Instructions must contain text.');
  const passages = Array.isArray(exam.passages) ? exam.passages : [];
  const passageIds = new Set();
  for (const passage of passages) {
    if (!passage || typeof passage !== 'object') { errors.push('Each passage must be an object.'); continue; }
    if (!hasText(passage.id) || passageIds.has(passage.id)) errors.push('Passage IDs must be unique.');
    passageIds.add(passage.id);
    if (!hasText(passage.title) || !Array.isArray(passage.paragraphs) || !passage.paragraphs.length || !passage.paragraphs.every(paragraph => paragraph && hasText(paragraph.label) && hasText(paragraph.text))) errors.push('Each passage needs a title and labelled paragraphs.');
  }
  if (!Array.isArray(exam.questions) || !exam.questions.length) return [...errors, 'At least one question is required.'];
  const questionIds = new Set();
  for (const question of exam.questions) {
    if (!question || typeof question !== 'object') { errors.push('Each question must be an object.'); continue; }
    if (!hasText(question.id) || questionIds.has(question.id)) errors.push('Question IDs must be unique.');
    questionIds.add(question.id);
    for (const field of ['prompt', 'domain', 'explanation']) if (!hasText(question[field])) errors.push(`Question ${question.id} is missing ${field}.`);
    if (!['choice', 'numeric', 'text', 'written'].includes(question.type)) errors.push(`Unsupported type for ${question.id}.`);
    const answers = Array.isArray(question.answers) ? question.answers : [];
    if (question.type !== 'written' && (!answers.length || !answers.every(hasText))) errors.push(`Missing accepted answers for ${question.id}.`);
    if (question.type === 'choice' && (!Array.isArray(question.options) || question.options.length < 2 || !question.options.every(hasText) || new Set(question.options).size !== question.options.length || !answers.every(answer => question.options.includes(answer)))) errors.push(`Invalid options for ${question.id}.`);
    if (question.type === 'numeric' && answers.some(answer => mockNumericValue(answer) === null)) errors.push(`Invalid numeric answer for ${question.id}.`);
    if ((exam.kind === 'reading' || question.passageId) && !passageIds.has(question.passageId)) errors.push(`Unknown passage for ${question.id}.`);
    if (question.maxWords !== undefined && (!Number.isInteger(question.maxWords) || question.maxWords < 1 || answers.some(answer => normalizeMockAnswer(answer).split(' ').length > question.maxWords))) errors.push(`Invalid word limit for ${question.id}.`);
  }
  return errors;
}

export function mockNumericValue(value) {
  const input = String(value ?? '').trim().replaceAll('−', '-');
  const number = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  if (!new RegExp(`^${number}(?:\\s*/\\s*${number})?$`).test(input)) return null;
  const [numerator, denominator] = input.split('/').map(part => Number(part.trim()));
  const result = denominator === undefined ? numerator : numerator / denominator;
  return Number.isFinite(result) ? result : null;
}

export function mockAnswerCorrect(question, value) {
  if (question.type === 'written') return null;
  if (!normalizeMockAnswer(value)) return false;
  if (question.type === 'numeric') {
    const actual = mockNumericValue(value);
    // Accept equivalent numeric forms and decimals rounded to four places.
    return actual !== null && question.answers.some(answer => {
      const expected = mockNumericValue(answer);
      return expected !== null && Math.abs(actual - expected) <= 0.000051;
    });
  }
  return question.answers.some(answer => normalizeMockAnswer(value) === normalizeMockAnswer(answer));
}

export function createMockAttempt(exam, mode, now = Date.now()) {
  return { status: 'active', mode: mode === 'timed' ? 'timed' : 'untimed', startedAt: now, deadline: mode === 'timed' ? now + exam.minutes * 60000 : null, index: 0, answers: {}, flags: {}, reviews: {}, eliminated: {}, highlights: {}, notes: {} };
}

export const mockAttemptExpired = (attempt, now = Date.now()) => attempt?.status === 'active' && attempt.mode === 'timed' && now >= attempt.deadline;
export const mockSecondsRemaining = (attempt, now = Date.now()) => attempt?.mode === 'timed' ? Math.max(0, Math.ceil((attempt.deadline - now) / 1000)) : null;

export function finishMockAttempt(attempt, now = Date.now()) {
  if (!attempt || attempt.status !== 'active') return attempt;
  const expired = mockAttemptExpired(attempt, now);
  return { ...attempt, status: 'review', endedAt: expired ? attempt.deadline : now, reason: expired ? 'expired' : 'submitted' };
}

export function changeMockAttempt(attempt, change, now = Date.now()) {
  if (!attempt || attempt.status !== 'active') return attempt;
  return mockAttemptExpired(attempt, now) ? finishMockAttempt(attempt, now) : change(attempt);
}

export function mockResults(exam, attempt) {
  const result = { total: exam.questions.length, answered: 0, correct: 0, flagged: 0, manualTotal: 0, scoredTotal: 0, understood: 0, revisit: 0, byDomain: {} };
  for (const question of exam.questions) {
    const answered = Boolean(normalizeMockAnswer(attempt.answers[question.id]));
    const correct = mockAnswerCorrect(question, attempt.answers[question.id]);
    result.answered += Number(answered); result.correct += Number(correct); result.flagged += Number(Boolean(attempt.flags[question.id]));
    const manual = question.type === 'written';
    result.manualTotal += Number(manual); result.scoredTotal += Number(!manual);
    if (manual && attempt.reviews?.[question.id] === 'understood') result.understood++;
    if (manual && attempt.reviews?.[question.id] === 'revisit') result.revisit++;
    const group = result.byDomain[question.domain] ||= { total: 0, correct: 0, scored: 0 };
    group.total++; group.correct += Number(correct); group.scored += Number(!manual);
    if (exam.weighted) { group.points = Math.round(((group.points || 0) + (correct ? Number(question.points) || 0 : 0)) * 10) / 10; group.maxPoints = Math.round(((group.maxPoints || 0) + (Number(question.points) || 0)) * 10) / 10; }
  }
  // Weighted exams (YaDI) report points: each question carries its own weight.
  if (exam.weighted) {
    const round = value => Math.round(value * 10) / 10;
    result.points = round(exam.questions.reduce((sum, question) => sum + (mockAnswerCorrect(question, attempt.answers[question.id]) ? Number(question.points) || 0 : 0), 0));
    result.maxPoints = round(exam.questions.reduce((sum, question) => sum + (Number(question.points) || 0), 0));
  }
  return { ...result, unanswered: result.total - result.answered };
}

export function reviewMockWritten(attempt, question, status) {
  if (attempt?.status !== 'review' || question?.type !== 'written' || !['understood', 'revisit'].includes(status)) return attempt;
  return { ...attempt, reviews: { ...attempt.reviews, [question.id]: status } };
}
