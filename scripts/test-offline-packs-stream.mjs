import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseContentRange,
  concatChunks,
  downloadPackStream,
  sha256Hex,
  verifyPackBytes,
} from '../app/lib/offline-packs.mjs';

function makeStream(parts, { abortAt = null, controller = null } = {}) {
  let index = 0;
  return new ReadableStream({
    pull(streamController) {
      if (abortAt !== null && index === abortAt) {
        controller?.abort();
        const err = new Error('Aborted');
        err.name = 'AbortError';
        streamController.error(err);
        return;
      }
      if (index >= parts.length) {
        streamController.close();
        return;
      }
      streamController.enqueue(parts[index++]);
    },
  });
}

test('parseContentRange validates byte ranges and rejects malformed headers', () => {
  assert.deepEqual(parseContentRange('bytes 0-49/100'), { start: 0, end: 49, total: 100 });
  assert.deepEqual(parseContentRange('bytes 10-19/*'), { start: 10, end: 19, total: null });
  assert.equal(parseContentRange('bytes 20-10/100'), null);
  assert.equal(parseContentRange('bytes 0-100/100'), null);
  assert.equal(parseContentRange('invalid'), null);
});

test('downloadPackStream streams chunks, reports progress, and verifies SHA-256', async () => {
  const full = new TextEncoder().encode('FocusED offline pack payload!');
  const expected = await sha256Hex(full);
  const progress = [];

  const mockFetch = async () => new Response(
    makeStream([full.slice(0, 8), full.slice(8, 18), full.slice(18)]),
    { status: 200, headers: { 'Content-Length': String(full.byteLength), ETag: '"v1"' } }
  );

  const result = await downloadPackStream('/pack.json', {
    fetchImpl: mockFetch,
    onProgress: evt => progress.push(evt.receivedBytes),
  });

  assert.equal(result.aborted, false);
  assert.equal(result.restarted, false);
  assert.equal(result.etag, '"v1"');
  assert.equal(await verifyPackBytes(result.bytes, expected), true);
  assert.deepEqual(progress, [0, 8, 18, full.byteLength]);
});

test('downloadPackStream pauses on AbortError and resumes cleanly with HTTP 206 Range', async () => {
  const full = new TextEncoder().encode('0123456789ABCDEF');
  const controller = new AbortController();

  const pauseFetch = async () => new Response(
    makeStream([full.slice(0, 6), full.slice(6, 12)], { abortAt: 1, controller }),
    { status: 200, headers: { 'Content-Length': String(full.byteLength), ETag: '"abc"' } }
  );

  const paused = await downloadPackStream('/pack.json', {
    fetchImpl: pauseFetch,
    signal: controller.signal,
  });
  assert.equal(paused.aborted, true);
  assert.equal(paused.receivedBytes, 6);
  assert.equal(paused.etag, '"abc"');

  let capturedHeaders = null;
  const resumeFetch = async (_url, init) => {
    capturedHeaders = init.headers;
    return new Response(
      makeStream([full.slice(6)]),
      {
        status: 206,
        headers: {
          'Content-Range': `bytes 6-${full.byteLength - 1}/${full.byteLength}`,
          ETag: '"abc"',
        },
      }
    );
  };

  const resumed = await downloadPackStream('/pack.json', {
    fetchImpl: resumeFetch,
    startByte: paused.receivedBytes,
    initialChunks: paused.chunks,
    etag: paused.etag,
  });

  assert.equal(capturedHeaders.Range, 'bytes=6-');
  assert.equal(capturedHeaders['If-Range'], '"abc"');
  assert.equal(resumed.aborted, false);
  assert.equal(resumed.restarted, false);
  assert.deepEqual(Array.from(resumed.bytes), Array.from(full));
});

test('downloadPackStream resets safely if server returns 200 or 416 on Range request', async () => {
  const full = new TextEncoder().encode('hello-world');
  const firstChunk = full.slice(0, 5);

  const res200 = await downloadPackStream('/pack.json', {
    startByte: 5,
    initialChunks: [firstChunk],
    fetchImpl: async () => new Response(makeStream([full]), {
      status: 200,
      headers: { 'Content-Length': String(full.byteLength) },
    }),
  });
  assert.equal(res200.restarted, true);
  assert.deepEqual(Array.from(res200.bytes), Array.from(full));

  let calls = 0;
  const res416 = await downloadPackStream('/pack.json', {
    startByte: 5,
    initialChunks: [firstChunk],
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) return new Response(null, { status: 416 });
      return new Response(makeStream([full]), { status: 200 });
    },
  });
  assert.equal(calls, 2);
  assert.equal(res416.restarted, true);
  assert.deepEqual(Array.from(res416.bytes), Array.from(full));
});

test('downloadPackStream rejects mismatched 206 Content-Range start offset', async () => {
  const chunk = new TextEncoder().encode('12345');
  await assert.rejects(
    downloadPackStream('/pack.json', {
      startByte: 5,
      initialChunks: [chunk],
      fetchImpl: async () => new Response(new Uint8Array([1, 2, 3]), {
        status: 206,
        headers: { 'Content-Range': 'bytes 0-2/8' },
      }),
    }),
    /unexpected byte range/i
  );
  assert.equal(concatChunks([chunk, new Uint8Array([6, 7])]).byteLength, 7);
});
