const test = require('node:test');
const assert = require('node:assert/strict');
const { verifiedRelease } = require('../release.cjs');
const { PLATFORM_URL } = require('../policy.cjs');
test('desktop CI accepts only a fresh, explicit platform deployment marker', () => {
    const now = Date.parse('2026-10-14T12:00:00Z'), record = { deploymentVerified: true, platformUrl: PLATFORM_URL, deploymentId: 'verified-deployment', webBuildId: 'verified-web-build', verifiedAt: new Date(now).toISOString() };
    assert.equal(verifiedRelease(record, now), true);
    for (const bad of [null, [], {}, { ...record, deploymentVerified: false }, { ...record, platformUrl: 'https://other.example/' }, { ...record, deploymentId: '' }, { ...record, webBuildId: '' }, { ...record, verifiedAt: 'invalid' }, { ...record, verifiedAt: new Date(now - 8 * 86400000).toISOString() }, { ...record, verifiedAt: new Date(now + 3600000).toISOString() }, { ...record, secret: 'must not be committed' }]) assert.equal(verifiedRelease(bad, now), false);
});
