import { NextResponse } from 'next/server';
import { publicProviderSettings } from '../../../lib/provider-auth.mjs';

export async function GET() {
    try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
            headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY }, cache: 'no-store', signal: AbortSignal.timeout(10_000),
        });
        if (!response.ok) throw new Error('Provider discovery failed.');
        return NextResponse.json({ success: true, ...publicProviderSettings(await response.json()) }, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
        return NextResponse.json({ success: false, error: 'Sign-in options could not be checked. Please retry.' }, { status: 503 });
    }
}
