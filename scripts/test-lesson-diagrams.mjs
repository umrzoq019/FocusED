import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as diagrams from '../app/lib/lesson-diagrams.mjs';
import * as charts from '../app/lib/ielts-task-one-chart.mjs';
const { parseLessonDiagram,logicCircuitLayout } = diagrams;
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';

const flow = { type:'flow', title:'Fetch, decode, execute', steps:[{label:'Fetch',detail:'Read the instruction addressed by the PC.'},{label:'Decode'},{label:'Execute'}],caption:'Repeat for the next instruction.' };
const circuit={type:'logic',title:'Invert an AND result',inputs:['A','B'],gates:[{id:'G1',kind:'AND',sources:['A','B']},{id:'G2',kind:'NOT',sources:['G1']}],output:'G2',caption:'Y = NOT(A AND B).'};
test('Teaching figures preserve source offsets and invalid figures remain readable code',()=>{
    const source='Before.\n\n```diagram\n'+JSON.stringify(flow)+'\n```\n\nAfter.';
    const document=parseLessonContent(source), block=document.blocks[1];
    assert.equal(block.type,'diagram'); assert.deepEqual(block.diagram,parseLessonDiagram(JSON.stringify(flow)));
    assert.equal(block.raw,source.slice(block.sourceStart,block.sourceEnd));
    assert.equal(document.blocks[2].text,'After.');
    for(const text of ['<svg onload="alert(1)"/>','{"type":"html","title":"Unsafe","html":"<script>x</script>"}','{}']) {
        const fallback=parseLessonContent('```diagram\n'+text+'\n```').blocks[0];
        assert.equal(fallback.type,'code'); assert.equal(fallback.text,text);
    }
});
test('Diagram input is bounded and only documented text fields survive',()=>{
    for(const value of [null,'x'.repeat(12001),'null','[]',JSON.stringify({...flow,steps:[]}),JSON.stringify({...flow,steps:Array(9).fill({label:'One'})}),JSON.stringify({...flow,steps:[{label:'x'.repeat(101)},{label:'Two'}]}),JSON.stringify({type:'bits',title:'Binary',groups:[{label:'A',bits:'0012'}]}),JSON.stringify({type:'bits',title:'Binary',groups:[{label:'A',bits:'1'.repeat(33)}]})]) assert.equal(parseLessonDiagram(value),null);
    const parsed=parseLessonDiagram(JSON.stringify({...flow,html:'<script>x</script>',steps:flow.steps.map(step=>({...step,href:'javascript:x'}))}));
    assert.ok(!JSON.stringify(parsed).includes('script')&&!JSON.stringify(parsed).includes('href'));
    assert.equal(parseLessonDiagram(JSON.stringify({type:'bits',title:'A byte',groups:[{label:'Two’s complement',bits:'11111011'}]})).groups[0].bits,'11111011');
});
test('Actual figures escape labels, expose ordered steps and include accessible binary transcripts',async()=>{
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const chartModule={exports:{}};
    const chartCode=await swc.transform(readFileSync(new URL('../app/components/IeltsTaskOneChart.js',import.meta.url),'utf8'),{filename:'IeltsTaskOneChart.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    vm.runInNewContext(chartCode.code,{module:chartModule,exports:chartModule.exports,require:name=>name.endsWith('ielts-task-one-chart.mjs')?charts:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const {code}=await swc.transform(readFileSync(new URL('../app/components/LessonDiagram.js',import.meta.url),'utf8'),{filename:'LessonDiagram.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name.endsWith('LogicCircuitExplorer')?{__esModule:true,default:()=>null}:name.endsWith('IeltsTaskOneChart')?chartModule.exports:name.endsWith('lesson-diagrams.mjs')?diagrams:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
    const render=diagram=>renderToStaticMarkup(React.createElement(module.exports.default,{diagram}));
    const html=render({...flow,title:'<script>alert(1)</script>'});
    assert.ok(html.includes('<ol')&&html.includes('Fetch')&&html.includes('Read the instruction'));
    assert.ok(html.includes('&lt;script&gt;')&&!html.includes('<script>'));
    const bits=render(parseLessonDiagram(JSON.stringify({type:'bits',title:'Signed byte',groups:[{label:'Value −5',bits:'11111011'}]})));
    assert.ok(bits.includes('aria-label="Value −5: 1 1 1 1 1 0 1 1"')&&bits.includes('<code>11111011</code>'));
    assert.equal((bits.match(/data-value=/g)||[]).length,8);
    const logic=render(parseLessonDiagram(JSON.stringify(circuit)));
    assert.ok(logic.includes('G1 = AND(A, B)')&&logic.includes('G2 = NOT(G1)')&&logic.includes('Y = G2'));
    assert.ok(logic.includes('<svg')&&logic.includes('<circle')&&logic.includes('role="region"'));
    assert.ok(!logic.includes('href=')&&!logic.includes('<script'));
});

test('Circuits accept only bounded acyclic gate connections with the correct input count',()=>{
    const parsed=parseLessonDiagram(JSON.stringify(circuit));assert.deepEqual(parsed,circuit);
    const layout=logicCircuitLayout(parsed);
    assert.ok(layout.positions.get('A').x<layout.positions.get('G1').x&&layout.positions.get('G1').x<layout.positions.get('G2').x);
    for(const value of [
        {...circuit,inputs:['A','A']},
        {...circuit,gates:[{id:'G1',kind:'AND',sources:['G1','B']}]},
        {...circuit,gates:[{id:'G1',kind:'AND',sources:['G2','B']},...circuit.gates.slice(1)]},
        {...circuit,gates:[{id:'A',kind:'NOT',sources:['B']}]},
        {...circuit,gates:[{id:'G1',kind:'NOT',sources:['A','B']}]},
        {...circuit,gates:[{id:'G1',kind:'HTML',sources:['A','B']}]},
        {...circuit,output:'A'},
        {...circuit,inputs:['<script>','B']},
        {...circuit,gates:Array(9).fill(circuit.gates[0])},
    ])assert.equal(parseLessonDiagram(JSON.stringify(value)),null);
});
