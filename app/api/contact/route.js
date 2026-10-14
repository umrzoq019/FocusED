import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { getAdminClient, requireAuth, AuthError, authErrorResponse } from '../../lib/serverAuth';
import { CONTACT_RECIPIENT, validateContact, deliverContact } from '../../lib/contact.mjs';
import { createLimiter } from '../../lib/rate-limit';
const limiter = createLimiter(10, 60_000);

export async function GET() {
    try {
        const admin = getAdminClient();
        const { data, error } = await admin.from('system_settings').select('key,value').in('key', ['api_contact_mail', 'contact_mail_from']);
        if (error) throw new Error('Settings unavailable.');
        const settings = Object.fromEntries(data.map(row => [row.key, row.value]));
        return NextResponse.json({ success: true, recipient: CONTACT_RECIPIENT, emailConfigured: Boolean((settings.api_contact_mail || process.env.RESEND_API_KEY) && (settings.contact_mail_from || process.env.CONTACT_MAIL_FROM)) });
    } catch { return NextResponse.json({ success: false, error: 'Contact status could not be checked.' }, { status: 503 }); }
}
export async function POST(req) {
    try {
        if (!limiter(req).ok) throw new AuthError('Please wait before sending another message.', 429);
        const raw = await req.text();
        if (raw.length > 20_000) throw new AuthError('Your message is too long.', 400);
        let values; try { values = validateContact(JSON.parse(raw)); } catch (error) { throw new AuthError(error.message, 400); }
        const auth = req.headers.has('authorization') ? await requireAuth(req) : null;
        const admin = auth?.admin || getAdminClient();
        const identity = auth?.profile.id || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'local-guest';
        const throttle = createHash('sha256').update(`${process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY}:${identity}`).digest('hex');
        const { data, error } = await admin.rpc('submit_contact_request', { request_data: values, owner_id: auth?.profile.id || null, throttle_key: throttle });
        if (error) throw new AuthError(error.code === 'P0001' ? 'Five messages per hour are allowed. Please contact the support email directly.' : error.code === '23505' ? 'This submission reference was already used. Refresh the form.' : 'Your message could not be saved. Please retry.', error.code === 'P0001' ? 429 : 503);
        const { data: settingRows, error: settingsError } = await admin.from('system_settings').select('key,value').in('key', ['api_contact_mail', 'contact_mail_from']);
        let delivery = { deliveryStatus: data.deliveryStatus, configured: false };
        if (!settingsError && !data.duplicate) {
            const settings = Object.fromEntries(settingRows.map(row => [row.key, row.value]));
            try { delivery = await deliverContact(admin, data.id, { key: settings.api_contact_mail || process.env.RESEND_API_KEY, from: settings.contact_mail_from || process.env.CONTACT_MAIL_FROM }); } catch { delivery.deliveryStatus = 'queued'; }
        }
        return NextResponse.json({ success: true, id: data.id, recipient: CONTACT_RECIPIENT, deliveryStatus: delivery.deliveryStatus }, { status: data.duplicate ? 200 : 201 });
    } catch (error) { return authErrorResponse(error); }
}
