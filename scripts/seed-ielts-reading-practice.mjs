import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { buildReadingTables, inspectReadingImport, applyReadingImport } from './lib/ielts-reading-import.mjs';
const args = process.argv.slice(2);
try {
  if (args.length > 1 || args.some(arg => !['--check-cloud','--apply'].includes(arg))) throw new Error('Use [--check-cloud | --apply]; no argument previews without cloud access.');
  const tables = buildReadingTables();
  if (!args.length) console.log(JSON.stringify({mode:'offline-preview',cloudAccess:false,tables:Object.fromEntries(Object.entries(tables).map(([table,rows])=>[table,rows.length]))},null,2));
  else {
    dotenv.config({path:'.env.local',quiet:true});
    if (new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname !== 'ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud project/configuration guard failed.');
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    if (args[0] === '--apply') console.log(JSON.stringify(await applyReadingImport(db,tables),null,2));
    else console.log(JSON.stringify({mode:'check-cloud',writes:false,tables:(await inspectReadingImport(db,tables)).map(row=>({table:row.table,preserved:row.preservedRows,missing:row.missingRows.length}))},null,2));
  }
} catch (error) { console.error(error.message); process.exitCode=1; }
