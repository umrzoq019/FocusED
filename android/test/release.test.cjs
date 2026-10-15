'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const identity = require('../signing-identity.json');
const { validateMarker, validateAssociation, verifyLiveRelease } = require('../release.cjs');
const now = Date.parse('2026-10-15T12:00:00Z');
const marker = { deploymentVerified: true, platformUrl: identity.platformOrigin + '/', deploymentId: 'dpl_test123', webBuildId: 'current-build', verifiedAt: new Date(now).toISOString() };
const association = [{ relation: ['delegate_permission/common.handle_all_urls'], target: { namespace: 'android_app', package_name: identity.packageName, sha256_cert_fingerprints: [identity.certificateSha256] } }];
const response = (body, type, status = 200) => new Response(body, { status, headers: { 'Content-Type': type } });

test('release marker rejects unverified, stale, future, foreign or malformed evidence', () => {
    validateMarker(marker, identity, now);
    const invalid = [null, [], {}, { ...marker, extra: true }, { ...marker, deploymentVerified: false }, { ...marker, platformUrl: 'https://outside.example/' }, { ...marker, deploymentId: 'other' }, { ...marker, webBuildId: '<invalid>' }, { ...marker, verifiedAt: 'invalid' }, { ...marker, verifiedAt: new Date(now - 8 * 86400000).toISOString() }, { ...marker, verifiedAt: new Date(now + 6 * 60000).toISOString() }];
    for (const value of invalid) assert.throws(() => validateMarker(value, identity, now));
});

test('Android association requires the intended relation, package and signing certificate', () => {
    validateAssociation(association, identity);
    const invalid = [null, [], [{ ...association[0], relation: [] }], [{ ...association[0], relation: 'delegate_permission/common.handle_all_urls' }], [{ ...association[0], target: { ...association[0].target, package_name: 'other.package' } }], [{ ...association[0], target: { ...association[0].target, namespace: 'web' } }], [{ ...association[0], target: { ...association[0].target, sha256_cert_fingerprints: ['00:00'] } }]];
    for (const value of invalid) assert.throws(() => validateAssociation(value, identity));
});

test('live release gate verifies the exact deployed release and public association without following redirects', async () => {
    const requests = [];
    const fetcher = async (url, options) => {
        requests.push({ url, options });
        return url.includes('/login?') ? response('<html data-dpl-id="dpl_test123">FocusED</html>', 'text/html; charset=utf-8') : response(JSON.stringify(association), 'application/json');
    };
    await verifyLiveRelease(marker, identity, fetcher, now);
    assert.equal(requests.length, 2);
    assert.equal(requests[1].url, identity.platformOrigin + '/.well-known/assetlinks.json');
    for (const request of requests) {
        assert.equal(request.options.redirect, 'error');
        assert.equal(request.options.cache, 'no-store');
        assert.equal(request.options.headers['Cache-Control'], 'no-cache');
    }
});

test('a different live deployment stops packaging before accepting an association', async () => {
    let requests = 0;
    await assert.rejects(verifyLiveRelease(marker, identity, async () => { requests++; return response('<html data-dpl-id="dpl_oldRelease">FocusED</html>', 'text/html'); }, now), /live FocusED deployment differs/);
    assert.equal(requests, 1);
});

test('protection pages, inaccessible associations and invalid certificate data stop packaging', async () => {
    for (const candidate of [response('not found', 'text/html', 404), response('sign in', 'text/html'), response(JSON.stringify([]), 'application/json')]) {
        await assert.rejects(verifyLiveRelease(marker, identity, async url => url.includes('/login?') ? response('<html data-dpl-id="dpl_test123"></html>', 'text/html') : candidate, now));
    }
    await assert.rejects(verifyLiveRelease(marker, identity, async () => response('protected', 'text/html', 401), now), /not publicly accessible/);
});
