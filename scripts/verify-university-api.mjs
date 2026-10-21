import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
const base = process.argv[2] || 'http://127.0.0.1:3000';
assert.ok(['http://127.0.0.1:3000','https://focused-edu.vercel.app'].includes(base));
const report = { origin:base,at:new Date().toISOString(),checks:[] };
if(base.startsWith('https:')) {
    assert.match(process.env.FOCUSED_EXPECTED_DEPLOYMENT || '',/^dpl_[a-zA-Z0-9]+$/);
    const page=await fetch(base,{cache:'no-store'}),html=await page.text();assert.ok(html.includes(`data-dpl-id="${process.env.FOCUSED_EXPECTED_DEPLOYMENT}"`),'Unexpected production deployment');
    report.deployment=process.env.FOCUSED_EXPECTED_DEPLOYMENT;
}
async function read(query='') {
    const response=await fetch(base+'/api/universities?'+query,{signal:AbortSignal.timeout(45000)});
    const text=await response.text();const data=JSON.parse(text);
    return { response,data,bytes:Buffer.byteLength(text) };
}
async function test(name,run){await run();report.checks.push(name);console.log('PASS '+name);}
const first=await read();
await test('Public catalog returns a bounded sourced page without a user session',()=>{
    assert.equal(first.response.status,200);assert.equal(first.data.success,true);assert.equal(first.data.universities.length,12);assert.ok(first.data.catalogTotal>=102);
    assert.equal(first.data.universities[0].id,'uni_mit');assert.ok(first.bytes<150000);assert.match(first.response.headers.get('cache-control'),/private.*no-store/);
    report.catalogTotal=first.data.catalogTotal;report.initialPageBytes=first.bytes;
});
await test('Whole-directory search finds the newly added international profiles',async()=>{
    const {data}=await read('query=Monash');assert.equal(data.total,1);assert.equal(data.universities[0].name,'Monash University');
    assert.ok(data.facts.some(f=>f.metric==='ranking'&&f.provider==='QS World University Rankings'&&f.numeric_value===31));
});
await test('All 102 QS profiles are reachable through stable bounded pagination',async()=>{
    const ids=[];let lastRank=0;
    for(let page=1;page<=5;page++){
        const {data}=await read('rankedOnly=1&pageSize=24&page='+page);assert.equal(data.total,102);assert.ok(data.universities.length<=24);
        for(const uni of data.universities){ids.push(uni.id);const rank=data.facts.find(f=>f.university_id===uni.id&&f.metric==='ranking'&&f.provider==='QS World University Rankings'&&f.period==='2027');assert.ok(rank);assert.ok(rank.numeric_value>=lastRank);lastRank=rank.numeric_value;}
    }
    assert.equal(ids.length,102);assert.equal(new Set(ids).size,102);assert.equal(lastRank,100);
});
await test('THE 2027 ranking filter is independent and keeps tied ranks',async()=>{
    const table=JSON.stringify(['Times Higher Education World University Rankings','2027']);
    const {data}=await read('rankedOnly=1&pageSize=24&rankingTable='+encodeURIComponent(table));assert.equal(data.total,15);assert.equal(data.universities[0].id,'uni_oxford');
    const top=data.facts.filter(f=>f.metric==='ranking'&&f.provider.startsWith('Times Higher'));
    assert.equal(top.filter(f=>f.numeric_value===3).length,2);assert.equal(data.facets.rankingTables.find(row=>row.provider==='QS World University Rankings').count,102);
});
await test('Country aliases, Unicode search and fixed comparison IDs return the correct institutions',async()=>{
    const country=await read('country=UK&query=Manchester');assert.equal(country.data.total,1);
    const unicode=await read('query='+encodeURIComponent('Université PSL'));assert.equal(unicode.data.total,1);
    const comparison=await read('ids=uni_mit,uni_oxford');assert.deepEqual(new Set(comparison.data.universities.map(row=>row.id)),new Set(['uni_mit','uni_oxford']));
    assert.ok(comparison.data.facts.every(row=>row.published&&['uni_mit','uni_oxford'].includes(row.university_id)));
});
await test('Historical statistics retain measurement years, source release and missing values',async()=>{
    const {data}=await read('query=Johns+Hopkins');const uni=data.universities[0];assert.ok(uni.provenance.unitid);assert.equal(uni.provenance.releaseDate,'2026-10-15');
    assert.equal(uni.provenance.figures.find(row=>row.metric==='TUITIONFEE_OUT').period,'2025–26');
    assert.match(data.facts.find(row=>row.metric==='acceptance_rate').period,/2024/);
});
await test('Invalid input returns a useful error without leaking database records',async()=>{
    for(const query of ['pageSize=25','page=0','ids=a,b,c,d','rankedOnly=x']){const {response,data}=await read(query);assert.equal(response.status,400);assert.equal(data.success,false);assert.equal(data.universities,undefined);}
});
mkdirSync('.codex-temp',{recursive:true});const output='.codex-temp/university-api-'+(base.startsWith('https:')?'production':'local')+'-results.json';writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify({checks:report.checks.length,total:report.catalogTotal,initialPageBytes:report.initialPageBytes,report:output}));
