import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkMoreTables() {
    const tables = ['user_courses', 'user_credits', 'system_settings', 'role_permissions', 'student_papers', 'summatives'];
    for (const table of tables) {
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            console.error(`Error in ${table}:`, error.message);
        } else {
            console.log(`Table ${table} exists.`);
        }
    }
}

checkMoreTables();
