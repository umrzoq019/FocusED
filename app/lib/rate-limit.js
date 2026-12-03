// app/lib/rate-limit.js
// Lightweight in-memory rate limiter (no Redis required)
// Wraps Next.js route handlers; call with limiter(req, body) at top of POST


/**
 * Returns a limiting middleware predicate.
 * @param {number} maxCalls  – max requests
 * @param {number} windowMs  – per this many milliseconds
 * @returns {(req: Request) => { ok: boolean, retryAfter?: number }}
 */
export function createLimiter(maxCalls, windowMs) {
    const stores = new Map();
    return (req, identity) => {
        const ip = identity || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
            || req.headers.get('x-real-ip')
            || 'anonymous';

        const now = Date.now();
        // Entries were only pruned when the same caller came back, so a stream of
        // distinct callers grew the map for the life of the instance.
        if (stores.size > 5000) {
            for (const [key, value] of stores) if (now - value.windowStart >= windowMs) stores.delete(key);
        }
        const rec = stores.get(ip);

        // Prune stale entries (older than windowMs + safety margin)
        if (rec && now - rec.windowStart > windowMs + 1000) {
            stores.delete(ip);
        }

        const fresh = stores.get(ip);
        if (!fresh || now - fresh.windowStart >= windowMs) {
            stores.set(ip, { count: 1, windowStart: now });
            return { ok: true };
        }

        if (fresh.count < maxCalls) {
            fresh.count++;
            return { ok: true };
        }

        const retryAfter = Math.ceil((fresh.windowStart + windowMs - now) / 1000);
        return { ok: false, retryAfter };
    };
}

// Pre-configured limiters
export const chatLimiter      = createLimiter(20, 60_000);      // 20 req / min
export const examLimiter      = createLimiter(10, 60_000);      // 10 req / min
export const gradeLimiter     = createLimiter(10, 60_000);      // 10 req / min
export const uniRecommendLimiter = createLimiter(5, 60_000);   // 5 req / min
export const promoLimiter     = createLimiter(8, 10 * 60_000); // 8 code attempts / 10 min / account
