import assert from 'node:assert/strict';
import { readTutorStream } from '../app/lib/tutor-stream.mjs';

const encode = value => new TextEncoder().encode(value);
const chunks = values => new ReadableStream({
    start(controller) {
        for (const value of values) controller.enqueue(value);
        controller.close();
    },
});
const delta = encode(JSON.stringify({ type: 'delta', text: '√2' }) + '\n');
const split = delta.indexOf(0xe2) + 1;
const received = [];
const result = await readTutorStream(chunks([
    delta.slice(0, split), delta.slice(split), encode('{"type":"done","response":"√2"}\n'),
]), text => received.push(text));
assert.deepEqual(received, ['√2']);
assert.equal(result.response, '√2');
await assert.rejects(readTutorStream(chunks([delta]), () => {}), /interrupted/);
await assert.rejects(readTutorStream(chunks([encode('{"type":"error","error":"Retry later."}\n')]), () => {}), /Retry later/);
console.log('Tutor stream handles split Unicode, provider errors, and interrupted delivery.');
