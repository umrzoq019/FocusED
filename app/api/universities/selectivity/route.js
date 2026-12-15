import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { rangeFromRow } from '../../../lib/university-match.mjs';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400' };
const fail = (error, status) => NextResponse.json({ success: false, error }, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET(request) {
    const raw = new URL(request.url).searchParams.get('ids') || '';
    if (raw.length > 6000) return fail('Too many universities.', 400);
    const ids = [...new Set(raw.split(',').map(id => id.trim()).filter(Boolean))];
    if (ids.length > 100 || ids.some(id => !/^[a-zA-Z0-9_-]{1,120}$/.test(id))) return fail('Choose up to 100 valid university IDs.', 400);
    if (!ids.length) return NextResponse.json({ success: true, rates: {}, sat: {} }, { headers });
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    // SAT ranges are optional extra context: a failure there keeps the rates.
    const [{ data, error }, { data: satRows }] = await Promise.all([
        db.from('university_facts').select('university_id,numeric_value,period,provider,source_url,verified_at')
            .eq('published', true).eq('metric', 'acceptance_rate').in('university_id', ids).order('verified_at', { ascending: false }),
        db.from('university_sat_ranges').select('university_id,vr25,mt25,vr75,mt75').in('university_id', ids).then(result => result, () => ({ data: [] })),
    ]);
    if (error) return fail('Admission rates could not be loaded. Please try again.', 503);
    const rates = {};
    for (const row of data || []) {
        const rate = row.numeric_value == null ? Number.NaN : Number(row.numeric_value);
        if (rates[row.university_id] || !Number.isFinite(rate)) continue;
        rates[row.university_id] = { rate, period: row.period || '', provider: row.provider || '', sourceUrl: row.source_url || '' };
    }
    const sat = {};
    for (const row of satRows || []) { const range = rangeFromRow(row); if (range) sat[row.university_id] = range; }
    return NextResponse.json({ success: true, rates, sat }, { headers });
}
