import 'dotenv/config';
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { UNIVERSITY_FACTS } from '../content/university-facts.mjs';
import { UNIVERSITY_DIRECTORY, universityCatalogRows } from '../content/university-directory.mjs';
import { planUniversityImport } from '../app/lib/university-import.mjs';
config({ path: '.env.local', quiet: true });
const apply = process.argv.includes('--apply');
const check = process.argv.includes('--check-cloud');
if (!apply && !check) {
    console.log(JSON.stringify({ mode: 'offline preview', records: UNIVERSITY_FACTS.length, institutions: UNIVERSITY_DIRECTORY.length, destinations: [...new Set(UNIVERSITY_DIRECTORY.map(row => row.country))].length, providers: [...new Set(UNIVERSITY_FACTS.map(row => row.provider))], instructions: 'Use --apply to insert missing universities and source records without replacing administrator edits; --check-cloud is read-only.' }, null, 2));
} else {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const [catalogResult, factsResult] = await Promise.all([
        client.from('universities').select('id,name', { count: 'exact' }).limit(2000),
        client.from('university_facts').select('id,university_id').in('id', UNIVERSITY_FACTS.map(row => row.id)),
    ]);
    if (catalogResult.error || factsResult.error || catalogResult.count == null || catalogResult.count !== catalogResult.data?.length) throw new Error('The complete catalog and source records could not be checked. No rows were changed.');
    const plan = planUniversityImport(universityCatalogRows(), UNIVERSITY_FACTS, catalogResult.data || [], factsResult.data || []);
    if (check) { console.log(JSON.stringify({ complete: !plan.institutions.length && !plan.facts.length, institutions: UNIVERSITY_DIRECTORY.length, records: UNIVERSITY_FACTS.length, missingInstitutions: plan.institutions.length, missingFacts: plan.facts.length })); if (plan.institutions.length || plan.facts.length) process.exitCode = 2; }
    else {
        if (plan.institutions.length) {
            const { error: insertError } = await client.from('universities').upsert(plan.institutions, { onConflict: 'id', ignoreDuplicates: true });
            if (insertError) throw new Error('Missing universities could not be imported. Existing administrator entries were preserved.');
        }
        if (plan.facts.length) {
            const { error: insertError } = await client.from('university_facts').upsert(plan.facts, { onConflict: 'id', ignoreDuplicates: true });
            if (insertError) throw new Error('Source records could not be imported. Existing administrator entries were preserved.');
        }
        console.log(JSON.stringify({ attemptedUniversities: plan.institutions.length, attemptedFacts: plan.facts.length, preservedUniversities: plan.preservedInstitutions, preservedFacts: plan.preservedFacts, instructions: 'Run --check-cloud for read-only verification.' }));
    }
}
