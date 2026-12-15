import test from 'node:test';
import assert from 'node:assert/strict';
import { FOCUSED_AI_MODES, cleanContext, buildSystemPrompt, openingQuestion, performanceSummary } from '../app/lib/focused-ai.mjs';
import { takePendingAsk, FOCUSED_AI_PENDING } from '../app/lib/focused-ai-client.mjs';

test('cleanContext bounds fields and rejects empty or malformed context', () => {
    assert.equal(cleanContext(null), null);
    assert.equal(cleanContext(['x']), null);
    assert.equal(cleanContext({ subject: 'Physics' }), null);
    const context = cleanContext({ prompt: 'x'.repeat(9000), options: Array.from({ length: 12 }, (_, i) => 'opt ' + i), selected: 'B' });
    assert.equal(context.prompt.length <= 4000, true);
    assert.equal(context.options.length, 8);
});

test('hint mode never receives the answer and says so', () => {
    const prompt = buildSystemPrompt('hint', cleanContext({ prompt: 'Solve 2x+3=7', correct: 'x=2', markScheme: 'M1 subtract 3 A1 x=2' }));
    assert.match(prompt, /hint/i);
    assert.doesNotMatch(prompt, /x=2/);
});

test('every mode builds a prompt that names FocusED AI and unknown modes fall back to tutor', () => {
    for (const mode of FOCUSED_AI_MODES) assert.match(buildSystemPrompt(mode, null, ''), /FocusED AI/);
    assert.equal(buildSystemPrompt('nonsense'), buildSystemPrompt('tutor'));
});

test('the coach prompt carries the study record inside a record block', () => {
    const record = performanceSummary({ mistakes: [{ subject: 'Physics', category: 'Kinematics' }, { subject: 'Physics', category: 'Kinematics' }], recall: [{ subject: 'SAT Math', domain: 'Algebra' }] });
    const prompt = buildSystemPrompt('coach', null, record);
    assert.match(prompt, /<record>[\s\S]*Physics[\s\S]*<\/record>/);
});

test('openingQuestion asks why a wrong answer is wrong and localises', () => {
    assert.match(openingQuestion('explain', { selected: 'A', correct: 'C' }), /wrong/);
    assert.match(openingQuestion('explain', { selected: 'C', correct: 'C' }), /step by step/);
    assert.match(openingQuestion('hint', null, 'ru'), /подсказку/);
});

test('takePendingAsk reads once and expires after five minutes', () => {
    const store = new Map();
    const storage = { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) };
    storage.setItem(FOCUSED_AI_PENDING, JSON.stringify({ mode: 'explain', context: { prompt: 'Q' }, at: Date.now() }));
    assert.equal(takePendingAsk(storage).mode, 'explain');
    assert.equal(takePendingAsk(storage), null);
    storage.setItem(FOCUSED_AI_PENDING, JSON.stringify({ mode: 'explain', at: Date.now() - 600000 }));
    assert.equal(takePendingAsk(storage), null);
});
