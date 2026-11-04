// Offline by default; --apply only inserts missing reviewed questions.
import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {createHash} from 'node:crypto';
import {buildSatModuleRows,inspectSatModuleImport,applySatModuleImport} from './lib/sat-module-import.mjs';
const args=process.argv.slice(2);
const hash=row=>createHash('sha256').update(JSON.stringify(Object.fromEntries(Object.entries(row).sort(([a],[b])=>a.localeCompare(b))))).digest('hex');
async function snapshots(db) {
    const result={};
    for(const table of ['users','prep_subjects','prep_units','prep_questions']) {
        const all=[];
        for(let offset=0;;offset+=500) {
            const response=await db.from(table).select('*',{count:'exact'}).order('id').range(offset,offset+499).abortSignal(AbortSignal.timeout(45000));
            if(response.error || !Array.isArray(response.data) || !Number.isInteger(response.count)) throw new Error(`${table}: preservation snapshot unavailable.`);
            all.push(...response.data);
            if(all.length===response.count)break;
            if(!response.data.length || all.length>response.count)throw new Error(`${table}: incomplete preservation snapshot.`);
        }
        result[table]=new Map(all.map(row=>[row.id,hash(row)]));
    }
    return result;
}
try {
    if(args.length>1 || args.some(arg=>!['--apply','--check-cloud','--help'].includes(arg))) throw new Error('Use node scripts/seed-sat-module.mjs [--apply | --check-cloud | --help].');
    if(args.includes('--help')) console.log('Default: offline49-item validation. --check-cloud: read-only existing-parent preflight. --apply: insert missing originalSAT questions only, preserving all existing records and administrator edits. No schema/user/subject/unit changes.');
    else if(!args.length) console.log(JSON.stringify({mode:'offline-preview',cloudAccess:false,questions:buildSatModuleRows().length,subjects:0,units:0}));
    else {
        dotenv.config({path:'.env.local',quiet:true});
        if(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname!=='ibizdudgcrimzqmhzpui.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Cloud project/configuration guard failed.');
        const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
        if(args.includes('--check-cloud')) {
            const plan=await inspectSatModuleImport(db);
            console.log(JSON.stringify({mode:'check-cloud',writes:false,missing:plan.missingRows.length,preserved:plan.preservedRows,complete:!plan.missingRows.length}));
            if(plan.missingRows.length)process.exitCode=2;
        } else {
            const before=await snapshots(db),report=await applySatModuleImport(db),after=await snapshots(db);
            for(const table of Object.keys(before))for(const[id,digest]of before[table])if(after[table].get(id)!==digest)throw new Error(`${table}: an original record changed during publication; review concurrent changes before reporting completion.`);
            console.log(JSON.stringify({...report,preservedExistingRows:Object.fromEntries(Object.entries(before).map(([table,rows])=>[table,rows.size]))}));
        }
    }
}catch(error){console.error(error.message);process.exitCode=1;}
