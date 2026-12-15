import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as revision from '../content/ielts-revision.mjs';
import * as speakingMocks from '../content/ielts-speaking-mocks.mjs';
import { ieltsWritingMocks, writingRubric } from '../content/ielts-writing-mocks.mjs';

test('Every current Writing paper has different worked wording and a revision action for each criterion', () => {
    for (const mock of ieltsWritingMocks) for (const taskId of ['task1', 'task2']) {
        const example = revision.writingRevisionExamples[mock.id][taskId];
        assert.ok(example.before && example.after && example.why);
        assert.notEqual(example.before, example.after);
        for (const { id } of writingRubric) assert.ok(revision.writingRevisionSteps[taskId][id]);
    }
    for (const drill of Object.values(revision.speakingRevisionDrills)) {
        assert.ok(drill.action && drill.example && drill.check);
    }
});

test('Speaking keeps recordings isolated and scoped practice leads to a relevant review', async () => {
    const require = createRequire(import.meta.url);
    const swc = require('next/dist/build/swc');
    await swc.loadBindings();
    const file = 'app/mock-exams/speaking/SpeakingPractice.js';
    const { code } = await swc.transform(readFileSync(file, 'utf8'), {
        filename: file,
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
        module: { type: 'commonjs' },
    });
    const slots = [], recorders = [], clips = [], revoked = [];
    let at = 0, effects = [], trackStops = 0, tree;

    const same = (old, next) => next && old?.length === next.length && next.every((value, i) => Object.is(value, old[i]));
    const memo = (create, deps) => {
        const key = at++;
        if (!same(slots[key]?.deps, deps)) slots[key] = { deps, value: create() };
        return slots[key].value;
    };
    const react = {
        useState(initial) {
            const key = at++;
            if (!(key in slots)) slots[key] = initial;
            return [slots[key], value => { slots[key] = typeof value === 'function' ? value(slots[key]) : value; }];
        },
        useRef: initial => memo(() => ({ current: initial }), []),
        useMemo: memo,
        useCallback: (callback, deps) => memo(() => callback, deps),
        useEffect(effect, deps) {
            const key = at++;
            if (same(slots[key]?.deps, deps)) return;
            effects.push(() => {
                slots[key]?.cleanup?.();
                slots[key] = { deps, cleanup: effect() };
            });
        },
    };
    class Recorder {
        mimeType = 'audio/webm';
        state = 'inactive';
        constructor() { recorders.push(this); }
        start() { this.state = 'recording'; }
        stop() { this.state = 'inactive'; }
        finish(text) {
            this.ondataavailable?.({ data: new Blob([text], { type: this.mimeType }) });
            this.onstop?.();
        }
    }
    const jsx = (type, props) => ({ type, props });
    const module = { exports: {} };
    vm.runInNewContext(code, {
        module, exports: module.exports, Blob, MediaRecorder: Recorder,
        URL: {
            createObjectURL(blob) { clips.push(blob); return 'blob:' + clips.length; },
            revokeObjectURL(url) { revoked.push(url); },
        },
        navigator: { mediaDevices: { async getUserMedia() {
            return { getTracks: () => [{ stop() { trackStops++; } }] };
        } } },
        window: { confirm: () => true },
        require(name) {
            if (name === 'react') return react;
            if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx };
            if (name === 'next/dynamic') return { __esModule: true, default: () => 'speaking-audio-feedback' };
            if (name === 'next/link') return { __esModule: true, default: 'a' };
            if (name.endsWith('useExamRoom')) return { __esModule: true, default() {} };
            if (name.endsWith('ielts-speaking-mocks.mjs')) return speakingMocks;
            if (name.endsWith('ielts-revision.mjs')) return revision;
            if (name.endsWith('.css')) return { __esModule: true, default: {} };
            if (String(name).endsWith('ui-locale.mjs')) return { uiLocale: () => 'en-GB' };
            throw new Error('Unexpected dependency: ' + name);
        },
    });
    const walk = node => Array.isArray(node) ? node.flatMap(walk) : node?.props ? [node, ...walk(node.props.children)] : [];
    const render = () => {
        at = 0;
        effects = [];
        tree = module.exports.default({ test: speakingMocks.ieltsSpeakingMocks[0] });
        effects.forEach(run => run());
    };
    const click = async label => {
        const button = walk(tree).find(node => node.type === 'button' && node.props.children === label);
        assert.ok(button, 'Missing button: ' + label);
        await button.props.onClick();
        render();
    };
    render();
    walk(tree).find(node => node.type === 'input' && node.props.type === 'checkbox').props.onChange({ target: { checked: true } });
    render();
    await click('Start Speaking practice');
    await click('Next question →');
    recorders[1].ondataavailable({ data: new Blob(['second:']) });
    recorders[0].finish('first');
    await click('Next question →');
    recorders[1].finish('end');
    assert.deepEqual(await Promise.all(clips.map(blob => blob.text())), ['first', 'second:end']);
    await click('Next question →');
    await click('Leave practice');
    recorders[2].finish('discarded');
    assert.equal(clips.length, 2);
    assert.deepEqual(revoked, ['blob:1', 'blob:2']);
    assert.equal(trackStops, 1);

    const { buildSteps } = module.exports;
    const mock = speakingMocks.ieltsSpeakingMocks[0];
    assert.deepEqual(Array.from(buildSteps(mock, 2), step => step.kind), ['prep', 'talk', 'follow']);
    for (const part of [1, 2, 3]) {
        const steps = buildSteps(mock, part);
        assert.ok(steps.length > 0 && steps.every(step => step.part === part));
    }
    const inputs = () => walk(tree).filter(node => node.type === 'input');
    inputs().find(node => node.props.type === 'checkbox').props.onChange({ target: { checked: false } });
    inputs().find(node => node.props.value === 'discussion').props.onChange();
    render();
    await click('Start Speaking practice');
    const prompt = () => walk(tree).find(node => node.type === 'h1').props.children;
    assert.equal(prompt(), mock.part3.questions[0].text);
    for (let i = 1; i < mock.part3.questions.length; i++) await click('Next question →');
    await click('Finish and self-check');
    assert.equal(prompt(), 'Review your speaking');
    assert.equal(walk(tree).find(node => node.type === 'blockquote').props.children, mock.part3.questions[0].text);
});
