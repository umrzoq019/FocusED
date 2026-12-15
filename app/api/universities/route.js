import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { catalogParameters, selectCatalog } from '../../lib/university-catalog.mjs';
import { rangeFromRow } from '../../lib/university-match.mjs';

export const dynamic = 'force-dynamic';
let cached, pending;
const headers = { 'Cache-Control': 'private, no-store' };
function publicDatabase() {
    return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
async function readAll(build, column = 'id') {
    const rows = [];
    for (let start = 0; start < 20000; start += 500) {
        const { data, error } = await build().order(column).range(start, start + 499);
        if (error || !data) throw Error('Catalog unavailable');
        rows.push(...data);
        if (data.length < 500) return rows;
    }
    throw Error('Catalog requires a larger pagination boundary');
}
async function catalog(db) {
    if (cached && Date.now() - cached.at < 30000) return cached;
    if (!pending) pending = (async () => {
        const [universities, facts, sat] = await Promise.all([
            readAll(() => db.from('universities').select('id,name,location,tags,description,country:provenance->>country')),
            readAll(() => db.from('university_facts').select('*').eq('published', true).in('metric', ['ranking', 'country', 'acceptance_rate'])),
            // Score bands are optional: the catalog still works if the view is unavailable.
            readAll(() => db.from('university_sat_ranges').select('university_id,vr25,mt25,vr75,mt75'), 'university_id').catch(() => []),
        ]);
        const satRanges = new Map(sat.map(row => [row.university_id, rangeFromRow(row)]).filter(([, range]) => range));
        return cached = { universities, facts, satRanges, at: Date.now() };
    })().finally(() => { pending = undefined; });
    return pending;
}
export async function GET(request) {
    let options;
    try { options = catalogParameters(new URL(request.url).searchParams); }
    catch (error) { return NextResponse.json({ success: false, error: error.message }, { status: 400, headers }); }
    try {
        const db = publicDatabase(), all = await catalog(db), selected = selectCatalog(all.universities, all.facts, options, all.satRanges);
        if (!selected.ids.length) return NextResponse.json({ success: true, ...selected, universities: [], facts: [] }, { headers });
        const [universities, facts] = await Promise.all([
            db.from('universities').select('*').in('id', selected.ids),
            db.from('university_facts').select('*').eq('published', true).in('university_id', selected.ids).order('verified_at', { ascending: false }),
        ]);
        if (universities.error || facts.error) throw Error('Page unavailable');
        const ordered = new Map(universities.data.map(row => [row.id, row]));
        return NextResponse.json({ success: true, ...selected, universities: selected.ids.map(id => ordered.get(id)).filter(Boolean), facts: facts.data }, { headers });
    } catch {
        return NextResponse.json({ success: false, error: 'Universities could not be loaded. Please try again.' }, { status: 503, headers });
    }
}
