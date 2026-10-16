import { NextResponse } from 'next/server';
import { getAdminClient, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { createLimiter } from '../../../lib/rate-limit';
import { registrationValues, createEmailAccount } from '../../../lib/email-registration';
const registrationLimiter = createLimiter(5, 300_000);
export async function POST(req) {
    try {
        const limit = registrationLimiter(req);
        if (!limit.ok) return NextResponse.json({ error: 'Too many registration attempts. Please try again shortly.' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } });
        let body; try { body = await req.json(); } catch { throw new AuthError('Enter valid account details.', 400); }
        const values = registrationValues(body);
        return NextResponse.json(await createEmailAccount(getAdminClient(), values), { status: 201, headers: { 'Cache-Control': 'no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
