import assert from 'node:assert/strict';

// A lost response may precede quota reservation while the extraction call is
// still running. Do not delete its identity based only on current quota rows.
export function assertCheckerRequestsSettled(requests, now = Date.now()) {
    assert.ok(Array.isArray(requests) && requests.length <= 3, 'Invalid checker request ledger.');
    assert.ok(new Set(requests.map(row => row.label)).size === requests.length, 'Duplicate checker QA request labels; review the ledger.');
    for (const row of requests) {
        assert.ok(['typed', 'synthetic-handwriting', 'unreadable'].includes(row.label), 'Unknown checker QA request label.');
        const started = Date.parse(row.startedAt);
        assert.ok(Number.isFinite(started) && started <= now + 1000, 'Invalid checker request start time.');
        assert.match(row.requestFingerprint || '', /^[a-f0-9]{64}$/, 'Invalid checker request fingerprint.');
        if (row.finishedAt) assert.ok(Number.isFinite(Date.parse(row.finishedAt)), 'Invalid checker request finish time.');
        if (row.transportFailed || !row.finishedAt) assert.ok(now - started >= 180_000, 'A checker extraction or grading request may still be running. Preserve the ledger, wait three minutes after its start, then use --cleanup; never resend it.');
    }
}
