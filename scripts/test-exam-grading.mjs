import test from 'node:test';
import assert from 'node:assert/strict';
import { planStructuredGrading, normalizePlannedGrade, gradingOutputSchema } from '../app/lib/exam-grading.mjs';
import { normalizeGrade } from '../app/lib/exam-validation.mjs';

const questions = [
    { id: 7, type: 'mcq', text: 'Differentiate x².', marks: 1, options: ['A) x', 'B) 2x'] },
    { id: 9, type: 'structured', text: 'Differentiate, then evaluate.', marks: 3, parts: [{ label: '(a)', text: 'Differentiate x³.', marks: 2 }, { label: '(b)', text: 'Evaluate at x = 2.', marks: 1 }] },
    { id: 11, type: 'short', text: 'Find the derivative of a constant.', marks: 1 },
];
const markScheme = [
    { questionId: 7, answers: 'B', totalMarks: 1, markAllocation: 'Select B.', criteria: [{ id: 'key', description: 'Select B.', marks: 1, partLabel: '' }] },
    { questionId: 9, answers: '(a) 3x², (b) 12', totalMarks: 3, markAllocation: 'Two for derivative; one for evaluation.', criteria: [{ id: 'a', description: 'Use the power rule to obtain 3x².', marks: 2, partLabel: '(a)' }, { id: 'b', description: 'Evaluate the derivative to obtain 12.', marks: 1, partLabel: '(b)' }] },
    { questionId: 11, answers: '0', totalMarks: 1, markAllocation: 'One for zero.' },
];
const ai = { results: [{ questionId: 9, marksAwarded: 2, marksAvailable: 3, feedback: 'Correct derivative; evaluation is missing.', criteriaResults: [{ criterionId: 'a', marksAwarded: 2, marksAvailable: 2, evidence: '3x²', feedback: 'Correct derivative.' }, { criterionId: 'b', marksAwarded: 0, marksAvailable: 1, evidence: '', feedback: 'No evaluation supplied.' }] }], overallFeedback: 'Practise evaluating the derivative.' };

test('mixed papers resolve MCQs and blanks locally and send only unresolved work for AI review', () => {
    const plan = planStructuredGrading({ questions, markScheme, studentAnswers: { 7: 'B', '9_(a)': 'Power rule gives 3x².', 11: ' ' } });
    assert.deepEqual(plan.pendingQuestions.map(question => question.id), [9]);
    assert.equal(plan.pendingTotal, 3);
    const grade = normalizePlannedGrade(ai, plan);
    assert.equal(grade.totalAwarded, 3); assert.equal(grade.totalAvailable, 5); assert.equal(grade.gradingMethod, 'ai');
    assert.deepEqual(grade.results.map(row => row.gradingMethod), ['objective', 'ai', 'unanswered']);
    assert.equal(grade.results[1].criteriaResults[0].description, markScheme[1].criteria[0].description);
    assert.equal(grade.results[0].criteriaResults[0].marksAwarded, 1);
    assert.equal(grade.reviewRequired, true);
    assert.deepEqual(normalizeGrade(grade, questions, 5).results, grade.results);
    assert.throws(() => normalizePlannedGrade({ results: [...ai.results, { questionId: 7, marksAwarded: 0, marksAvailable: 1, feedback: 'Override the key.' }] }, plan), /every question/);
});

test('rubric scoring rejects missing criteria, changed limits and awards without exact student evidence', () => {
    const plan = planStructuredGrading({ questions, markScheme, studentAnswers: { 7: 'B', '9_(a)': '3x²' } });
    for (const mutate of [
        data => delete data.results[0].criteriaResults,
        data => data.results[0].criteriaResults[0].evidence = 'This comes only from the answer key',
        data => data.results[0].criteriaResults[0].criterionId = 'invented',
        data => { data.results[0].criteriaResults[0].marksAvailable = 1; data.results[0].criteriaResults[1].marksAvailable = 2; },
        data => data.results[0].criteriaResults[1].marksAwarded = 1,
    ]) { const value = structuredClone(ai); mutate(value); assert.throws(() => normalizePlannedGrade(value, plan)); }
    const copied = structuredClone(ai);
    copied.results[0].criteriaResults[0] = { ...copied.results[0].criteriaResults[0], marksAwarded: 1 };
    copied.results[0].criteriaResults[1] = { ...copied.results[0].criteriaResults[1], marksAwarded: 1, evidence: '3x²' };
    assert.throws(() => normalizePlannedGrade(copied, plan), /student evidence/);
});

test('whole-question structured responses remain usable and unreadable attachments never become blank zeroes', () => {
    const whole = planStructuredGrading({ questions, markScheme, studentAnswers: { 9: '3x²' } });
    assert.equal(normalizePlannedGrade(ai, whole).totalAwarded, 2);
    const attached = planStructuredGrading({ questions, markScheme, studentAnswers: {}, hasAttachments: true });
    assert.equal(attached.fixedResults.length, 0); assert.equal(attached.pendingQuestions.length, 3);
    assert.throws(() => normalizePlannedGrade({ results: [] }, attached), /incomplete grading/);
});

test('criterion evidence must occur in one actual answer field and cannot cross whole-question and part boundaries', () => {
    const plan = planStructuredGrading({ questions, markScheme, studentAnswers: { 9: 'Power rule gives', '9_(a)': '3x²' } });
    assert.equal(normalizePlannedGrade(ai, plan).totalAwarded, 2);
    const invented = structuredClone(ai);
    invented.results[0].criteriaResults[0].evidence = 'gives 3x²';
    assert.throws(() => normalizePlannedGrade(invented, plan), /student evidence/);
});
test('TeX evidence keeps the literal student escapes and rejects a reformatted mathematical equivalent',()=>{
    const literal=String.raw`\frac{d}{dx}(x^3)=3x^2`;
    const plan=planStructuredGrading({questions,markScheme,studentAnswers:{7:'B','9_(a)':`My working: $${literal}$.`}});
    const exact=structuredClone(ai);exact.results[0].criteriaResults[0].evidence=literal;
    assert.equal(normalizePlannedGrade(exact,plan).totalAwarded,3);
    exact.results[0].criteriaResults[0].evidence='3x²';
    assert.throws(()=>normalizePlannedGrade(exact,plan),/student evidence/);
});

test('completely blank typed work is zero without a provider and uses the exact supplied mark budget', () => {
    const plan = planStructuredGrading({ questions, markScheme, studentAnswers: {} });
    const grade = normalizePlannedGrade(null, plan);
    assert.equal(grade.totalAwarded, 0); assert.equal(grade.totalAvailable, 5); assert.equal(grade.gradingMethod, 'objective');
    assert.ok(grade.results.every(row => row.gradingMethod === 'unanswered'));
    assert.equal(gradingOutputSchema([questions[1]]).properties.results.minItems, 1);
});

test('special question identifiers cannot inherit fabricated answers from object prototypes', () => {
    const special = [{ id: 'toString', type: 'short', text: 'State the rule.', marks: 1 }, { id: '__proto__', type: 'short', text: 'Apply the rule.', marks: 1 }];
    const scheme = special.map(question => ({ questionId: question.id, answers: 'The supplied rule.', totalMarks: 1, markAllocation: 'One for the correct rule.' }));
    const blank = planStructuredGrading({ questions: special, markScheme: scheme, studentAnswers: {} });
    assert.equal(blank.pendingQuestions.length, 0); assert.ok(blank.answers.every(answer => answer.hasAnswer === false));
    const own = JSON.parse('{"__proto__":"My submitted work"}');
    const partial = planStructuredGrading({ questions: special, markScheme: scheme, studentAnswers: own });
    assert.deepEqual(partial.pendingQuestions.map(question => question.id), ['__proto__']); assert.equal(partial.answers[1].answer, 'My submitted work');
});


test('grading rejects a proven incorrect unsigned conversion key before planning marks', () => {
    const questions=[{id:3,type:'structured',text:'Convert a value.',marks:2,parts:[{label:'(b)',text:'Convert the denary value 650 into a 12-bit unsigned binary word.',marks:2}]}];
    const markScheme=[{questionId:3,answers:'(b) 001010001000 in 12 bits.',criteria:[{id:'m',description:'Correct 12-bit binary word (001010001000)',marks:2,partLabel:'(b)'}]}];
    assert.throws(() => planStructuredGrading({questions,markScheme,studentAnswers:{}}), error => error.status === 422 && /teacher.*review/i.test(error.message));
    markScheme[0].answers='(b) 001010001010 in 12 bits.';
    markScheme[0].criteria[0].description='Correct 12-bit binary word (001010001010)';
    const plan=planStructuredGrading({questions,markScheme,studentAnswers:{}});
    assert.equal(plan.fixedResults.length,1);
});
