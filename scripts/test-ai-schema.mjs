import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { z } from 'zod/v4';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { examOutputSchema } from '../app/lib/exam-output-schema.mjs';
import { examReviewSchema } from '../app/lib/exam-blueprint.mjs';
import { gradingOutputSchema } from '../app/lib/exam-grading.mjs';
import { describeAIError } from '../app/lib/ai-errors.mjs';
import { NoObjectGeneratedError } from 'ai';

const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
await swc.loadBindings();
const code = (await swc.transform(readFileSync('app/lib/ai-text.js', 'utf8'), { filename: 'app/lib/ai-text.js', jsc: { parser: { syntax: 'ecmascript' } }, module: { type: 'commonjs' } })).code;
function openAIHarness(failure = null) {
    const requests = [], module = { exports: {} };
    class AuthError extends Error { constructor(message, status) { super(message); this.status = status; } }
    class OpenAI { constructor() { this.chat = { completions: { create: async body => { requests.push(body); if (failure) throw failure; return { choices: [{ message: { content: '{}' } }] }; } } }; } }
    vm.runInNewContext(code, { module, exports: module.exports, Buffer, AbortSignal, require(name) {
        if (name === 'openai') return { __esModule: true, default: OpenAI };
        if (name.endsWith('/serverAuth')) return { AuthError, getAISettings: () => { throw new Error('No settings/cloud calls in this test.'); } };
        if (name.endsWith('/ai-errors.mjs')) return { describeAIError };
        if (name.endsWith('/ai-recovery.mjs')) return { withRateLimitRecovery: (run, options) => run(options?.model) };
        if (name.endsWith('/ai-model-defaults.mjs')) return { googleFallbackModels: () => [] };
        if (name === '@ai-sdk/google') return { createGoogleGenerativeAI: () => { throw new Error('No provider calls in this test.'); } };
        if (name === 'ai') return {};
        throw new Error('Unexpected transport dependency.');
    } });
    return { requests, generate: args => module.exports.generateTutorText({ ...args, settings: { provider: 'openai', apiKey: 'offline-test-only', model: 'configured-model', baseURL: 'https://configured.invalid/v1' } }) };
}
const plain = value => JSON.parse(JSON.stringify(value));
function assertClosedObjects(schema) {
    if (!schema || typeof schema !== 'object') return;
    if (schema.properties) {
        assert.equal(schema.additionalProperties, false);
        assert.deepEqual([...schema.required].sort(), Object.keys(schema.properties).sort());
        Object.values(schema.properties).forEach(assertClosedObjects);
    }
    if (schema.items) assertClosedObjects(schema.items);
    schema.anyOf?.forEach(assertClosedObjects);
}
test('the installed Google transport preserves distinct type branches and null-only inapplicable fields', async () => {
    let captured;
    const google = createGoogleGenerativeAI({ apiKey: 'offline-test-only', fetch: async (_url, options) => {
        captured = JSON.parse(options.body);
        return new Response(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: '{}' }] }, finishReason: 'STOP' }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } });
    await google('gemini-3.5-flash-lite').doGenerate({ prompt: [{ role: 'user', content: [{ type: 'text', text: 'Offline schema transport verification.' }] }], responseFormat: { type: 'json', schema: examOutputSchema(2) } });
    const items = captured.generationConfig.responseSchema.properties.questions.items;
    assert.deepEqual(items.anyOf.map(branch => branch.properties.type.enum[0]), ['mcq','short','structured','essay']);
    for (const branch of items.anyOf) {
        assert.ok(branch.required.includes('parts') && branch.required.includes('options'));
        if (branch.properties.type.enum[0] !== 'structured') assert.equal(branch.properties.parts.type, 'null');
        if (branch.properties.type.enum[0] !== 'mcq') assert.equal(branch.properties.options.type, 'null');
    }
    const short = { id: 1, type: 'short', text: 'A question.', marks: 1, topic: 'Topic', subtopic: 'Subtopic', skill: 'application', parts: null, options: null };
    const parser = z.fromJSONSchema(items);
    assert.equal(parser.safeParse(short).success, true);
    assert.equal(parser.safeParse({ ...short, parts: [{ label: '(a)', text: 'Contradictory part.', marks: 1 }] }).success, false);
});
test('OpenAI schema calls use strict json_schema with closed required objects and nullable optional fields', async () => {
    const h = openAIHarness(), schemas = [examOutputSchema(2), examReviewSchema(2), gradingOutputSchema([{ id: 1 }])];
    for (const schema of schemas) {
        const before = structuredClone(schema);
        await h.generate({ system: 'Return assessment JSON.', prompt: 'The task.', json: true, schema });
        const format = plain(h.requests.at(-1).response_format);
        assert.equal(format.type, 'json_schema'); assert.equal(format.json_schema.strict, true);
        assertClosedObjects(format.json_schema.schema); assert.deepEqual(schema, before);
    }
    const grading = plain(h.requests.at(-1).response_format.json_schema.schema);
    assert.ok(grading.properties.error.anyOf.some(branch => branch.type === 'null'));
    const results = grading.properties.results.anyOf.find(branch => branch.type === 'array');
    assert.ok(results.items.properties.criteriaResults.anyOf.some(branch => branch.type === 'null'));
});
test('calls without a supplied schema keep their existing text or JSON mode', async () => {
    const h = openAIHarness();
    await h.generate({ prompt: 'Return a JSON object.', json: true });
    assert.deepEqual(plain(h.requests[0].response_format), { type: 'json_object' });
    await h.generate({ system: 'Tutor system.', messages: [{ role: 'user', content: 'Explain a concept.' }] });
    assert.equal(h.requests[1].response_format, undefined);
    assert.deepEqual(plain(h.requests[1].messages), [{ role: 'system', content: 'Tutor system.' }, { role: 'user', content: 'Explain a concept.' }]);
});
test('an endpoint rejecting strict schemas fails closed without a JSON-mode fallback call', async () => {
    const h = openAIHarness({ status: 400, message: 'private upstream details' });
    await assert.rejects(h.generate({ prompt: 'Assessment.', json: true, schema: examOutputSchema(1) }), error => !error.message.includes('private upstream'));
    assert.equal(h.requests.length, 1); assert.equal(h.requests[0].response_format.type, 'json_schema');
});

test('only a known SDK structured-output failure is classified as a repairable model draft', async () => {
    const module = { exports: {} };
    let failure;
    class AuthError extends Error { constructor(message, status) { super(message); this.status = status; } }
    vm.runInNewContext(code, { module, exports: module.exports, Buffer, AbortSignal, require(name) {
        if (name === 'openai') return {};
        if (name.endsWith('/serverAuth')) return { AuthError };
        if (name.endsWith('/ai-errors.mjs')) return { describeAIError };
        if (name.endsWith('/ai-recovery.mjs')) return { withRateLimitRecovery: (run, options) => run(options?.model) };
        if (name.endsWith('/ai-model-defaults.mjs')) return { googleFallbackModels: () => [] };
        if (name === '@ai-sdk/google') return { createGoogleGenerativeAI: () => () => ({}) };
        if (name === 'ai') return { generateText: async () => { throw failure; }, Output:{ object: value => value }, jsonSchema: value => value, NoObjectGeneratedError };
        throw new Error('Unexpected transport dependency.');
    } });
    const call = () => module.exports.generateTutorText({prompt:'Return a paper.',json:true,schema:examOutputSchema(1),settings:{provider:'google',apiKey:'offline-test-only',model:'configured-model'}});
    failure = new NoObjectGeneratedError({ text:'private invalid draft', response:undefined, usage:undefined, finishReason:'stop', cause: new Error('Schema mismatch') });
    await assert.rejects(call(), error => error.outputInvalid === true && error.status === 502 && !error.message.includes('private'));
    for (const upstream of [{status:401}, {status:429}, {name:'TimeoutError'}]) {
        failure = upstream;
        await assert.rejects(call(), error => !error.outputInvalid && [503,504].includes(error.status));
    }
});

test('exam settings lookup consumes the same bounded budget and only invalid model output becomes repairable', async () => {
    const source = (await swc.transform(readFileSync('app/lib/exam-ai.js','utf8'),{filename:'app/lib/exam-ai.js',jsc:{parser:{syntax:'ecmascript'}},module:{type:'commonjs'}})).code;
    const module = {exports:{}}; let now = 0, lookupTime = 12_000, providerCalls = 0, providerError = null;
    class Clock extends Date { static now() { return now; } }
    const validation = await import('../app/lib/exam-validation.mjs');
    vm.runInNewContext(source,{module,exports:module.exports,Date:Clock,AbortSignal,require(name){
        if(name.endsWith('/serverAuth'))return {getAISettings:async ({signal})=>{assert.ok(signal);now+=lookupTime;return{apiKey:'offline-test-only',model:'configured-model'};}};
        if(name.endsWith('/exam-validation.mjs'))return validation;
        if(name.endsWith('/ai-text'))return {generateTutorText:async args=>{providerCalls++;assert.equal(args.timeoutMs,33_000);if(providerError)throw providerError;return '{}';}};
        throw Error('Unexpected transport dependency.');
    }});
    await module.exports.generateExamJSON({timeoutMs:45_000,deadline:110_000});assert.equal(providerCalls,1);
    now=0;lookupTime=46_000;
    await assert.rejects(module.exports.generateExamJSON({timeoutMs:45_000,deadline:110_000}),error=>error.status===504);assert.equal(providerCalls,1);
    now=0;lookupTime=12_000;providerError=Object.assign(new Error('private'),{outputInvalid:true});
    await assert.rejects(module.exports.generateExamJSON({timeoutMs:45_000,deadline:110_000}),error=>error instanceof validation.ExamValidationError&&error.status===502&&!error.message.includes('private'));
});

function timeoutHarness(provider, behavior = {}) {
    const module = { exports: {} }, controller = new AbortController();
    const state = { settings: [], providers: [], deadlines: [] };
    const settings = { provider, apiKey: 'offline-test-only', model: 'configured-model' };
    class AuthError extends Error { constructor(message, status) { super(message); this.status = status; } }
    class OpenAI { constructor() { this.chat = { completions: { create: async (_body, options) => { state.providers.push(options.signal); if (behavior.provider) return behavior.provider(controller); return { choices: [{ message: { content: '{}' } }] }; } } }; } }
    vm.runInNewContext(code, { module, exports: module.exports, Buffer,
        AbortSignal: { timeout: milliseconds => { state.deadlines.push(milliseconds); return controller.signal; } },
        require(name) {
            if (name === 'openai') return { __esModule: true, default: OpenAI };
            if (name.endsWith('/serverAuth')) return { AuthError, getAISettings: async options => { state.settings.push(options.signal); if (behavior.settings) await behavior.settings(controller); return settings; } };
            if (name.endsWith('/ai-errors.mjs')) return { describeAIError };
            if (name.endsWith('/ai-recovery.mjs')) return { withRateLimitRecovery: (run, options) => run(options?.model) };
            if (name.endsWith('/ai-model-defaults.mjs')) return { googleFallbackModels: () => [] };
            if (name === '@ai-sdk/google') return { createGoogleGenerativeAI: () => () => ({}) };
            if (name === 'ai') return { generateText: async options => { state.providers.push(options.abortSignal); if (behavior.provider) return behavior.provider(controller); return { text: '{}' }; } };
            throw Error('Unexpected transport dependency.');
        },
    });
    return { state, signal: controller.signal, generate: args => module.exports.generateTutorText({ prompt: 'Offline timeout check.', timeoutMs: 45_000, ...args }) };
}

test('Google and OpenAI settings reads and provider retries receive one shared timeout signal', async () => {
    for (const provider of ['google', 'openai']) {
        const h = timeoutHarness(provider);
        assert.equal(await h.generate(), '{}');
        assert.deepEqual(h.state.deadlines, [45_000]);
        assert.equal(h.state.settings[0], h.signal);
        assert.equal(h.state.providers[0], h.signal);
    }
});

test('Expired settings lookups never start a provider request and expose only a fixed timeout error', async () => {
    const timeout = () => new DOMException('Private upstream request and credential details', 'TimeoutError');
    for (const rejectLookup of [false, true]) {
        const h = timeoutHarness('google', { settings: async controller => { controller.abort(timeout()); if (rejectLookup) throw Object.assign(new Error('Private settings lookup'), { status: 503 }); } });
        await assert.rejects(h.generate(), error => error.status === 504 && /timed out/.test(error.message) && !/Private/.test(error.message));
        assert.equal(h.state.providers.length, 0);
    }
});

test('Provider expiration keeps the original budget and supplied settings avoid an extra lookup', async () => {
    for (const provider of ['google', 'openai']) {
        const h = timeoutHarness(provider, { provider: async controller => { controller.abort(new DOMException('Private provider details', 'TimeoutError')); throw new Error('Private provider retry failed'); } });
        await assert.rejects(h.generate({ settings: { provider, apiKey: 'offline-test-only', model: 'configured-model' } }), error => error.status === 504 && !/Private/.test(error.message));
        assert.equal(h.state.settings.length, 0); assert.deepEqual(h.state.deadlines, [45_000]); assert.equal(h.state.providers.length, 1);
    }
});
