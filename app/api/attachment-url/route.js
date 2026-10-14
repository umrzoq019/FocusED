import { NextResponse } from 'next/server';
import { requireAuth, authErrorResponse } from '../../lib/serverAuth';
export const dynamic = 'force-dynamic';

export async function POST(req) {
    try {
        const auth = await requireAuth(req);
        let body;
        try { body = await req.json(); } catch { return NextResponse.json({ error: 'Provide an attachment path.' }, { status: 400 }); }
        const path = body?.path;
        if (typeof path !== 'string' || path.length > 500 || !/^[A-Za-z0-9_-]+\/[A-Za-z0-9_/-]+\.[A-Za-z0-9]+$/.test(path) || path.includes('..') || path.includes('//')) {
            return NextResponse.json({ error: 'Choose a valid attachment.' }, { status: 400 });
        }
        // The signed-in storage client enforces uploader, recipient, and post audience policies.
        const { data, error } = await auth.supabase.storage.from('attachments').createSignedUrl(path, 300);
        if (error || !data?.signedUrl) return NextResponse.json({ error: 'This attachment is unavailable or you do not have access.' }, { status: 403 });
        return NextResponse.json({ url: data.signedUrl }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) { return authErrorResponse(error); }
}
