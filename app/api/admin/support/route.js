import { NextResponse } from 'next/server';
import { requireAuth, hasAdminPermission, AuthError, authErrorResponse } from '../../../lib/serverAuth';
import { CONTACT_COLUMNS, CONTACT_RECIPIENT, deliverContact } from '../../../lib/contact.mjs';
import { publicProviderSettings } from '../../../lib/provider-auth.mjs';

async function actor(req) {
    const auth = await requireAuth(req, { roles: ['admin'] });
    auth.canSupport = hasAdminPermission(auth.profile, 'can_manage_support');
    auth.canSettings = hasAdminPermission(auth.profile, 'can_manage_settings');
    if (!auth.canSupport && !auth.canSettings) throw new AuthError('Your administrator permissions do not allow support management.', 403);
    return auth;
}
async function mailSettings(admin) {
    const { data, error } = await admin.from('system_settings').select('key,value').in('key', ['api_contact_mail', 'contact_mail_from']);
    if (error) throw new AuthError('Email settings could not be checked.', 503);
    const values = Object.fromEntries(data.map(row => [row.key, row.value]));
    return { key: values.api_contact_mail || process.env.RESEND_API_KEY || '', from: values.contact_mail_from || process.env.CONTACT_MAIL_FROM || '' };
}
export async function GET(req) {
    try {
        const auth = await actor(req);
        const page = Number(new URL(req.url).searchParams.get('page') || 1);
        if (!Number.isInteger(page) || page < 1 || page > 10000) throw new AuthError('Choose a valid inbox page.', 400);
        const settings = await mailSettings(auth.admin);
        let providers = null;
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY }, cache: 'no-store', signal: AbortSignal.timeout(8000) });
            if (response.ok) providers = publicProviderSettings(await response.json());
        } catch {}
        let rows = [], total = 0;
        if (auth.canSupport) {
            const result = await auth.admin.from('contact_requests').select(CONTACT_COLUMNS, { count: 'exact' }).order('created_at', { ascending: false }).order('id').range((page - 1) * 25, page * 25 - 1);
            if (result.error) throw new AuthError('The contact inbox could not be loaded.', 503);
            rows = result.data; total = result.count;
        }
        return NextResponse.json({ success: true, rows, total, page, hasMore: page * 25 < total, canSupport: auth.canSupport, canSettings: auth.canSettings, recipient: CONTACT_RECIPIENT, from: settings.from, emailConfigured: Boolean(settings.key && settings.from), hasKey: Boolean(settings.key), providers });
    } catch (error) { return authErrorResponse(error); }
}
export async function POST(req) {
    try {
        const auth = await actor(req);
        if (!auth.canSettings) throw new AuthError('Email integration settings require settings-management access.', 403);
        const input = await req.json();
        if (!input || typeof input !== 'object' || Array.isArray(input) || typeof input.from !== 'string' || input.from.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(input.from)) throw new AuthError('Enter the verified sender email from your email provider.', 400);
        if (input.key !== undefined && (typeof input.key !== 'string' || input.key.length > 300 || input.key && !/^re_[A-Za-z0-9_-]{10,}$/.test(input.key))) throw new AuthError('Enter a valid Resend API key or leave it blank to preserve the current key.', 400);
        if (input.clearKey !== undefined && typeof input.clearKey !== 'boolean') throw new AuthError('Choose a valid key-removal option.', 400);
        if (input.clearKey && input.key) throw new AuthError('Choose replacement or removal of the key.', 400);
        const rows = [{ key: 'contact_mail_from', label: 'Contact email sender', value: input.from.trim().toLowerCase() }];
        if (input.clearKey || input.key) rows.push({ key: 'api_contact_mail', label: 'Private contact email API key', value: input.clearKey ? '' : input.key });
        const { error } = await auth.admin.from('system_settings').upsert(rows, { onConflict: 'key' });
        if (error) throw new AuthError('Email settings could not be saved.', 503);
        return NextResponse.json({ success: true });
    } catch (error) { return authErrorResponse(error); }
}
export async function PATCH(req) {
    try {
        const auth = await actor(req);
        if (!auth.canSupport) throw new AuthError('Contact messages require support-management access.', 403);
        const input = await req.json();
        if (!input || typeof input.id !== 'string' || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(input.id)) throw new AuthError('Select a valid contact message.', 400);
        const { data: row, error: rowError } = await auth.admin.from('contact_requests').select('id').eq('id', input.id).maybeSingle();
        if (rowError) throw new AuthError('The message could not be checked.', 503);
        if (!row) throw new AuthError('The message was not found.', 404);
        if (input.action === 'deliver') return NextResponse.json({ success: true, ...await deliverContact(auth.admin, input.id, await mailSettings(auth.admin)) });
        if (input.action !== 'status' || !['new', 'in_progress', 'resolved'].includes(input.status)) throw new AuthError('Select a valid support status.', 400);
        const { error } = await auth.admin.from('contact_requests').update({ admin_status: input.status }).eq('id', input.id).select('id').single();
        if (error) throw new AuthError('The support status could not be saved.', 503);
        return NextResponse.json({ success: true });
    } catch (error) { return authErrorResponse(error); }
}
