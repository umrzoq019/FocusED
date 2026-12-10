import test from 'node:test';
import assert from 'node:assert/strict';
import { ieltsSpeakingMocks } from '../content/ielts-speaking-mocks.mjs';
import { SPEAKING_CRITERIA, readSpeakingFeedbackInput, normalizeSpeakingFeedback } from '../app/lib/ielts-speaking-feedback.mjs';
import { speakingAudioBase64 } from '../app/lib/ielts-speaking-audio.mjs';

test('Recorded audio is encoded as bounded mono WAV and matched to an authored prompt', async () => {
    const clip = new Float32Array(36_000).fill(.25);
    const prior = globalThis.AudioContext;
    let closed = false;
    globalThis.AudioContext = class {
        async decodeAudioData() {
            return { duration: 3, length: clip.length, numberOfChannels: 1, getChannelData: () => clip };
        }
        async close() { closed = true; }
    };
    try {
        const audio = await speakingAudioBase64(new Blob(['input']));
        const exam = ieltsSpeakingMocks[0], prompt = exam.part2.prompt;
        assert.deepEqual(readSpeakingFeedbackInput({ testId: exam.id, prompt, audio }), { prompt, audio });
        assert.equal(closed, true);
        assert.throws(() => readSpeakingFeedbackInput({ testId: exam.id, prompt: 'A different prompt', audio }), /Choose a recording/);
        assert.throws(() => readSpeakingFeedbackInput({ testId: exam.id, prompt, audio: audio.slice(0, -8) }), /valid WAV/);
        assert.equal(Buffer.from(audio, 'base64').readInt16LE(44), 8191);
    } finally {
        if (prior) globalThis.AudioContext = prior;
        else delete globalThis.AudioContext;
    }
});

test('Feedback requires four distinct criteria and rejects unsupported audio without a score', () => {
    const criteria = Object.keys(SPEAKING_CRITERIA).map(id => ({ id, observation: 'Example observation', action: 'Try one change' }));
    const data = { assessable: true, criteria, retry: 'Try answering again' };
    assert.equal(normalizeSpeakingFeedback(data).criteria.length, 4);
    assert.throws(() => normalizeSpeakingFeedback({ ...data, criteria: [...criteria.slice(0, 3), criteria[0]] }), /usable Speaking feedback/);
    assert.throws(() => normalizeSpeakingFeedback({ assessable: false, reason: 'The clip is silent.' }), { status: 422 });
});
