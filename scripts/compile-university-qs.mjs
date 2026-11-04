import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { qsExpansion2027 } from '../content/university-qs-expansion-2027.mjs';
const normal = text => text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/^the /,'').replace(/[^a-z0-9]/g,'');
const plan = JSON.parse(readFileSync('.codex-temp/current-university-sources/import-plan.json','utf8'));
const before = JSON.parse(readFileSync('.codex-temp/live-university-existing.json','utf8'));
const known = [...before.universities,...plan.universities];
const aliases = { 'columbiauniversity':'columbiauniversityinthecityofnewyork', 'pennsylvaniastateuniversity':'pennsylvaniastateuniversitymaincampus', 'purdueuniversity':'purdueuniversitymaincampus', 'universityofwashington':'universityofwashingtonseattlecampus' };
const universities=[],facts=[],matches=[];
for (const [rank,name,city,country] of qsExpansion2027) {
    const key = aliases[normal(name)] || normal(name);
    const candidates = known.filter(row => normal(row.name) === key);
    assert.ok(candidates.length <= 1, 'Ambiguous identity: '+name);
    if (country === 'United States') assert.equal(candidates.length,1,'A U.S. ranking must match an existing Scorecard campus: '+name);
    const id = candidates[0]?.id || 'uni_qs_'+normal(name).slice(0,90);
    if (candidates.length) {
        assert.ok(candidates[0].location.endsWith(country), 'Country does not match: '+name);
        matches.push({name,id});
    } else universities.push({ id, name, location:`${city}, ${country}`,rank:null,tags:[],description:`Listed in the QS World University Rankings 2027. Review the dated institutional rank and use the university’s own programme and admissions information when preparing an application.`,requirements:'Programme availability, accepted qualifications, English-language evidence, fees, aid and deadlines must be confirmed with the university for your entry year.',provenance:{ provider:'QS World University Rankings',sourceUrl:'https://www.topuniversities.com/qs-top-uni-wur',releaseDate:'2026-06-18',checkedAt:'2026-10-21T00:21:43.013Z',country,figures:[],scope:'Institutional ranking and location only. Programme requirements, fees and outcomes have not yet been individually verified.' } });
    facts.push({id:`qs_2027_20261021_${id}`,university_id:id,metric:'ranking',value_text:rank.startsWith('=')?rank:'#'+rank,numeric_value:Number(rank.replace('=','')),unit:'rank',period:'2027',provider:'QS World University Rankings',source_url:'https://www.topuniversities.com/qs-top-uni-wur',verified_at:'2026-10-21T00:21:43.013Z',notes:'QS overall institutional ranking, 2027 edition, published 18 June 2026. An equals sign denotes a tied position. Not a subject rank or an admission probability.',published:true});
}
assert.equal(new Set(facts.map(row=>row.university_id)).size,facts.length);
const result={sourceUrl:'https://www.topuniversities.com/qs-top-uni-wur',edition:'2027',universities,facts,matches};
writeFileSync('.codex-temp/current-university-sources/qs-import-plan.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({newProfiles:universities.length,newQSRanks:facts.length,matches}));
