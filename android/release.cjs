'use strict';
const markerKeys = ['deploymentVerified', 'platformUrl', 'deploymentId', 'webBuildId', 'verifiedAt'];

function validateMarker(marker, identity, now = Date.now()) {
    if (!marker || Array.isArray(marker) || typeof marker !== 'object' || Object.keys(marker).length !== markerKeys.length || markerKeys.some(key => !Object.hasOwn(marker, key))) throw new Error('Android release marker has unexpected fields.');
    if (marker.deploymentVerified !== true || marker.platformUrl !== identity.platformOrigin + '/') throw new Error('The Android release must target the verified FocusED production origin.');
    if (!/^dpl_[A-Za-z0-9]{1,196}$/.test(marker.deploymentId || '') || typeof marker.webBuildId !== 'string' || !/^[A-Za-z0-9_-]{1,120}$/.test(marker.webBuildId)) throw new Error('Production deployment/build evidence is missing.');
    const age = now - Date.parse(marker.verifiedAt);
    if (!Number.isFinite(age) || age < -5 * 60 * 1000 || age > 7 * 24 * 60 * 60 * 1000) throw new Error('Android release production verification must be within seven days.');
}

function validateAssociation(statements, identity) {
    if (!Array.isArray(statements) || !statements.some(statement => Array.isArray(statement.relation) && statement.relation.includes('delegate_permission/common.handle_all_urls') && statement.target?.namespace === 'android_app' && statement.target.package_name === identity.packageName && Array.isArray(statement.target.sha256_cert_fingerprints) && statement.target.sha256_cert_fingerprints.includes(identity.certificateSha256))) throw new Error('Production Android association does not match the release signing identity.');
}

async function verifyLiveRelease(marker, identity, fetcher = fetch, now = Date.now()) {
    validateMarker(marker, identity, now);
    const options = () => ({ redirect: 'error', cache: 'no-store', headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(20000) });
    // Read the raw response: React hydration removes Vercel's deployment attribute.
    const page = await fetcher(identity.platformOrigin + '/login?android-release-verification=' + now, options());
    if (!page.ok || !page.headers.get('content-type')?.includes('text/html')) throw new Error('The intended FocusED production release is not publicly accessible.');
    const html = await page.text();
    if (!html.includes('data-dpl-id="' + marker.deploymentId + '"')) throw new Error('The live FocusED deployment differs from the verified Android release marker.');
    const response = await fetcher(identity.platformOrigin + '/.well-known/assetlinks.json', options());
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Production Android association is not publicly accessible as JSON.');
    validateAssociation(await response.json(), identity);
}

module.exports = { validateMarker, validateAssociation, verifyLiveRelease };
