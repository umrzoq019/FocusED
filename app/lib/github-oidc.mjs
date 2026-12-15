import { createPublicKey, verify } from 'node:crypto';

// Verifies a GitHub Actions OIDC token: signature against GitHub's published
// keys plus the claims that pin it to one workflow on one branch.
const ISSUER = 'https://token.actions.githubusercontent.com';
let jwksCache = null;

async function signingKey(kid, fetchImpl) {
    if (!jwksCache || jwksCache.expires < Date.now() || !jwksCache.keys.has(kid)) {
        const response = await fetchImpl(ISSUER + '/.well-known/jwks', { signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error('GitHub signing keys are unavailable.');
        const { keys } = await response.json();
        jwksCache = { keys: new Map((keys || []).filter(key => key.kid && key.kty === 'RSA').map(key => [key.kid, key])), expires: Date.now() + 3600000 };
    }
    const jwk = jwksCache.keys.get(kid);
    if (!jwk) throw new Error('Unknown signing key.');
    return createPublicKey({ key: jwk, format: 'jwk' });
}

export async function verifyGithubOidc(token, { audience, repository, ref, workflowPath, eventName, now = Date.now(), fetchImpl = fetch, keyFor = signingKey }) {
    const parts = String(token || '').split('.');
    if (parts.length !== 3) throw new Error('Malformed token.');
    let header, claims;
    try { header = JSON.parse(Buffer.from(parts[0], 'base64url')); claims = JSON.parse(Buffer.from(parts[1], 'base64url')); }
    catch { throw new Error('Malformed token.'); }
    if (header.alg !== 'RS256' || typeof header.kid !== 'string') throw new Error('Unsupported token.');
    const key = await keyFor(header.kid, fetchImpl);
    if (!verify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), key, Buffer.from(parts[2], 'base64url'))) throw new Error('Invalid signature.');
    const seconds = Math.floor(now / 1000);
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (claims.iss !== ISSUER || !audiences.includes(audience)) throw new Error('Wrong issuer or audience.');
    if (!Number.isFinite(claims.exp) || claims.exp < seconds || (Number.isFinite(claims.nbf) && claims.nbf > seconds + 60)) throw new Error('Expired token.');
    if (claims.repository !== repository || claims.ref !== ref || claims.event_name !== eventName) throw new Error('Wrong repository, branch or event.');
    if (claims.workflow_ref !== `${repository}/${workflowPath}@${ref}`) throw new Error('Wrong workflow.');
    return claims;
}
