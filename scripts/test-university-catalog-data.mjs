import assert from 'node:assert/strict';
import { catalogParameters, selectCatalog, rankingKey } from '../app/lib/university-catalog.mjs';
import { qsExpansion2027 } from '../content/university-qs-expansion-2027.mjs';
import { universityUpdates2026 } from '../content/university-updates-2026.mjs';
const options = query => catalogParameters(new URLSearchParams(query));
const university = (id,name,country='United States') => ({id,name,location:`City, ${country}`,tags:['Computer science'],description:'Institution overview'});
const fact = (id,university_id,rank,provider='QS World University Rankings',period='2027') => ({id,university_id,metric:'ranking',numeric_value:rank,value_text:'#'+rank,provider,period,published:true,verified_at:'2026-10-21'});
let passed=0;
function test(name,run){run();passed++;console.log('PASS '+name);}
test('Search and stable pagination cover institutions beyond the Supabase 1000-row boundary',()=>{
    const rows=Array.from({length:2005},(_,i)=>university('u'+i,'University '+String(i).padStart(4,'0')));
    assert.deepEqual(selectCatalog(rows,[],options('query=2004')).ids,['u2004']);
    const ids=[];for(let page=1;page<=84;page++)ids.push(...selectCatalog(rows,[],options('sort=name&pageSize=24&page='+page)).ids);
    assert.equal(ids.length,2005);assert.equal(new Set(ids).size,2005);assert.equal(ids.at(-1),'u2004');
    assert.equal(selectCatalog(rows,[],options('page=9999&pageSize=24')).page,84);
});
test('Country aliases match exact destinations; topic filters apply across the full catalog',()=>{
    const rows=[university('us','US campus'),university('uk','UK campus','United Kingdom'),{...university('empty','No topic','France'),tags:[]}];
    assert.deepEqual(selectCatalog(rows,[],options('country=UK')).ids,['uk']);
    assert.deepEqual(selectCatalog(rows,[],options('country=USA&topic=Computer+science')).ids,['us']);
    assert.deepEqual(selectCatalog(rows,[],options('country=France&topic=Computer+science')).ids,[]);
});
test('Ranking sorts preserve provider, edition, ties and unknowns',()=>{
    const rows=[university('b','Beta'),university('a','Alpha'),university('c','Gamma')];
    const facts=[fact('q1','a',7),fact('q2','b',7),fact('t1','c',1,'THE'),fact('old','b',1,'QS World University Rankings','2026')];
    const selected=selectCatalog(rows,facts,options(''));
    assert.deepEqual(selected.ids,['a','b','c']);assert.equal(selected.facets.rankingTables.length,3);
    assert.deepEqual(selectCatalog(rows,facts,options('rankedOnly=1')).ids,['a','b']);
    assert.equal(selected.facets.rankingTables.find(row=>row.key===selected.rankingTable).count,2);
    const the=options('');the.rankingTable=rankingKey(facts[2]);assert.deepEqual(selectCatalog(rows,facts,the).ids,['c','a','b']);
});
test('Preference sorting uses documented country/subject criteria without inferring admission probability',()=>{
    const rows=[university('uk','Alpha','United Kingdom'),university('us','Beta')];
    assert.deepEqual(selectCatalog(rows,[],options('sort=fit&preferredCountries=USA&preferredSubject=CS')).ids,['us','uk']);
});
test('Bounded inputs reject invalid pagination, sorts and overlarge comparisons',()=>{
    for(const query of ['page=0','pageSize=25','page=-1','page=NaN','sort=salary','ids=a,b,c,d,e','sat=1700','sat=abc','band=reach','sat=1400&band=maybe','ids=a%29.or%28','query='+('a'.repeat(101))])assert.throws(()=>options(query));
    assert.equal(options('query=%25%28%29%22').query,'%()"');
});
test('QS expansion has 72 distinct sourced ranks and preserves tied positions',()=>{
    assert.equal(qsExpansion2027.length,72);assert.equal(new Set(qsExpansion2027.map(row=>row[1])).size,72);
    assert.ok(qsExpansion2027.every(row=>/^=?\d+$/.test(row[0])&&Number(row[0].replace('=',''))<=100&&row[2]&&row[3]));
    assert.equal(qsExpansion2027.find(row=>row[1]==='Monash University')[0],'31');
    assert.equal(qsExpansion2027.find(row=>row[1]==='University of Zurich')[0],'=98');
});
test('Current source updates retain separate THE ranks and a cost range without a false exact budget',()=>{
    const ranks=universityUpdates2026.filter(row=>row.metric==='ranking');assert.equal(ranks.length,15);
    assert.ok(ranks.every(row=>row.period==='2027'&&row.provider.startsWith('Times Higher')));
    const range=universityUpdates2026.find(row=>row.university_id==='uni_harvard'&&row.metric==='total_cost');
    assert.equal(range.numeric_value,null);assert.match(range.notes,/insurance/);
    assert.equal(universityUpdates2026.find(row=>row.university_id==='uni_mit'&&row.metric==='tuition').numeric_value,66720);
});
console.log(`University catalog data: ${passed}/${passed} checks passed.`);
