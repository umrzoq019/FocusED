import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { parseLessonActivity } from '../app/lib/lesson-activity.mjs';
import { parseLessonContent } from '../app/lib/lesson-reading.mjs';

const authored={type:'mcq',title:'Check the calculation',question:'What is 2 + 2?',options:['3','4','5'],correctIndex:1,explanation:'2 + 2 = 4.'};
const fenced=value=>'```activity\n'+value+'\n```';

test('Only closed, valid authored activities become interactive and retain their complete source',()=>{
    const source='An introduction.\n\n'+fenced(JSON.stringify(authored))+'\n\nTeaching continues.';
    const parsed=parseLessonContent(source);
    assert.deepEqual(parsed.blocks.map(block=>block.type),['paragraph','activity','paragraph']);
    assert.deepEqual(parsed.blocks[1].activity,authored);
    for(const block of parsed.blocks) assert.equal(block.raw,parsed.source.slice(block.sourceStart,block.sourceEnd));
    assert.equal(parseLessonContent('```activity\n'+JSON.stringify(authored)).blocks[0].type,'code');
});

test('Malformed and ambiguous activities remain visible as code instead of making up answers',()=>{
    for(const invalid of [
        '{"type":"mcq"',
        JSON.stringify({...authored,correctIndex:3}),
        JSON.stringify({...authored,correctIndex:'1'}),
        JSON.stringify({...authored,options:['4',' 4 ']}),
        JSON.stringify({...authored,explanation:''}),
        JSON.stringify({...authored,type:'essay'}),
        JSON.stringify({...authored,options:Array(6).fill('option')}),
    ]) {
        assert.equal(parseLessonActivity(invalid),null);
        const block=parseLessonContent(fenced(invalid)).blocks[0];
        assert.equal(block.type,'code'); assert.equal(block.text,invalid);
    }
});

test('The rendered activity offers an accessible choice without exposing the answer before submission',async()=>{
    const require=createRequire(import.meta.url), swc=require('next/dist/build/swc');
    await swc.loadBindings();
    const transformed=await swc.transform(readFileSync(new URL('../app/components/LessonActivity.js',import.meta.url),'utf8'),{
        filename:'LessonActivity.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'},
    });
    const module={exports:{}}, styles=new Proxy({},{get:(_,key)=>String(key)});
    const customRequire=name=>name.endsWith('lesson-activity.module.css')?{__esModule:true,default:styles}:require(name);
    vm.runInNewContext(transformed.code,{module,exports:module.exports,require:customRequire});
    const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
    const html=renderToStaticMarkup(React.createElement(module.exports.default,{activity:authored,language:'en',Inline:({text})=>text}));
    assert.match(html,/<fieldset/); assert.match(html,/<legend>What is 2 \+ 2\?<\/legend>/);
    assert.equal((html.match(/type="radio"/g)||[]).length,3);
    assert.match(html,/disabled=""[^>]*>Check answer/);
    assert.ok(!html.includes(authored.explanation));
});

test('A learner can check an incorrect or correct choice, read feedback and retry',async()=>{
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const {code}=await swc.transform(readFileSync(new URL('../app/components/LessonActivity.js',import.meta.url),'utf8'),{
        filename:'LessonActivity.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'},
    });
    const hooks=[];let index=0,tree;
    const react={useId:()=>':activity:',useState:initial=>{const at=index++;if(!(at in hooks))hooks[at]=initial;return[hooks[at],value=>{hooks[at]=typeof value==='function'?value(hooks[at]):value;}];}};
    const jsx=(type,props)=>({type,props}),module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?(node.props?.text??text(node.props?.children)):String(node);
    const render=()=>{index=0;tree=module.exports.default({activity:authored,language:'en',Inline:()=>null});};
    const button=label=>nodes(tree).find(node=>node.type==='button'&&text(node)===label);
    const radio=i=>nodes(tree).filter(node=>node.type==='input')[i];
    render();assert.equal(button('Check answer').props.disabled,true);
    radio(0).props.onChange();render();assert.equal(button('Check answer').props.disabled,false);
    button('Check answer').props.onClick();render();assert.ok(text(tree).includes('Not quite'));assert.ok(text(tree).includes(authored.explanation));assert.ok(radio(0).props.disabled);
    button('Try again').props.onClick();render();assert.equal(radio(0).props.checked,false);assert.equal(button('Check answer').props.disabled,true);
    radio(1).props.onChange();render();button('Check answer').props.onClick();render();assert.ok(text(tree).includes('Correct'));assert.ok(text(tree).includes(authored.explanation));
});
