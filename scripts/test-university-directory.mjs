import assert from 'node:assert/strict';
import { UNIVERSITY_DIRECTORY, universityCatalogRows } from '../content/university-directory.mjs';
import { UNIVERSITY_FACTS } from '../content/university-facts.mjs';
import { planUniversityImport } from '../app/lib/university-import.mjs';
import { assessUniversityFit, latestUniversityFacts, officialLink, universityCountry } from '../app/lib/university-workspace.mjs';
import { discoverMajorFields } from '../app/lib/major-discovery.mjs';
let passed = 0;
function test(name, run) { run(); passed++; console.log('PASS '+name); }
const catalog = universityCatalogRows();
const prefs = { countries:'',subject:'',annualBudget:'',currency:'USD',fundingNeeded:false,entryYear:'' };
test('Thirty researched institutions have unique identities, meaningful entry guidance and official sources', () => {
    assert.equal(catalog.length,30); assert.equal(new Set(catalog.map(row=>row.id)).size,30);
    assert.equal(new Set(UNIVERSITY_DIRECTORY.map(row=>row.country)).size,11);
    for (const row of UNIVERSITY_DIRECTORY) {
        assert.ok(row.description.length>90 && row.requirements.length>120);
        assert.ok(officialLink(row.admissions));
        const facts = latestUniversityFacts(UNIVERSITY_FACTS,row.id);
        assert.ok(facts.some(fact=>fact.metric==='ranking' && fact.period==='2027' && fact.numeric_value>0));
        assert.ok(facts.some(fact=>fact.metric==='country'));
        assert.ok(facts.some(fact=>fact.metric==='admissions_url'));
    }
});
test('An empty catalog plans only inserts and preserves source ranking ties', () => {
    const plan=planUniversityImport(catalog,UNIVERSITY_FACTS,[],[]);
    assert.equal(plan.institutions.length,30); assert.equal(plan.facts.length,102);
    assert.equal(plan.facts.find(row=>row.university_id==='uni_imperial'&&row.metric==='ranking').value_text,'=2');
    assert.ok(plan.institutions.every(row=>!Object.hasOwn(row,'ranking') && !Object.hasOwn(row,'admissions') && !Object.hasOwn(row,'country')));
});
test('Repeated imports leave existing institutions, renamed admin fields and unpublished source edits untouched', () => {
    const existing=catalog.map(row=>({...row,name:row.id==='uni_mit'?'MIT — administrator title':row.name,description:'Administrator edit'}));
    const facts=UNIVERSITY_FACTS.map(row=>({...row,published:false,value_text:'Administrator verification pending'}));
    const before=JSON.stringify({existing,facts}), plan=planUniversityImport(catalog,UNIVERSITY_FACTS,existing,facts);
    assert.deepEqual(plan.institutions,[]); assert.deepEqual(plan.facts,[]); assert.equal(JSON.stringify({existing,facts}),before);
});
test('Existing universities with another ID are reused by exact normalized name without duplicates', () => {
    const plan=planUniversityImport(catalog,UNIVERSITY_FACTS,[{id:'admin-university',name:'  Imperial College London  '}],[]);
    assert.equal(plan.institutions.length,29); assert.ok(!plan.institutions.some(row=>row.id==='uni_imperial'));
    assert.ok(plan.facts.filter(row=>row.id.includes('uni_imperial')).every(row=>row.university_id==='admin-university'));
});
test('Reassigned source IDs and ambiguous existing institution names stop before writes', () => {
    assert.throws(()=>planUniversityImport(catalog,UNIVERSITY_FACTS,[],[{id:UNIVERSITY_FACTS[0].id,university_id:'other'}]));
    assert.throws(()=>planUniversityImport(catalog,UNIVERSITY_FACTS,[{id:'one',name:'Same University'},{id:'two',name:'same university'}],[]));
});
test('Country aliases match exact destinations without US/Australia or UK/Ukraine substring errors', () => {
    assert.equal(universityCountry('USA'),'united states'); assert.equal(universityCountry('UK'),'united kingdom');
    assert.equal(assessUniversityFit({location:'Sydney, Australia',tags:[]},{...prefs,countries:'US'},[]).conflicts,1);
    assert.equal(assessUniversityFit({location:'Kyiv, Ukraine',tags:[]},{...prefs,countries:'UK'},[]).matches.length,0);
    assert.equal(assessUniversityFit({location:'London',tags:[]},{...prefs,countries:'UK'},[{metric:'country',value_text:'United Kingdom'}]).matches.length,1);
});
test('Subject synonyms match full subject categories without incidental word fragments', () => {
    assert.equal(assessUniversityFit({tags:['Computer science']},{...prefs,subject:'CS'}).matches.length,1);
    assert.equal(assessUniversityFit({tags:['Mathematics']},{...prefs,subject:'maths'}).matches.length,1);
    assert.equal(assessUniversityFit({tags:['Computer science']},{...prefs,subject:'science'}).matches.length,0);
    assert.equal(assessUniversityFit({tags:null},{...prefs,subject:'biology'}).criteria[0].status,'unknown');
});
test('A tuition-only amount never confirms an annual budget, and currency or entry-year gaps stay unknown', () => {
    const tuition={metric:'tuition',numeric_value:10000,unit:'USD',period:'2026–2027 academic year'};
    const total={metric:'total_cost',numeric_value:25000,unit:'USD',period:'2026–2027 academic year'};
    assert.equal(assessUniversityFit({}, {...prefs,annualBudget:'30000'}, [tuition]).criteria[0].status,'unknown');
    assert.equal(assessUniversityFit({}, {...prefs,annualBudget:'30000'}, [total]).criteria[0].status,'match');
    assert.equal(assessUniversityFit({}, {...prefs,annualBudget:'30000',currency:'GBP'}, [total]).criteria[0].status,'unknown');
    assert.equal(assessUniversityFit({}, {...prefs,annualBudget:'30000',entryYear:'2027'}, [total]).criteria[0].status,'unknown');
    assert.equal(assessUniversityFit({}, {...prefs,annualBudget:'20000'}, [total]).conflicts,1);
});
test('Funding and academic eligibility are never inferred from an institutional ranking', () => {
    const fit=assessUniversityFit({tags:['Engineering']},{...prefs,subject:'engineering',fundingNeeded:true},[{metric:'ranking',numeric_value:1}]);
    assert.equal(fit.criteria.find(row=>row.key==='funding').status,'unknown'); assert.ok(!Object.hasOwn(fit,'probability'));
    assert.ok(fit.questions.some(value=>/prerequisites/.test(value)));
});
test('Interest discovery explains its actual inputs, handles empty input and does not return psychometric scores', () => {
    assert.deepEqual(discoverMajorFields([]),[]); assert.deepEqual(discoverMajorFields(['invalid']),[]);
    const fields=discoverMajorFields(['code','math']);
    assert.ok(fields.some(row=>row.name==='Computer science' && row.reasons.length===2));
    assert.ok(fields.every(row=>row.reasons.length && row.explore.length>90 && !Object.hasOwn(row,'probability') && !Object.hasOwn(row,'score')));
});
console.log(`University directory and matching: ${passed}/${passed} checks passed.`);
