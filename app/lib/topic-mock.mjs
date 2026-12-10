// Native preparation questions currently have prose answers, not objective
// grading metadata. Preserve their text and require self-review.
export function buildTopicMock({ unit, subject, questions, minutes = 20, maxQuestions }) {
  if (!unit?.id || !Array.isArray(questions)) return null;
  const published = questions.filter(question => question.unitId === unit.id && typeof question.question === 'string' && question.question.trim());
  const available = maxQuestions ? published.slice(0, maxQuestions) : published;
  if (!available.length) return null;
  return {
    slug: 'topic-' + unit.id + (maxQuestions ? '-drill' : ''), unitId: unit.id,
    title: unit.name + (maxQuestions ? ' · ' + available.length + '-question drill' : ' · Topic practice'),
    qualification: subject?.name || 'Course topic', kind: 'topic', minutes,
    authorLabel: 'Published course questions',
    description: 'Practise the current questions from this course topic in a timed or untimed workspace.',
    scope: 'Topic practice from the live course library. This is not a structured full mock or an official examination. Written responses require self-review; no automatic score is assigned.',
    resultNote: 'Compare your working with each published solution, then mark what you understand or want to revisit. These are self-review decisions, not examination marks.',
    originHref: '/exam-prep', originLabel: 'Back to course preparation',
    instructions: [
      'Write your answer and working for each question. Free-text course questions are not automatically graded.',
      `The optional ${minutes}-minute timer is a study choice, not an official time allocation for this topic. It continues in the background and submits your work when time expires.`,
      'Use question numbers and review flags to move around. Solutions remain hidden until you submit or time expires.',
      'This page loads published native course questions. New or edited questions appear when you open or reload the page; a running attempt uses the set you started.',
    ],
    questions: available.map(question => ({
      id: question.id, type: 'written', domain: unit.name,
      prompt: question.question, answers: [],
      explanation: typeof question.answer === 'string' && question.answer.trim() ? question.answer : 'A worked solution has not been added for this question yet. Ask your teacher to review your working.',
    })),
  };
}
