// Offline preview is the default. Cloud mode inserts missing records only.
import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {FOCUSED_DEPTH_PACKS,FOCUSED_DEPTH_SCOPE} from '../content/focused-practice-expansion.mjs';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
import {buildDepthTables,inspectDepthImport,applyDepthImport,DEPTH_TABLE_ORDER} from './lib/focused-practice-import.mjs';
const args=process.argv.slice(2),allowed=new Set(['--apply','--check-cloud','--help']);
try{
    if(args.some(arg=>!allowed.has(arg))||args.includes('--apply')&&args.includes('--check-cloud'))throw new Error('Use node scripts/seed-focused-depth.mjs [--apply | --check-cloud | --help].');
    if(args.includes('--help'))console.log('No flag: offline validation and counts. --check-cloud: read-only parent/content preflight. --apply: insert missing original depth records only. Published subjects/units, existing text, user data and schema are never replaced. External official papers stay external.');
    else{
        const tables=buildDepthTables(),counts=Object.fromEntries(DEPTH_TABLE_ORDER.map(table=>[table,tables[table].length]));
        if(!args.includes('--apply')&&!args.includes('--check-cloud'))console.log(JSON.stringify({mode:'offline-preview',cloudAccess:false,scope:FOCUSED_DEPTH_SCOPE,existingUnits:FOCUSED_DEPTH_PACKS.length,tables:counts,officialExternalResources:officialPaperCatalog.length,subjects:[...new Set(FOCUSED_DEPTH_PACKS.map(row=>row.subjectKey))]},null,2));
        else{
            dotenv.config({path:'.env.local',quiet:true});
            if(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname!=='ibizdudgcrimzqmhzpui.supabase.co'||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Cloud project/configuration guard failed.');
            const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
            if(args.includes('--apply'))console.log(JSON.stringify(await applyDepthImport(db,tables),null,2));
            else{const plan=await inspectDepthImport(db,tables),missing=plan.reduce((n,item)=>n+item.missingRows.length,0);console.log(JSON.stringify({mode:'check-cloud',writes:false,complete:missing===0,tables:plan.map(item=>({table:item.table,present:item.preservedRows,missing:item.missingRows.length}))},null,2));if(missing)process.exitCode=2;}
        }
    }
}catch(error){console.error(error.message);process.exitCode=1;}
