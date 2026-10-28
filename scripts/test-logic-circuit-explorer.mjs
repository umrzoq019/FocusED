import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { parseLessonDiagram } from '../app/lib/lesson-diagrams.mjs';
import { evaluateLogicCircuit, logicTruthTable } from '../app/lib/logic-circuit.mjs';

const circuit=(kind,inputs=['A','B'])=>({type:'logic',title:'Test circuit',inputs,gates:[{id:'G1',kind,sources:kind==='NOT'?['A']:inputs}],output:'G1'});

test('All six gate kinds match independently calculated truth tables',()=>{
    const expected={AND:[0,0,0,1],OR:[0,1,1,1],NAND:[1,1,1,0],NOR:[1,0,0,0],XOR:[0,1,1,0]};
    for(const [kind,values] of Object.entries(expected)) assert.deepEqual(logicTruthTable(circuit(kind)).map(row=>row.output),values,kind);
    assert.deepEqual(logicTruthTable(circuit('NOT',['A'])).map(row=>row.output),[1,0]);
});

test('Multi-stage circuits expose each gate and compute every input combination correctly',()=>{
    const definition={type:'logic',title:'Override',inputs:['C','P','E'],gates:[{id:'G1',kind:'AND',sources:['C','P']},{id:'G2',kind:'OR',sources:['G1','E']}],output:'G2'};
    const diagram=parseLessonDiagram(JSON.stringify(definition));
    assert.deepEqual(logicTruthTable(diagram).map(row=>row.output),[0,1,0,1,0,1,1,1]);
    const values=evaluateLogicCircuit(diagram,{C:1,P:1,E:0});assert.equal(values.G1,1);assert.equal(values.G2,1);
    assert.throws(()=>evaluateLogicCircuit(diagram,{C:1,P:2,E:0}),/0 or 1/);
    assert.equal(parseLessonDiagram(JSON.stringify({...definition,gates:[{id:'G1',kind:'AND',sources:['C','G2']},definition.gates[1]]})),null);
});

test('Authored diagrams support no more than sixteen combinations',()=>{
    const definition={type:'logic',title:'Four inputs',inputs:['A','B','C','D'],gates:[{id:'G1',kind:'AND',sources:['A','B']},{id:'G2',kind:'OR',sources:['C','D']},{id:'G3',kind:'XOR',sources:['G1','G2']}],output:'G3'};
    assert.equal(logicTruthTable(parseLessonDiagram(JSON.stringify(definition))).length,16);
    assert.equal(parseLessonDiagram(JSON.stringify({...definition,inputs:['A','B','C','D','E']})),null);
});

test('Learners can toggle inputs, inspect live results and see a labelled truth table',async()=>{
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const {code}=await swc.transform(readFileSync(new URL('../app/components/LogicCircuitExplorer.js',import.meta.url),'utf8'),{filename:'LogicCircuitExplorer.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    const hooks=[];let hookIndex=0,tree;
    const react={useId:()=>':test:',useState:initial=>{const index=hookIndex++;if(!(index in hooks))hooks[index]=typeof initial==='function'?initial():initial;return[hooks[index],value=>{hooks[index]=typeof value==='function'?value(hooks[index]):value;}];}};
    const jsx=(type,props)=>({type,props}),module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('logic-circuit.mjs')?{evaluateLogicCircuit,logicTruthTable}:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?text(node.props?.children):String(node);
    const render=()=>{hookIndex=0;tree=module.exports.default({diagram:circuit('AND'),language:'en'});};
    const buttons=()=>nodes(tree).filter(node=>node.type==='button');
    render();assert.equal(buttons().length,2);assert.equal(buttons()[0].props['aria-pressed'],false);assert.equal(buttons()[0].props['aria-label'],'Input A');assert.ok(text(tree).includes('Y = 0'));
    buttons()[0].props.onClick();render();assert.equal(buttons()[0].props['aria-pressed'],true);assert.equal(buttons()[0].props['aria-label'],'Input A');assert.ok(text(tree).includes('Y = 0'));
    buttons()[1].props.onClick();render();assert.ok(text(tree).includes('Y = 1'));
    assert.ok(nodes(tree).some(node=>node.props?.role==='status'));assert.ok(nodes(tree).some(node=>node.type==='summary'&&text(node)==='Show truth table'));
    assert.equal(nodes(tree).filter(node=>node.type==='caption').length,2);
});
