import test from 'node:test';
import assert from 'node:assert/strict';
import { generateReviewedExam } from '../app/lib/exam-generation.mjs';
import { ExamValidationError } from '../app/lib/exam-validation.mjs';

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const quote = 'A binary digit has the value zero or one. Eight bits form one byte.';
const scope = { courseId: id(100), courseName: 'Cambridge 9618 Computer Science', chapters: [1, 2, 3].map(n => ({ id: id(n), title: `Chapter ${n}` })), lessons: [1, 2, 3].map(n => ({ id: id(100 + n), chapterId: id(n), content: quote })) };
const paper = () => ({ title: 'Original computing practice', questions: [1, 2, 3].map(n => ({ id: n, type: 'short', text: 'Convert the binary number 1010 to denary and show the place values.', topic: 'Data representation', marks: 25, parts: null, options: null, sourceChapterId: id(n), sourceLessonId: id(100 + n), sourceQuote: quote })), markScheme: [1, 2, 3].map(n => ({ questionId: n, answers: '8 + 2 = 10.', markAllocation: 'Show and add place values, then state 10.', totalMarks: 25, criteria: [{ id: 'm1', description: 'Correct place values, addition and denary result.', marks: 25, partLabel: '' }] })) });
// Arithmetic budgets here deliberately reproduce the reported 77/75 failure;
// the fixtures are validator probes, not published teaching questions.
const review = () => ({ questions: [1, 2, 3].map(questionId => ({ questionId, inScope: true, answerCorrect: true, rubricComplete: true, selfContained: true })) });
const options = { system: 'Create an original computing paper.', request: { subject: 'Cambridge 9618', curriculum: 'A-level', teacherBrief: 'First three chapters only.', requestedTotalMarks: 75 }, count: 3, questionType: 'short', blueprint: { totalMarks: 75 }, scope, deadline: 110_000, now: () => 0 };
const response = data => ({ data: structuredClone(data), model: 'offline-controlled' });

test('a 77-mark draft is automatically rebuilt to the requested 75, then independently reviewed', async () => {
    const invalid = paper(); invalid.questions[2].marks = 27; invalid.markScheme[2].totalMarks = 27; invalid.markScheme[2].criteria[0].marks = 27;
    const calls = [], outputs = [invalid, paper(), review()];
    const result = await generateReviewedExam({ ...options, generate: async args => { calls.push(args); return response(outputs.shift()); } });
    assert.equal(result.exam.totalMarks, 75); assert.equal(result.automaticCorrections, 1); assert.equal(calls.length, 3);
    const correction = JSON.parse(calls[1].prompt);
    assert.match(correction.validationFeedback, /77.*75/); assert.equal(correction.originalRequest.requestedTotalMarks, 75);
    assert.ok(calls.every(call => call.timeoutMs === 45_000));
});

test('a missing answer for Question 3 is repaired without returning an incomplete paper', async () => {
    const invalid = paper(); invalid.markScheme[2].answers = '';
    const calls = [], outputs = [invalid, paper(), review()];
    const result = await generateReviewedExam({ ...options, generate: async args => { calls.push(args); return response(outputs.shift()); } });
    assert.match(JSON.parse(calls[1].prompt).validationFeedback, /Question 3.*worked answer/);
    assert.ok(result.exam.markScheme[2].answers); assert.equal(result.quality.automatedReview, 'passed');
});

test('a source citation for chapter 14 cannot survive either correction or review', async () => {
    const invalid = paper(); invalid.questions[2].sourceChapterId = id(14);
    let calls = 0;
    await assert.rejects(generateReviewedExam({ ...options, generate: async () => { calls++; return response(invalid); } }), /automatic correction.*Question 3.*selected chapters/);
    assert.equal(calls, 2);
});

test('a substantively out-of-scope or incorrect answer triggers correction and a new full review', async () => {
    const failed = review(); failed.questions[2].inScope = false; failed.questions[2].answerCorrect = false;
    const calls = [], outputs = [paper(), failed, paper(), review()];
    const result = await generateReviewedExam({ ...options, generate: async args => { calls.push(args); return response(outputs.shift()); } });
    assert.equal(calls.length, 4); assert.equal(result.automaticCorrections, 1);
    assert.match(JSON.parse(calls[2].prompt).validationFeedback, /Question 3.*concepts within.*correct, unambiguous/);
    assert.ok(calls[3].system.startsWith('You are a strict educational assessment reviewer'));
});

test('a second failed review or repeated wrong total never becomes an accepted paper', async () => {
    const failed = review(); failed.questions[2].rubricComplete = false;
    const outputs = [paper(), failed, paper(), failed]; let calls = 0;
    await assert.rejects(generateReviewedExam({ ...options, generate: async () => { calls++; return response(outputs.shift()); } }), /automatic correction.*Question 3.*marking rubric/);
    assert.equal(calls, 4);
});

test('provider failures are not retried by the automatic draft correction', async () => {
    for (const status of [401, 429, 502, 503]) {
        let calls = 0; const failure = Object.assign(new Error('Controlled provider failure'), { status });
        await assert.rejects(generateReviewedExam({ ...options, generate: async () => { calls++; throw failure; } }), error => error === failure);
        assert.equal(calls, 1);
    }
});

test('calls share a deadline; a late failure does not start a correction or overrun the budget', async () => {
    let now = 0, calls = 0;
    const invalid = paper(); invalid.markScheme[2].answers = '';
    await assert.rejects(generateReviewedExam({ ...options, now: () => now, generate: async args => { calls++; assert.equal(args.timeoutMs, 45_000); now = 100_000; return response(invalid); } }), /within the time limit/);
    assert.equal(calls, 1);
    await assert.rejects(generateReviewedExam({ ...options, now: () => 109_500, generate: async () => { throw Error('Must not call'); } }), error => error instanceof ExamValidationError && error.status === 504);
});


const binaryPaper = word => {
    const assessment = paper();
    assessment.questions[2].type = 'structured';
    assessment.questions[2].parts = [{label:'(b)',text:'Convert the denary value 650 into a 12-bit unsigned binary word, showing the weights or method used.',marks:25}];
    assessment.markScheme[2].answers = `(b) 512 + 128 + 8 = ${word} in 12 bits.`;
    assessment.markScheme[2].criteria = [{id:'binary',description:`Correct 12-bit binary word with leading zeros (${word})`,marks:25,partLabel:'(b)'}];
    return assessment;
};

test('the observed incorrect 650 key triggers one correction before AI review', async () => {
    const calls = [], outputs = [binaryPaper('001010001000'),binaryPaper('001010001010'),review()];
    const result = await generateReviewedExam({ ...options, questionType:'mixed', generate:async args => { calls.push(args); return response(outputs.shift()); } });
    assert.equal(result.automaticCorrections,1); assert.equal(calls.length,3);
    assert.match(JSON.parse(calls[1].prompt).validationFeedback,/Question 3 part \(b\).*incorrect unsigned binary conversion/);
    assert.equal(result.quality.teacherReviewRequired,true);
});

test('the same binary error after correction cannot become an accepted assessment', async () => {
    let calls=0;
    await assert.rejects(generateReviewedExam({ ...options, questionType:'mixed',generate:async () => { calls++; return response(binaryPaper('001010001000')); }}),/automatic correction.*incorrect unsigned binary conversion/);
    assert.equal(calls,2);
});

test('binary checking is narrow, checks separately labeled criteria and leaves unsupported cases to teacher review', async () => {
    const {findUnsignedBinaryKeyMismatch} = await import('../app/lib/exam-binary-check.mjs');
    const bad = binaryPaper('001010001000'), good = binaryPaper('001010001010');
    assert.deepEqual(findUnsignedBinaryKeyMismatch(bad.questions,bad.markScheme),{questionId:3,partLabel:'(b)'});
    assert.equal(findUnsignedBinaryKeyMismatch(good.questions,good.markScheme),null);
    good.markScheme[2].criteria[0].description='Correct 12-bit binary word with leading zeros (001010001000)';
    assert.ok(findUnsignedBinaryKeyMismatch(good.questions,good.markScheme));
    good.questions[2].parts[0].text='Convert -650 to 12-bit two\'s complement binary.';
    assert.equal(findUnsignedBinaryKeyMismatch(good.questions,good.markScheme),null);
    good.questions[2].parts[0].text='Convert the denary value 650 into a 9-bit unsigned binary word.';
    assert.equal(findUnsignedBinaryKeyMismatch(good.questions,good.markScheme),null);
    good.questions[2].parts[0].text='Convert the denary value 650 into a 12-bit unsigned binary word.';
    good.markScheme[2].answers='(b) Work out the binary expansion.'; good.markScheme[2].criteria=[];
    assert.equal(findUnsignedBinaryKeyMismatch(good.questions,good.markScheme),null);
});


test('explanation prompts and ambiguous multiple intermediate words are left for teacher review', async () => {
    const {findUnsignedBinaryKeyMismatch} = await import('../app/lib/exam-binary-check.mjs');
    const assessment=binaryPaper('001010001000');
    assessment.questions[2].parts[0].text='Explain how to convert the denary value 650 into a 12-bit unsigned binary word.';
    assert.equal(findUnsignedBinaryKeyMismatch(assessment.questions,assessment.markScheme),null);
    assessment.questions[2].parts[0].text='Convert the denary value 650 into a 12-bit unsigned binary word.';
    assessment.markScheme[2].answers='(b) 001010000000 in 12 bits is an intermediate step; 001010001010 is the final answer.';
    assessment.markScheme[2].criteria[0].description='Correct 12-bit binary word: intermediate (001010000000), final (001010001010).';
    assert.equal(findUnsignedBinaryKeyMismatch(assessment.questions,assessment.markScheme),null);
});

test('a transformed final result and a lone intermediate result are not mistaken for conversion answers', async () => {
    const {findUnsignedBinaryKeyMismatch} = await import('../app/lib/exam-binary-check.mjs');
    const paper = binaryPaper('001010001000');
    paper.questions[2].parts[0].text = 'Convert the denary value 650 into a 12-bit unsigned binary word, then invert every bit.';
    paper.markScheme[2].answers = '(b) 110101110101 as a 12-bit word';
    paper.markScheme[2].criteria = [{id:'result',description:'Correct 12-bit binary word (110101110101)',marks:25,partLabel:'(b)'}];
    assert.equal(findUnsignedBinaryKeyMismatch(paper.questions,paper.markScheme),null);
    paper.questions[2].parts[0].text = 'Convert the denary value 650 into a 12-bit unsigned binary word.';
    paper.markScheme[2].answers = '(b) 001010000000 as a 12-bit intermediate step';
    paper.markScheme[2].criteria[0].description = 'Do not award for incorrect 12-bit binary word (001010000000)';
    assert.equal(findUnsignedBinaryKeyMismatch(paper.questions,paper.markScheme),null);
});

test('criteria belong to the exact part, and normalized label collisions do not borrow answers', async () => {
    const {findUnsignedBinaryKeyMismatch} = await import('../app/lib/exam-binary-check.mjs');
    const paper = binaryPaper('001010001000');
    paper.questions[2].parts = [
        {label:'(b)',text:'Convert the denary value 650 into a 12-bit unsigned binary word.',marks:12},
        {label:'B',text:'Give a different binary example.',marks:13},
    ];
    paper.markScheme[2].answers = '(b) 001010001000';
    paper.markScheme[2].criteria = [{id:'other',description:'Correct 12-bit binary word (001010001000)',marks:13,partLabel:'B'}];
    assert.equal(findUnsignedBinaryKeyMismatch(paper.questions,paper.markScheme),null);
    paper.markScheme[2].criteria.push({id:'own',description:'Correct 12-bit binary word (001010001000)',marks:12,partLabel:'(b)'});
    assert.deepEqual(findUnsignedBinaryKeyMismatch(paper.questions,paper.markScheme),{questionId:3,partLabel:'(b)'});
});
