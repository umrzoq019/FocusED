import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import {officialPaperCatalog} from '../content/official-paper-catalog.mjs';
import * as papers from '../app/lib/official-papers.mjs';
import {splitStudyMath,renderStudyMath} from '../app/lib/study-math.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/components/OfficialPapersPanel.js','utf8'),{filename:'OfficialPapersPanel.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
function panel(props){let values=[],at=0,tree;const jsx=(type,props)=>({type,props}),module={exports:{}};
 const react={useState:initial=>{const index=at++;if(!(index in values))values[index]=initial;return[values[index],value=>{values[index]=typeof value==='function'?value(values[index]):value;render();}];}};
 vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.includes('official-paper-catalog')?{officialPaperCatalog}:name.includes('official-papers.mjs')?papers:name.includes('AppIcons')?{ProductIcon:'icon'}:name.endsWith('.css')?{default:{}}:(()=>{throw Error(name)})()});
 function render(){at=0;tree=module.exports.default(props);}render();
 return{get nodes(){return nodes(tree);},get text(){return text(tree);},click(label){const button=nodes(tree).find(row=>row.type==='button'&&text(row)===label);assert.ok(button,label);button.props.onClick();},year(value){nodes(tree).find(row=>row.type==='select').props.onChange({target:{value}});},update(next){props={...props,...next};render();}};
}
test('Official links accept publisher HTTPS only and reject lookalikes, credentials and active schemes',()=>{
 for(const value of ['javascript:alert(1)','https://cambridgeinternational.org.evil.test/x','http://ielts.org/x','https://user:pass@ielts.org/x','https://evil.test/?url=https://ielts.org'])assert.equal(papers.officialResourceURL(value),null);
 assert.equal(papers.officialResourceURL('https://apcentral.collegeboard.org/courses'),'https://apcentral.collegeboard.org/courses');
});
test('Each native subject sees only its matching official resources and custom subjects receive no guessed map',()=>{
 for(const [type,key] of [['A-level','as-math'],['AP','calc-ab'],['AP','calc-bc'],['IELTS','ielts']]){
  const subjects=[...new Set(officialPaperCatalog.filter(row=>type==='A-level'?row.qualification==='a-level':type==='IELTS'?row.qualification==='ielts':row.qualification==='ap-calculus-'+key.slice(-2)).flatMap(row=>row.subjectKeys||[row.subjectKey]))];
  assert.ok(subjects.length);
  for(const subject of subjects){const rows=papers.papersForScope(officialPaperCatalog,{examType:type,subjectId:'focused-international-v1-subject-'+subject});assert.ok(rows.length);assert.ok(rows.every(row=>(row.subjectKeys||[row.subjectKey]).includes(subject)));}
 }
 assert.deepEqual(papers.papersForScope(officialPaperCatalog,{examType:'SAT'}),[]);
 assert.deepEqual(papers.papersForScope(officialPaperCatalog,{examType:'AP',subjectId:'custom-subject'}),[]);
});
test('A paper-wide link never pretends to be a mapped topic question',()=>{
 const catalog=[{id:'whole',qualification:'a-level',subjectKeys:['math'],unitKeys:[],url:'https://cambridgeinternational.org/whole'},{id:'topic',qualification:'a-level',subjectKeys:['math'],unitKeys:['algebra'],url:'https://cambridgeinternational.org/topic'}];
 const rows=papers.papersForScope(catalog,{examType:'A-level',subjectId:'focused-international-v1-subject-math',unitId:'focused-international-v1-unit-math-calculus'});
 assert.deepEqual(rows.map(row=>row.id),['whole']);
});
test('Native original practice is labelled separately from publisher material and arbitrary administrator questions',()=>{
 assert.equal(papers.practiceProvenance('focused-depth-v1-any'),'original');assert.equal(papers.practiceProvenance('focused-international-v1-question-1'),'original');assert.equal(papers.practiceProvenance('focused-mastery-v1-question-1'),'original');assert.equal(papers.practiceProvenance('official-copy'),'practice');
});
test('Actual official panel filters past papers, samples and years with paired safe answer links',()=>{
 const h=panel({examType:'AP',language:'en'});assert.equal(h.nodes.filter(row=>row.type==='article').length,6);
 h.year('2026');assert.equal(h.nodes.filter(row=>row.type==='article').length,2);h.click('Official samples');assert.match(h.text,/No official resources/);h.click('Clear filters');assert.equal(h.nodes.filter(row=>row.type==='article').length,6);
 const links=h.nodes.filter(row=>row.type==='a');assert.equal(links.length,12);assert.ok(links.every(row=>papers.officialResourceURL(row.props.href)&&row.props.rel==='noopener noreferrer'));
 h.update({examType:'IELTS'});h.click('Past papers');assert.equal(h.nodes.filter(row=>row.type==='article').length,0);h.click('Official samples');assert.equal(h.nodes.filter(row=>row.type==='article').length,4);
});
test('Official filters expose complete labels in all five interface languages',()=>{
 for(const language of ['en','uz','ru','ko','zh']){const h=panel({examType:'IELTS',language});assert.ok(h.text.length>400);assert.equal(h.nodes.filter(row=>row.type==='article').length,4);assert.ok(h.nodes.filter(row=>row.type==='button').every(row=>text(row).trim()));}
});
test('Explicit mathematics retains every source character and ordinary currency remains prose',()=>{
 const source=String.raw`Use \(x^2+1\), then \[\int_0^1 x\,dx=\frac12\]. Budget $5 and $10.`;
 const segments=splitStudyMath(source);assert.equal(segments.filter(row=>row.type==='math').length,2);assert.equal(segments.map(row=>row.raw||row.text).join(''),source);
 assert.deepEqual(splitStudyMath('Budget $5 and $10.').map(row=>row.type),['text']);
});
test('Math output contains accessible MathML and rejects unsafe commands, malformed syntax and oversized input',()=>{
 assert.match(renderStudyMath(String.raw`\frac{x^2}{2}`),/<math /);
 for(const expression of [String.raw`\href{javascript:alert(1)}{click}`,String.raw`\htmlClass{unsafe}{x}`]){const html=renderStudyMath(expression);assert.ok(html===null||!/<a\b|href\s*=|class="unsafe"/i.test(html));}
 assert.equal(renderStudyMath(String.raw`\frac{`),null);assert.equal(renderStudyMath('x'.repeat(4001)),null);assert.equal(renderStudyMath(''),null);
 const escaped=renderStudyMath(String.raw`\text{<script>alert(1)</script>}`);assert.ok(escaped&&!escaped.includes('<script>'));
});
