// Comparable guest-only samples; no sign-in, fixture or database mutation.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
const [label, origin = 'https://focused-edu.vercel.app', expectedDeployment] = process.argv.slice(2);
assert.ok(['before','after','local'].includes(label),'Use before, after or local.');
assert.ok(['https://focused-edu.vercel.app','http://127.0.0.1:3000'].includes(origin));
if(origin.startsWith('https:')) assert.match(expectedDeployment||'',/^dpl_[A-Za-z0-9]+$/);
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const browser=await chromium.launch({...(process.env.FOCUSED_BROWSER_PATH||process.platform==='linux'?{executablePath:process.env.FOCUSED_BROWSER_PATH||'/usr/bin/chromium',args:['--no-sandbox']}:{channel:'msedge'}),headless:true,proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost,127.0.0.1'}:undefined});
const paths=['/','/exam-prep/a-level','/mock-exams/ielts-academic-reading-full-1'];
const report={label,origin,expectedDeployment:expectedDeployment||null,browserVersion:browser.version(),measuredAt:new Date().toISOString(),method:'Fresh Chromium contexts; no CPU/network throttling. Three samples per public route/viewport. LCP observed for 2 seconds after load. Local machine/network timings, not field-user guarantees. Compare only identical browser, origin and workload.',samples:[],summary:[]};
try {
    for(const viewport of [{name:'desktop',width:1365,height:900},{name:'mobile',width:390,height:844}]) {
        for(const path of paths) for(let run=0;run<3;run++) {
            const context=await browser.newContext({viewport:{width:viewport.width,height:viewport.height},serviceWorkers:'block'});
            try {
                const page=await context.newPage();
                await page.addInitScript(()=>{
                    window.__focusedPerf={lcp:0,cls:0};
                    new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__focusedPerf.lcp=entry.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
                    new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__focusedPerf.cls+=entry.value;}).observe({type:'layout-shift',buffered:true});
                });
                const response=await page.goto(origin+path,{waitUntil:'load',timeout:60000});assert.equal(response.status(),200);
                if(expectedDeployment)assert.equal((await response.text()).match(/data-dpl-id=["'](dpl_[A-Za-z0-9]+)["']/)?.[1],expectedDeployment);
                await page.getByRole('heading',{level:1}).waitFor();
                await page.waitForTimeout(2000);
                const metrics=await page.evaluate(()=>{
                    const nav=performance.getEntriesByType('navigation')[0], resources=performance.getEntriesByType('resource');
                    return {...window.__focusedPerf,ttfb:nav.responseStart,domContentLoaded:nav.domContentLoadedEventEnd,load:nav.loadEventEnd,scriptBytes:resources.filter(row=>row.initiatorType==='script').reduce((sum,row)=>sum+row.encodedBodySize,0),resourceBytes:resources.reduce((sum,row)=>sum+row.encodedBodySize,0),requests:resources.length,telegramSdkLoaded:resources.some(row=>row.name.startsWith('https://telegram.org/js/'))};
                });
                assert.equal(metrics.telegramSdkLoaded,false,'Telegram SDK must not load on ordinary public visits.');
                report.samples.push({viewport:viewport.name,path,run:run+1,...metrics});
            } finally { await context.close(); }
        }
    }
    const median=rows=>rows.sort((a,b)=>a-b)[Math.floor(rows.length/2)];
    for(const viewport of ['desktop','mobile'])for(const path of paths) {
        const rows=report.samples.filter(row=>row.viewport===viewport&&row.path===path);
        report.summary.push({viewport,path,...Object.fromEntries(['ttfb','lcp','cls','scriptBytes','resourceBytes','requests'].map(key=>[key,Math.round(median(rows.map(row=>row[key]))*100)/100]))});
    }
} finally {
    await browser.close();mkdirSync('.codex-temp',{recursive:true});writeFileSync(`.codex-temp/public-performance-${label}.json`,JSON.stringify(report,null,2));
}
console.log(JSON.stringify({label,samples:report.samples.length,summary:report.summary}));
