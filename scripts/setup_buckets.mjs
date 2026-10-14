import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function setupBuckets() {
    const buckets = ['avatars', 'course_materials', 'prep_materials'];
    for (const b of buckets) {
        const { data, error } = await supabase.storage.createBucket(b, {
            public: true,
            fileSizeLimit: 10 * 1024 * 1024 // 10MB
        });
        if (error) {
            console.log(`Bucket ${b} might already exist or error: ${error.message}`);
        } else {
            console.log(`Bucket ${b} created.`);
        }
    }
}

setupBuckets();
