// Offline preview by default. Cloud modes preserve all existing administrator edits.
import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {SAT_IELTS_SUBJECTS} from '../content/sat-ielts-curriculum.mjs';
import {buildInternationalTables,inspectInternationalImport,applyInternationalImport,INTERNATIONAL_TABLE_ORDER} from './lib/international-prep-import.mjs';
import {computerScienceUpgradeChanges} from './lib/computer-science-upgrade.mjs';

const args=process.argv.slice(2),allowed=new Set(['--apply','--check-cloud','--all','--computer-science','--help']);
try {
    if(args.some(arg=>!allowed.has(arg)) || args.includes('--apply') && args.includes('--check-cloud') || args.includes('--all') && args.includes('--computer-science')) throw new Error('Use node scripts/seed-international-prep.mjs [--all | --computer-science] [--apply | --check-cloud | --help].');
    if(args.includes('--help')) console.log('No flag: offline SAT/IELTS preview. --all includes all released courses. --computer-science selects the 9618 AS & A Level course. --apply inserts missing stable records and compare-and-set updates the untouched original 9618 title/scope guide; --check-cloud verifies without writes. Administrator overrides and learner progress are retained. Cloud modes require the project service key in .env.local.');
    else {
        let subjects=[...SAT_IELTS_SUBJECTS];
        if(args.includes('--computer-science')) subjects=(await import('../content/cambridge-computer-science.mjs')).CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS;
        if(args.includes('--all')) {const [cambridge,ap]=await Promise.all([import('../content/cambridge-curriculum.mjs'),import('../content/ap-curriculum.mjs')]);subjects.push(...cambridge.CAMBRIDGE_SUBJECTS,...ap.AP_SUBJECTS);}
        const tables=buildInternationalTables(subjects);
        const changes=computerScienceUpgradeChanges(tables);
        const counts=Object.fromEntries(INTERNATIONAL_TABLE_ORDER.map(table=>[table,tables[table].length]));
        if(!args.includes('--apply')&&!args.includes('--check-cloud')) console.log(JSON.stringify({mode:'offline-preview',cloudAccess:false,subjects:subjects.map(subject=>({name:subject.name,qualification:subject.examType,units:subject.units.length,scope:subject.scope})),tables:counts,guardedFieldChanges:changes.map(row=>({table:row.table,id:row.id,fields:Object.keys(row.next)}))},null,2));
        else {
            dotenv.config({path:'.env.local',quiet:true});
            if(new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname!=='ibizdudgcrimzqmhzpui.supabase.co'||!process.env.SUPABASE_SERVICE_ROLE_KEY)throw new Error('Cloud configuration/project guard failed.');
            const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
            if(args.includes('--apply'))console.log(JSON.stringify(await applyInternationalImport(db,tables,changes),null,2));
            else {const plan=await inspectInternationalImport(db,tables,changes),pending=plan.reduce((sum,row)=>sum+row.missingRows.length+row.updates.length,0);console.log(JSON.stringify({mode:'check-cloud',writes:false,complete:!pending,tables:plan.map(row=>({table:row.table,present:row.preservedRows,missing:row.missingRows.length,pendingGuardedUpdates:row.updates.length,preservedOverrides:row.preservedOverrides.length}))},null,2));if(pending)process.exitCode=2;}
        }
    }
} catch(error){console.error(error.message);process.exitCode=1;}
