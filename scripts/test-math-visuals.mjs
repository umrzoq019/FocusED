import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { legacyMathToTex, normalizeStudyMath } from '../app/lib/study-math-normalize.mjs';
import { renderStudyMath, splitStudyMath, splitStudyMathText } from '../app/lib/study-math.mjs';
import * as visuals from '../app/lib/lesson-visuals.mjs';
import { parseLessonContent, lessonVisualSuggestions } from '../app/lib/lesson-reading.mjs';
import { createLessonReaderHost } from './lib/lesson-reader-test-host.mjs';

const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');
await swc.loadBindings();
const models=[
    {type:'fraction',title:'Fractions',numerator:3,denominator:4},
    {type:'linear-function',title:'Line and inverse',slope:2,intercept:1},
    {type:'right-triangle',title:'Trigonometry',angle:30},
    {type:'derivative',title:'A changing tangent',x:1},
    {type:'accumulation',title:'Approximate an area',upper:2,strips:4},
];
const fence=value=>'```visual\n'+JSON.stringify(value)+'\n```';

test('Legacy fractions, nested curved brackets, theta, powers and scientific notation retain their mathematical structure',()=>{
    assert.equal(legacyMathToTex('3/4'),'\\frac{3}{4}');
    assert.equal(legacyMathToTex('(x + 1)/(x - 1)'),'\\frac{x+1}{x-1}');
    assert.equal(legacyMathToTex('1/(2 + 3/4)'),'\\frac{1}{2+\\frac{3}{4}}');
    assert.equal(legacyMathToTex('x^(1/2)'),'x^{\\frac{1}{2}}');
    assert.equal(legacyMathToTex('theta = 30°'),'\\theta=30^{\\circ}');
    assert.equal(legacyMathToTex('x² + y² = z²'),'x^{2}+y^{2}=z^{2}');
    assert.equal(legacyMathToTex('1.2e-3 / 4'),'\\frac{1.2\\times10^{-3}}{4}');
    const html=renderStudyMath('(1 + 2/3)/(x² - 1)');
    assert.match(html,/<mfrac>/); assert.match(html,/<msup>/); assert.match(html,/<math /);
    assert.match(renderStudyMath('theta = 30°'),/θ/);
    const parentheses=renderStudyMath('2(1 + x/3)');
    assert.match(parentheses,/\\left\(/); assert.match(parentheses,/\\right\)/);
    assert.equal(normalizeStudyMath(String.raw`\text{theta (label)} + \frac{1}{2}`),String.raw`\text{theta (label)} + \frac{1}{2}`);
    assert.equal(normalizeStudyMath(String.raw`\operatorname{sin}(theta)`),String.raw`\operatorname{sin}(\theta)`);
});

test('Presentation inference protects prose, complete dates, prices, phones, URLs and code without changing source characters',()=>{
    for(const source of [
        'Costs $5 and $10. A word and/or a label.',
        'The course runs in 2022/2023 and starts on 5/11/2026 or 2026-11-05.',
        'Contact +998-90-123-45-67. I/O devices have N/A fields.',
        'Use https://example.org/a/b?formula=$x^2$ and www.example.org/x/2.',
        'Literal `x/2`, ``theta = $x^2$`` and a fenced example:\n```js\nconst formula = "$x^2$";\n```',
    ])assert.deepEqual(splitStudyMathText(source),[{type:'text',text:source}]);
    const source='A 3/4-litre bottle has theta = 30° printed beside it.';
    const parts=splitStudyMathText(source);
    assert.equal(parts[0].text,'A ');
    assert.equal(parts[1].text,'\\frac{3}{4}');
    assert.equal(parts.map(row=>row.raw||row.text).join(''),source);
    const legacy='Use x² = 4 and $x/2$.';
    assert.deepEqual(splitStudyMathText(legacy,{legacy:false}),splitStudyMath(legacy));
    assert.match(renderStudyMath(splitStudyMathText(String.raw`\(1/2/3\)`)[0].text),/<mfrac>/,'Explicit formulas are not mistaken for calendar dates.');
});

test('Unicode arithmetic stays in the body font; fractions, roots and Greek names are typeset',()=>{
    for(const plain of ['Kp = 60² ÷ 40 = 90 kPa.','Kc = 0.156² ÷ (0.020 × 0.020) = 60.8','Use x² = 4 here.'])
        assert.deepEqual(splitStudyMathText(plain),[{type:'text',text:plain}],plain);
    for(const [source,tex] of [['so 3/4 of it','\\frac{3}{4}'],['√(1.8 × 10⁻¹⁰) = 1.34','\\sqrt{1.8\\times 10^{-10}}=1.34'],['theta = 30°','\\theta=30^{\\circ}']])
        assert.equal(splitStudyMathText(source).find(row=>row.type==='math')?.text,tex,source);
});

test('Physics working stays in one typeface: subscripts, units, denominators and marks',()=>{
    const math=source=>splitStudyMathText(source).filter(row=>row.type==='math').map(row=>row.text);
    assert.deepEqual(math('C = ε₀A/d = 1.77 × 10⁻¹⁰ F.'),['C=\\frac{ε_{0}\\,A}{d}=1.77\\times 10^{-10}\\,\\mathrm{F}']);
    assert.deepEqual(math('V = Q/4πε₀r = 450 V [1]'),['V=\\frac{Q}{4\\,π\\,ε_{0}\\,r}=450\\,\\mathrm{V}']);
    assert.ok(splitStudyMathText('V = Q/4πε₀r = 450 V [1]').at(-1).text.includes('[1]'),'Mark brackets remain text.');
    assert.deepEqual(math('V₀ = √2 × V_rms = 325 V.'),['V_{0}=\\sqrt{2}\\times V_{\\mathrm{rms}}=325\\,\\mathrm{V}']);
    assert.deepEqual(math('v = 0.0346/2 = 0.0173 m s⁻¹'),['v=\\frac{0.0346}{2}=0.0173\\,\\mathrm{m\\,s^{-1}}']);
    assert.deepEqual(math('a = F_net/m = 4 m/s²'),['a=\\frac{F_{\\mathrm{net}}}{m}=4\\,\\mathrm{m/s^{2}}']);
    assert.deepEqual(splitStudyMathText('2H₂ + O₂ → 2H₂O'),[{type:'text',text:'2H₂ + O₂ → 2H₂O'}],'Chemical equations stay text.');
});

test('Invalid or hostile mathematics remains escaped and bounded after normalization',()=>{
    assert.equal(legacyMathToTex('1/(x + )'),null);
    assert.equal(legacyMathToTex('('.repeat(30)+'x'+')'.repeat(30)),null);
    assert.equal(renderStudyMath('x'.repeat(4001)),null);
    for(const value of [String.raw`\href{javascript:alert(1)}{x}`,String.raw`\htmlClass{untrusted}{x}`,String.raw`\includegraphics{https://example.org/a.png}`,String.raw`\def\a{\a}\a`]){
        const rendered=renderStudyMath(value)||'';
        assert.doesNotMatch(rendered,/<a\b|<img\b|class="untrusted"|href\s*=\s*["']javascript:/i);
    }
});

test('Only closed validated visual blocks become models and every original source slice is retained',()=>{
    for(const model of models){
        const source='Original introduction.\n\n'+fence(model)+'\n\nOriginal conclusion.';
        const document=parseLessonContent(source);
        assert.deepEqual(document.blocks.map(row=>row.type),['paragraph','visual','paragraph']);
        assert.equal(document.blocks[1].visual.type,model.type);
        assert.equal(document.source,source);
        for(const block of document.blocks)assert.equal(block.raw,source.slice(block.sourceStart,block.sourceEnd));
        assert.equal(parseLessonContent('```visual\n'+JSON.stringify(model)).blocks[0].type,'code');
    }
    for(const model of [{...models[0],denominator:0},{...models[0],numerator:30},{...models[1],slope:Infinity},{...models[2],angle:90},{...models[3],x:4},{...models[4],strips:1},{type:'script',title:'Bad',html:'<script>x</script>'}]){
        assert.equal(visuals.parseLessonVisual(JSON.stringify(model)),null);
        assert.equal(parseLessonContent(fence(model)).blocks[0].type,'code');
    }
});

test('Supplementary models follow the lesson title or headings, remain bounded and never replace explicit authored visuals',()=>{
    const rows=lessonVisualSuggestions(parseLessonContent('## Differentiation\nFind the gradient of a tangent.'),'AP Calculus');
    assert.equal(rows[0].type,'derivative');
    assert.match(rows[0].caption,/supplementary/i);
    assert.deepEqual(lessonVisualSuggestions(parseLessonContent('## History\nA paragraph mentioning fractions in its prose.')),[]);
    assert.equal(lessonVisualSuggestions(parseLessonContent('## Fractions and linear equations\n\n'+fence(models[0]))).length,0);
    assert.ok(lessonVisualSuggestions(parseLessonContent('## Fractions\n## Linear functions\n## Differentiation\n## Integration')).length<=2);
});

test('Interactive model calculations agree with independent geometric and calculus checks',()=>{
    assert.deepEqual(visuals.linearVisualValues(1.5,-2,[-2,0,2]),[{x:-2,y:-5},{x:0,y:-2},{x:2,y:1}]);
    const triangle=visuals.triangleVisualValues(30);
    assert.ok(Math.abs(triangle.opposite-2.5)<1e-12);
    assert.ok(Math.abs(triangle.adjacent-Math.sqrt(18.75))<1e-12);
    assert.ok(Math.abs(triangle.opposite**2+triangle.adjacent**2-25)<1e-12);
    const tangent=visuals.derivativeVisualValues(-2);
    assert.equal(tangent.y,4);assert.equal(tangent.slope,-4);assert.equal(tangent.tangent(-2),4);
    const coarse=visuals.accumulationVisualValues(3,3),fine=visuals.accumulationVisualValues(3,12);
    assert.equal(coarse.exact,4.5);assert.equal(coarse.estimate,6);
    assert.ok(fine.estimate>fine.exact&&fine.estimate<coarse.estimate);
});

async function visualModule(react){
    const module={exports:{}},jsx=(type,props)=>({type,props});
    const {code}=await swc.transform(readFileSync('app/components/LessonVisual.js','utf8'),{filename:'LessonVisual.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('lesson-visuals.mjs')?visuals:name.endsWith('StudyMath')?{Formula:({text})=>text}:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    return module.exports.default;
}

test('Actual model controls change mathematical outputs and reset to the authored initial example',async()=>{
    const hooks=[];let cursor=0,tree;
    const react={useId:()=>':visual:',useState:initial=>{const at=cursor++;if(!(at in hooks))hooks[at]=initial;return[hooks[at],next=>{hooks[at]=typeof next==='function'?next(hooks[at]):next;}];}};
    const Component=await visualModule(react);
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?(node.props?.text??text(node.props?.children)):String(node);
    const render=()=>{cursor=0;tree=Component({visual:models[0],language:'uz'});};
    render();assert.equal(nodes(tree).filter(node=>node.type==='input'&&node.props.type==='range').length,2);
    for(const range of nodes(tree).filter(node=>node.type==='input'&&node.props.type==='range')) {
        assert.equal(nodes(tree).filter(node=>node.type==='label'&&node.props.htmlFor===range.props.id).length,1,'Each range must have its own explicit label; an earlier output must not capture the association.');
    }
    const numerator=()=>nodes(tree).find(node=>node.type==='input'&&node.props.id.endsWith('-numerator'));
    numerator().props.onChange({target:{value:'2'}});render();assert.ok(text(tree).includes('\\frac{2}{4}=0.5'));
    const denominator=()=>nodes(tree).find(node=>node.type==='input'&&node.props.id.endsWith('-denominator'));
    denominator().props.onChange({target:{value:'1'}});render();assert.equal(numerator().props.max,2);assert.ok(text(tree).includes('\\frac{2}{1}'));
    nodes(tree).find(node=>node.type==='button').props.onClick();render();assert.equal(numerator().props.value,3);assert.equal(denominator().props.value,4);
    assert.ok(text(tree).includes('Surat')&&text(tree).includes('Maxraj'));
});

test('Actual visual components render semantic SVG and MathML while escaping authored labels',async()=>{
    const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
    async function load(name,math){
        const module={exports:{}};
        const {code}=await swc.transform(readFileSync('app/components/'+name+'.js','utf8'),{filename:name+'.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
        vm.runInNewContext(code,{module,exports:module.exports,require:source=>source.endsWith('study-math.mjs')?{renderStudyMath,splitStudyMathText}:source.endsWith('lesson-visuals.mjs')?visuals:source.endsWith('/StudyMath')||source==='./StudyMath'?math:source.endsWith('.css')&&!source.endsWith('.module.css')?{}:source.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(source)});
        return module.exports;
    }
    const math=await load('StudyMath'),component=(await load('LessonVisual',math)).default;
    for(const model of models){
        const html=renderToStaticMarkup(React.createElement(component,{visual:{...model,title:'<img src=x onerror=alert(1)>'},language:'uz'}));
        assert.match(html,/<svg[^>]*role="img"/);assert.match(html,/<math /);assert.match(html,/type="range"/);
        assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
        // The literal label may contain the word "onerror"; only actual markup
        // could turn it into an event handler. React escapes the complete label.
        assert.doesNotMatch(html,/<img\b|<script\b/);
    }
});

test('Visual mode keeps original teaching and model state across reading modes but isolates changed lessons/accounts',async()=>{
    const content='## A complete lesson\nOriginal explanation retained.\n\n'+fence(models[0])+'\n\n## Conclusion\nOriginal conclusion retained.';
    const host=await createLessonReaderHost({content,title:'A fractions lesson',sessionKey:'actor-a'});
    assert.ok(host.text().includes('Original explanation retained.')&&host.text().includes('Original conclusion retained.'));
    const numerator=()=>host.nodes().find(node=>node.type==='input'&&node.props.id?.endsWith('-numerator'));
    numerator().props.onChange({target:{value:'1'}});await host.flush();
    const visualButton=()=>host.nodes().find(node=>node.type==='button'&&host.text(node).startsWith('Visual explanation'));
    visualButton().props.onClick();await host.flush();
    assert.equal(numerator().props.value,1);assert.ok(!host.text().includes('Original explanation retained.'));
    host.button('Full lesson').props.onClick();await host.flush();
    assert.equal(numerator().props.value,1);assert.ok(host.text().includes('Original explanation retained.'));
    await host.setProps({sessionKey:'actor-b'});assert.equal(numerator().props.value,3);
    await host.setProps({content:content.replace('"numerator":3','"numerator":2')});assert.equal(numerator().props.value,2);
});
