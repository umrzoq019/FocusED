import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function listTables() {
    // We can query the information_schema to see what actually exists
    const { data, error } = await supabase.rpc('get_tables');

    if (error) {
        console.log("RPC get_tables failed, trying direct query on information_schema...");
        // If RPC doesn't exist, we can try to select from a table we know exists and look at the schema cache
        // but better to just try common variations.
        // Actually, let's try a postgres query if we have permissions
        const { data: tables, error: tableError } = await supabase.from('pg_tables').select('tablename').eq('schemaname', 'public');
        if (tableError) {
            console.error("Could not list tables:", tableError.message);
        } else {
            console.log("Tables in public schema:", tables.map(t => t.tablename));
        }
    } else {
        console.log("Tables list:", data);
    }
}

listTables();
