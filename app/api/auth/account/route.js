import { NextResponse } from 'next/server';
import { requireAuth, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { createLimiter } from '../../../lib/rate-limit';
import { deleteOwnAccount } from '../../../lib/account-deletion';
const deletionLimiter = createLimiter(4, 300_000);
export const maxDuration = 120;
export async function DELETE(req) {
    try {
        const auth = await requireAuth(req);
        const limit = deletionLimiter(req, auth.user.id);
        if (!limit.ok) return NextResponse.json({ error: 'Too many deletion attempts. Try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
        let body; try { body = await req.json(); } catch { throw new AuthError('Enter your password and deletion confirmation.', 400); }
        return NextResponse.json(await deleteOwnAccount(auth, body?.password, body?.confirmation), { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
