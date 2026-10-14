import 'dotenv/config';
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { UNIVERSITY_FACTS } from '../content/university-facts.mjs';
config({ path: '.env.local', quiet: true });
const apply = process.argv.includes('--apply');
const check = process.argv.includes('--check-cloud');
if (!apply && !check) {
    console.log(JSON.stringify({ mode: 'offline preview', records: UNIVERSITY_FACTS.length, institutions: [...new Set(UNIVERSITY_FACTS.map(row => row.university_id))].length, providers: [...new Set(UNIVERSITY_FACTS.map(row => row.provider))], verifiedAt: UNIVERSITY_FACTS[0].verified_at, instructions: 'Use --apply to insert missing source records without replacing administrator edits; --check-cloud is read-only.' }, null, 2));
} else {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const ids = UNIVERSITY_FACTS.map(row => row.id);
    const { data, error } = await client.from('university_facts').select('id,university_id').in('id', ids);
    if (error) throw new Error('Source records could not be checked; apply the university workspace schema first.');
    const existing = new Map((data || []).map(row => [row.id,row]));
    if (UNIVERSITY_FACTS.some(row => existing.has(row.id) && existing.get(row.id).university_id !== row.university_id)) throw new Error('A source record has been reassigned to another institution. Resolve it before importing.');
    const missing = UNIVERSITY_FACTS.filter(row => !existing.has(row.id));
    if (check) { console.log(JSON.stringify({ complete: missing.length === 0, records: ids.length, missing: missing.length })); if (missing.length) process.exitCode = 2; }
    else {
        const { data: universities, error: catalogError } = await client.from('universities').select('id').in('id', [...new Set(UNIVERSITY_FACTS.map(row => row.university_id))]);
        if (catalogError || universities?.length !== 5) throw new Error('The source import expects the five current catalog institutions. No rows were changed.');
        if (missing.length) {
            const { error: insertError } = await client.from('university_facts').upsert(missing, { onConflict: 'id', ignoreDuplicates: true });
            if (insertError) throw new Error('Source records could not be imported. Existing administrator entries were preserved.');
        }
        console.log(JSON.stringify({ attemptedMissing: missing.length, preservedExisting: existing.size, records: ids.length }));
    }
}
