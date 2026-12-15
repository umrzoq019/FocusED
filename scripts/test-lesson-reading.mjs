import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { AP_SUBJECTS } from '../content/ap-curriculum.mjs';
import { CAMBRIDGE_SUBJECTS } from '../content/cambridge-curriculum.mjs';
import { SAT_IELTS_SUBJECTS } from '../content/sat-ielts-curriculum.mjs';
import * as lessonReading from '../app/lib/lesson-reading.mjs';
import { renderStudyMath, splitStudyMath } from '../app/lib/study-math.mjs';
import { buildDepthTables } from './lib/focused-practice-import.mjs';
import { createLessonReaderHost } from './lib/lesson-reader-test-host.mjs';
import { IELTS_TASK_ONE_VISUAL_WORKSHOPS } from '../content/ielts-task-one-visuals.mjs';
const { lessonInlineSegments, lessonSelfChecks, lessonWorkedExamples, lessonRecallCards, lessonGuidedSections, parseLessonContent } = lessonReading;

test('Authored numbered practice is available for recall, with its answers concealed in the reading view', () => {
    const further = CAMBRIDGE_SUBJECTS.find(subject => subject.key === 'cambridge-9231-further-mathematics');
    assert.equal(further.units.length, 24);
    for (const unit of further.units) {
        const document = parseLessonContent(unit.lessons[0].body);
        const cards = lessonRecallCards(document);
        assert.equal(cards.length, 4, unit.key);
        assert.equal(document.blocks.filter(block => block.practiceAnswer).length, 4, unit.key);
        assert.ok(cards.every(card => card.question && card.answer));
    }
    for (const subject of CAMBRIDGE_SUBJECTS.filter(row => /9709|0580|9618/.test(row.name))) {
        for (const lesson of subject.units.flatMap(unit => unit.lessons)) {
            const document = parseLessonContent(lesson.body);
            const matching = document.blocks.filter(block => block.practiceAnswer);
            assert.ok(matching.length > 0, subject.key + '/' + lesson.key);
            assert.ok(matching.every(block => block.kind === 'answer' && block.text));
        }
    }
    const unrelated = parseLessonContent('## Worked example\n1. First step\n\nAnswer: This explanation belongs to the worked example.');
    assert.equal(unrelated.blocks.find(block => block.kind === 'answer').practiceAnswer, undefined);
    assert.equal(lessonRecallCards(unrelated).length, 0);
});

test('Guided reading keeps every original block in order, including large and headingless material', () => {
    const activity=JSON.stringify({type:'mcq',question:'Which?',options:['A','B'],correctIndex:0,explanation:'A is correct.'});
    const long='A'.repeat(2300);
    const source=`Opening without a heading.\n\n## First section\n${long}\n\n\`\`\`activity\n${activity}\n\`\`\`\n\n## Second section\nFinal explanation.`;
    const document=parseLessonContent(source),sections=lessonGuidedSections(document);
    assert.deepEqual(sections.flat(),document.blocks);
    assert.ok(sections.length>=3);
    assert.equal(sections.find(section=>section.some(block=>block.text===long))[0].text,'First section');
    assert.equal(sections.flat().find(block=>block.type==='activity').activity.question,'Which?');
    assert.deepEqual(lessonGuidedSections(parseLessonContent('Headingless explanation.')).map(section=>section.length),[1]);
    assert.deepEqual(lessonGuidedSections(parseLessonContent('')),[]);
});

test('Actual IELTS visual workshops open with substantive teaching rather than a title-only guided part', () => {
    for (const workshop of IELTS_TASK_ONE_VISUAL_WORKSHOPS) {
        const document = parseLessonContent(workshop.body), sections = lessonGuidedSections(document);
        assert.ok(sections.length > 1, workshop.title);
        assert.ok(sections[0].some(block => block.type !== 'heading'), workshop.title);
        assert.ok(sections.every(section => section.some(block => block.type !== 'heading')), workshop.title);
        assert.deepEqual(sections.flat(), document.blocks, 'All original blocks, source offsets and anchors retain their order');
        assert.ok(sections.flat().some(block => block.type === 'diagram'), 'The chart remains in its original section');
    }
    const document = parseLessonContent('# Title\n\n## First explanation\n' + 'A'.repeat(1100) + '\n\n' + 'B'.repeat(1100) + '\n\n## Next explanation\nFinal body.');
    const sections = lessonGuidedSections(document);
    assert.equal(sections[0][0].text, 'Title'); assert.equal(sections[0][1].text, 'First explanation');
    assert.ok(sections.every(section => section.reduce((sum, block) => sum + block.raw.length, 0) <= 2200));
    assert.deepEqual(sections.flat(), document.blocks);
});

test('Guided mode navigates the authored parts and resets for content or account changes', async () => {
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const {code}=await swc.transform(readFileSync(new URL('../app/components/LessonReader.js',import.meta.url),'utf8'),{filename:'LessonReader.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
    let props={content:'## First\nFirst text.\n\n## Second\nSecond text.',title:'Guided fixture',sessionKey:'actor-a'},index=0,tree,scheduled=false;
    const hooks=[],effects=[],jsx=(type,props)=>({type,props});
    const schedule=()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={useMemo:fn=>fn(),useId:()=>':test:',useRef:initial=>hooks[index++]??={current:initial},useState:initial=>{const at=index++;hooks[at]??={value:initial};return[hooks[at].value,next=>{hooks[at].value=typeof next==='function'?next(hooks[at].value):next;schedule();}];},useEffect:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){hooks[at]={deps};effects.push(fn);}}};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('LanguageContext')?{useLanguage:()=>({language:'en'})}:name.endsWith('lesson-reading.mjs')?lessonReading:name.endsWith('AppIcons')?{ProductIcon:()=>null}:name.endsWith('StudyMath')?{__esModule:true,default:()=>null}:name.endsWith('LessonDiagram')||name.endsWith('LessonActivity')||name.endsWith('LessonVisual')?{__esModule:true,default:()=>null}:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null||typeof node==='boolean'?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?(node.props?.text??text(node.props?.children)):String(node);
    function render(){index=0;tree=module.exports.default(props);for(const effect of effects.splice(0))effect();}
    const button=label=>{const row=nodes(tree).find(node=>node.type==='button'&&text(node)===label);assert.ok(row,'Missing '+label);return row;};
    const flush=async()=>{for(let i=0;i<5;i++)await new Promise(done=>setTimeout(done,0));};
    render();await flush();button('Guided').props.onClick();await flush();
    assert.ok(text(tree).includes('Part 1 of 2'));assert.equal(button('Previous part').props.disabled,true);
    button('Next part').props.onClick();await flush();assert.ok(text(tree).includes('Part 2 of 2'));assert.equal(button('Next part').props.disabled,true);
    button('Previous part').props.onClick();await flush();assert.ok(text(tree).includes('Part 1 of 2'));
    button('Next part').props.onClick();await flush();props={...props,sessionKey:'actor-b'};render();await flush();button('Guided').props.onClick();await flush();assert.ok(text(tree).includes('Part 1 of 2'));
    button('Next part').props.onClick();await flush();props={...props,content:'## Changed\nNew text.\n\n## End\nFinal text.'};render();await flush();button('Guided').props.onClick();await flush();assert.ok(text(tree).includes('Part 1 of 2'));
    for(const [language,copy] of Object.entries(module.exports.LESSON_GUIDED_COPY))assert.ok(Object.values(copy).every(value=>typeof value==='string'&&value.trim()),language);
});

test('All published teaching lessons retain every authored source character in order', () => {
    let lessons = 0;
    for (const subject of [...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS]) {
        for (const unit of subject.units) for (const lesson of unit.lessons) {
            const document = parseLessonContent(lesson.body); let cursor = 0;
            assert.ok(document.blocks.length > 1, subject.key + '/' + unit.key);
            for (const block of document.blocks) {
                assert.match(document.source.slice(cursor, block.sourceStart), /^\s*$/, 'Only spacing may exist outside rendered blocks.');
                assert.equal(block.raw, document.source.slice(block.sourceStart, block.sourceEnd));
                assert.ok(block.sourceEnd > block.sourceStart);
                cursor = block.sourceEnd;
            }
            assert.match(document.source.slice(cursor), /^\s*$/);
            assert.equal(new Set(document.outline.map(row => row.anchor)).size, document.outline.length);
            lessons += 1;
        }
    }
    assert.ok(lessons >= 121);
});

test('The pictured Computer Science A lesson separates examples, mistakes and all five answered checks', () => {
    const lesson = AP_SUBJECTS.find(row => row.key === 'computer-science-a').units[0].lessons[0];
    const document = parseLessonContent(lesson.body);
    assert.equal(document.blocks[0].type, 'paragraph');
    assert.ok(document.outline.some(row => row.label === 'Worked example 1'));
    assert.ok(document.outline.some(row => row.kind === 'warning'));
    const check = document.blocks.find(row => row.kind === 'check');
    assert.equal(lessonSelfChecks(check.text).length, 5);
    assert.ok(document.readingMinutes >= 3);
});

test('An actual standalone Java class keeps indentation and comments without swallowing later teaching', () => {
    const source = 'Worked example 1: inspect the class.\n\npublic class Example {\n    String bracket="}"; // {\n    /* { } */\n    public int value() { return 3; }\n}\n\nThis paragraph is teaching, not code.';
    const blocks = parseLessonContent(source).blocks;
    assert.equal(blocks[1].type, 'code');
    assert.equal(blocks[1].language, 'java');
    assert.ok(blocks[1].text.includes('    String bracket="}"; // {'));
    assert.equal(blocks[2].type, 'paragraph');
    assert.equal(blocks[2].text, 'This paragraph is teaching, not code.');
    assert.equal(parseLessonContent('A declaration such as int attempts=3 creates an integer variable; attempts=attempts+1 updates its value.').blocks[0].type, 'paragraph');
});

test('Numbered section headings stay distinct from ordered questions, equations and answer paragraphs', () => {
    const document = parseLessonContent('1. Preserve equality\nAn equation keeps both sides equal.\n\n1. What is 2 + 3?\nAnswer: 5.\n\n1. x = 3\n2. y = 7');
    assert.equal(document.blocks[0].type, 'heading');
    assert.equal(document.blocks[2].type, 'list');
    assert.equal(document.blocks[3].type, 'callout');
    assert.equal(document.blocks[3].kind, 'answer');
    assert.equal(document.blocks[4].type, 'list');
    assert.deepEqual(document.blocks[4].items.map(row => row.text), ['x = 3', 'y = 7']);
});

test('Legacy Markdown retains ordered material, emphasis, nested bullet text, tables and fenced code', () => {
    const source = '# SI base units\n- **Mass**: kg\n  - A derived example\n\n| Quantity | Unit |\n| --- | --- |\n| Length | m |\n| A \\| B | C |\n\n```java\nint value = 3;\n```';
    const document = parseLessonContent(source);
    assert.deepEqual(document.blocks.map(row => row.type), ['heading', 'list', 'table', 'code']);
    assert.equal(document.blocks[1].items[1].indent, 2);
    assert.deepEqual(document.blocks[2].headers, ['Quantity', 'Unit']);
    assert.deepEqual(document.blocks[2].rows[1], ['A | B', 'C']);
    assert.equal(document.blocks[3].text, 'int value = 3;');
    assert.deepEqual(lessonInlineSegments(document.blocks[1].items[0].text), [{type:'strong',text:'Mass'},{type:'text',text:': kg'}]);
});

test('HTML and dangerous links remain literal text, while documented ordinary links are separate safe tokens', () => {
    const payload = '<script>alert(1)</script> [run](javascript:alert(1)) ![image](https://example.com/image.png)';
    assert.equal(parseLessonContent(payload).blocks[0].text, payload);
    assert.ok(lessonInlineSegments('[run](javascript:alert(1))').every(row => row.type === 'text'));
    assert.ok(lessonInlineSegments('[credentials](https://user:secret@example.com)').every(row => row.type === 'text'));
    assert.deepEqual(lessonInlineSegments('[Official course](https://example.com/course)'), [{type:'link',text:'Official course',href:'https://example.com/course'}]);
    assert.deepEqual(lessonInlineSegments('`<script>alert(1)</script>`'), [{type:'code',text:'<script>alert(1)</script>'}]);
});

test('Only complete consecutive answered self-checks use answer disclosure', () => {
    const text = '(1) What is 2 + 3? Answer: 5. (2) What is 4 × 2? Answer: 8.';
    assert.deepEqual(lessonSelfChecks(text), [{marker:'(1)',question:'What is 2 + 3?',answer:'5.'},{marker:'(2)',question:'What is 4 × 2?',answer:'8.'}]);
    assert.equal(lessonSelfChecks('(1) Question without an answer. (2) Another question. Answer: yes.'), null);
    assert.equal(lessonSelfChecks('(1) First. Answer: yes. (3) Third. Answer: no.'), null);
    assert.equal(lessonSelfChecks('Use coordinates (1) and (2) to explain the result.'), null);
});

test('Empty and legacy plain text have no invented headings and source line endings remain inspectable', () => {
    assert.deepEqual(parseLessonContent(null).blocks, []);
    const document = parseLessonContent('An introduction.\r\n\r\nAnother sentence.');
    assert.deepEqual(document.blocks.map(row => row.text), ['An introduction.', 'Another sentence.']);
    assert.equal(document.outline.length, 0);
    assert.equal(document.source, 'An introduction.\n\nAnother sentence.');
});

test('Only the exact imported course preface becomes expandable metadata, retaining its original text', () => {
    const preface = 'Trace Java values and use objects through their APIs\nCollege Board · CSA\nFour-unit framework effective Fall 2025, current for 2026–27\nOriginal FocusED teaching · English';
    const document = parseLessonContent(preface + '\n\nA Java variable has a declared type.');
    assert.equal(document.blocks[0].type, 'metadata');
    assert.equal(document.blocks[0].text, preface);
    assert.equal(document.blocks[1].text, 'A Java variable has a declared type.');
    assert.equal(parseLessonContent('Title\nBoard\nYear\nUnrelated fourth teaching line.').blocks[0].type, 'paragraph');
});

test('The actual React reader escapes untrusted content and keeps answers available inside native disclosures', async () => {
    const require = createRequire(import.meta.url), swc = require('next/dist/build/swc');
    await swc.loadBindings();
    const transformed = await swc.transform(readFileSync(new URL('../app/components/LessonReader.js', import.meta.url), 'utf8'), {
        filename: 'LessonReader.js',
        jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
        module: { type: 'commonjs' },
    });
    const module = { exports: {} };
    const styles = new Proxy({}, { get: (_, key) => String(key) });
    const customRequire = name => {
        if (name.endsWith('LanguageContext')) return { useLanguage: () => ({language:'en'}) };
        if (name.endsWith('lesson-reader.module.css')) return {__esModule:true,default:styles};
        if (name.endsWith('lesson-reading.mjs')) return lessonReading;
        if (name.endsWith('AppIcons')) return {ProductIcon:props=>require('react').createElement('svg',{'aria-hidden':true,'data-icon':props.name})};
        if (name.endsWith('StudyMath')) return {__esModule:true,default:({text})=>text,Formula:({raw})=>raw};
        if (name.endsWith('LessonDiagram')) return {__esModule:true,default:()=>null};
        if (name.endsWith('LessonVisual')) return {__esModule:true,default:()=>null};
        if (name.endsWith('LessonActivity')) return {__esModule:true,default:()=>null};
        return require(name);
    };
    vm.runInNewContext(transformed.code, { module, exports: module.exports, require: customRequire });
    const React = require('react'), { renderToStaticMarkup } = require('react-dom/server');
    const content = '<script>alert(1)</script>\n\nWorked example 1: Use `<img src=x onerror=alert(1)>` as text.\n\nSelf-check: (1) Which is safe? Answer: Escaped text. (2) What is retained? Answer: Every answer.';
    const html = renderToStaticMarkup(React.createElement(module.exports.default, {content,title:'Reader safety'}));
    assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
    assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
    assert.ok(!html.includes('<script>') && !html.includes('<img '));
    assert.equal((html.match(/class="answerReveal"/g) || []).length, 2);
    assert.ok(html.includes('Escaped text.') && html.includes('Every answer.'));
    assert.ok(html.includes('aria-label="Reader safety"'));
    assert.ok(html.includes('aria-pressed="false"'));
    assert.ok(html.includes('In this lesson'));
    const practiceHtml = renderToStaticMarkup(React.createElement(module.exports.default, {
        content: '## Independent practice with worked answers\n1. What is 2 + 3?\n\nAnswer: 5.\n\n## Worked example\n1. First step\n\nAnswer: This is teaching.', title: 'Practice fixture',
    }));
    assert.match(practiceHtml, /<details class="answerReveal"><summary>Show answer<\/summary><p class="paragraph">5\.<\/p><\/details>/);
    assert.ok(practiceHtml.includes('This is teaching.'), 'Full reading exposes every original teaching section immediately.');
    assert.match(practiceHtml, /<span>Guided<\/span><\/button>/);
    for (const [language, copy] of Object.entries(module.exports.LESSON_READER_COPY)) {
        assert.deepEqual(Object.keys(copy).sort(),Object.keys(module.exports.LESSON_READER_COPY.en).sort(),language);
        assert.ok(Object.values(copy).every(value=>typeof value==='string'&&value.trim()),language);
    }
});

test('Multi-part reading shows the full lesson first and keeps optional guided parts', async()=>{
    const host=await createLessonReaderHost({content:'## First\nFirst text.\n\n## Second\nSecond text.',title:'Lesson fixture',sessionKey:'actor-a'});
    assert.equal(host.button('Guided').props['aria-pressed'],false);
    assert.equal(host.button('Full lesson').props['aria-pressed'],true);
    assert.ok(host.text().includes('First text.')&&host.text().includes('Second text.'));
    host.button('Guided').props.onClick();await host.flush();
    assert.equal(host.nodes().some(node=>node.type==='button'&&host.text(node).startsWith('Examples & models')),false);
    assert.equal(host.nodes().some(node=>node.type==='button'&&host.text(node).startsWith('Recall & practice')),false);
    assert.ok(!host.text().includes('Second text.'));
    const picker=host.nodes().find(node=>node.type==='select');
    assert.ok(picker&&host.nodes().some(node=>node.type==='label'&&node.props.htmlFor===picker.props.id&&host.text(node)==='Jump to a part'));
    assert.deepEqual(host.nodes().filter(node=>node.type==='option').map(node=>host.text(node)),['1. First','2. Second']);
    assert.equal(host.focusEvents.length,0,'Initial rendering does not steal focus.');
    host.button('Next part').props.onClick();await host.flush();
    assert.ok(host.text().includes('Second text.')&&!host.text().includes('First text.'));
    assert.equal(host.focusEvents.length,2);
    assert.equal(host.focusEvents[0].type,'focus');
    assert.deepEqual({...host.focusEvents[1].options},{block:'start',behavior:'auto'});
    host.nodes().find(node=>node.type==='select').props.onChange({target:{value:'0'}});await host.flush();
    assert.ok(host.text().includes('First text.'));
    assert.equal(host.focusEvents.length,2,'The part picker retains native keyboard focus.');
    host.button('Full lesson').props.onClick();await host.flush();
    assert.ok(host.text().includes('First text.')&&host.text().includes('Second text.'));
    await host.setProps({content:'A short explanation.'});
    assert.equal(host.nodes().some(node=>node.type==='button'&&host.text(node)==='Guided'),false);
    assert.equal(host.button('Full lesson').props['aria-pressed'],true);
});

test('Interactive answers and partial recall survive part and mode changes, but never cross accounts',async()=>{
    const activity=JSON.stringify({type:'mcq',question:'What is 2 + 2?',options:['3','4'],correctIndex:1,explanation:'Adding two and two gives four.'});
    const content=`## Learn\n\`\`\`activity\n${activity}\n\`\`\`\n\n## Recall\nSelf-check: (1) Solve x+2=4. Answer: x=2. (2) Solve 2y=8. Answer: y=4.`;
    const host=await createLessonReaderHost({content,title:'Interactive fixture',sessionKey:'actor-a'});
    host.button('Guided').props.onClick();await host.flush();
    const radio=()=>host.nodes().filter(node=>node.type==='input'&&node.props.type==='radio')[1];
    radio().props.onChange();await host.flush();host.button('Check answer').props.onClick();await host.flush();
    assert.equal(radio().props.checked,true);assert.ok(host.text().includes('Adding two and two gives four.'));
    host.button('Next part').props.onClick();await host.flush();
    host.button('Full lesson').props.onClick();await host.flush();
    assert.equal(radio().props.checked,true);assert.equal(radio().props.disabled,true);
    host.button('Guided').props.onClick();await host.flush();host.button('Previous part').props.onClick();await host.flush();
    assert.equal(radio().props.checked,true);assert.ok(host.text().includes('Adding two and two gives four.'));
    host.nodes().find(node=>node.type==='select').props.onChange({target:{value:'0'}});await host.flush();
    assert.equal(radio().props.checked,true,'Showing the current part cannot reset its activity.');
    host.button('Recall & practice2').props.onClick();await host.flush();
    host.nodes().find(node=>node.type==='textarea').props.onChange({target:{value:'Subtract two from both sides.'}});await host.flush();
    host.button('Compare with answer').props.onClick();await host.flush();host.button('Revisit').props.onClick();await host.flush();
    host.button('Guided').props.onClick();await host.flush();host.button('Full lesson').props.onClick();await host.flush();host.button('Recall & practice2').props.onClick();await host.flush();
    assert.equal(host.nodes().find(node=>node.type==='textarea').props.value,'Subtract two from both sides.');
    assert.equal(host.button('Revisit').props['aria-pressed'],true);
    await host.setProps({sessionKey:'actor-b'});
    assert.equal(host.button('Full lesson').props['aria-pressed'],true);assert.equal(radio().props.checked,false);
    host.button('Recall & practice2').props.onClick();await host.flush();assert.equal(host.nodes().find(node=>node.type==='textarea').props.value,'');
});

test('The original 121 authored lessons expose their existing answered checks without inventing answers', () => {
    let count = 0, lessons = 0;
    for (const subject of [...SAT_IELTS_SUBJECTS, ...CAMBRIDGE_SUBJECTS, ...AP_SUBJECTS].filter(row=>row.key!=='cambridge-9231-further-mathematics')) for (const unit of subject.units) for (const lesson of unit.lessons) {
        const document = parseLessonContent(lesson.body), checks = lessonRecallCards(document);
        assert.ok(checks.length >= 3, subject.key + '/' + unit.key);
        assert.equal(new Set(checks.map(row => row.key)).size, checks.length);
        for (const check of checks) {
            assert.ok(document.source.includes(check.question), 'The prompt must exist verbatim.');
            assert.ok(document.source.includes(check.answer), 'The answer must exist verbatim.');
        }
        count += checks.length; lessons += 1;
    }
    assert.equal(lessons, 121); assert.ok(count > 300);
});

test('All 52 depth workshops retain their teaching, expose each original task/answer and include the worked solution in example view', () => {
    const workshops=buildDepthTables().course_lectures;assert.equal(workshops.length,52);
    for(const workshop of workshops) {
        const document=parseLessonContent(workshop.content);let cursor=0;
        for(const block of document.blocks){assert.match(document.source.slice(cursor,block.sourceStart),/^\s*$/);assert.equal(block.raw,document.source.slice(block.sourceStart,block.sourceEnd));cursor=block.sourceEnd;}
        assert.match(document.source.slice(cursor),/^\s*$/);
        const checks=lessonRecallCards(document);assert.equal(checks.length,3,workshop.title);
        for(const check of checks){assert.ok(document.source.includes(check.question));assert.ok(document.source.includes(check.answer));}
        const examples=lessonWorkedExamples(document);assert.equal(examples.length,1,workshop.title);
        assert.ok(examples[0].blocks.some(block=>block.text==='Worked solution'));
        assert.ok(document.source.slice(examples[0].blocks[0].sourceStart,examples[0].blocks.at(-1).sourceEnd).includes(checks[0].answer));
        assert.ok(!examples[0].blocks.some(block=>block.text?.startsWith('Try independently:')));
    }
});

test('Cambridge ordered checks pair only with their immediate explicit answer, never unrelated prose', () => {
    const source = '## Self-checks with answers\n1. Solve x+2=4.\nAnswer: x=2.\n\n2. This has no answer.\n\nUnrelated explanation.\n\n## Another section\n3. Outside the check section.\nAnswer: Not a check.';
    assert.deepEqual(lessonRecallCards(parseLessonContent(source)).map(({marker,question,answer})=>({marker,question,answer})), [{marker:'1.',question:'Solve x+2=4.',answer:'x=2.'}]);
});

test('Worked-example headings include their own solution but not following sections or callouts', () => {
    const document = parseLessonContent('An introduction.\n\n## Worked example 1: factor\nFirst factor the expression.\n\nThen check both roots.\n\n## A different method\nUnrelated teaching.\n\nWorked example 2: Use the definition.\n\nOrdinary prose after the self-contained example.');
    const examples = lessonWorkedExamples(document);
    assert.equal(examples.length, 2);
    assert.equal(examples[0].blocks.length, 3);
    assert.ok(examples[0].blocks.some(row=>row.text==='Then check both roots.'));
    assert.ok(!JSON.stringify(examples).includes('Unrelated teaching.'));
    assert.ok(!JSON.stringify(examples).includes('Ordinary prose after'));
});

test('IELTS writing and long-turn speaking models are available alongside mathematical examples', () => {
    for (const key of ['ielts-academic-writing','ielts-academic-speaking']) {
        const subject = SAT_IELTS_SUBJECTS.find(row=>row.key===key);
        const models = subject.units.flatMap(unit=>unit.lessons.flatMap(lesson=>lessonWorkedExamples(parseLessonContent(lesson.body))));
        assert.ok(models.some(row=>row.label.startsWith('Original ')), key);
    }
    for (const subject of SAT_IELTS_SUBJECTS.filter(row=>row.examType==='IELTS')) for (const unit of subject.units) for (const lesson of unit.lessons) {
        assert.ok(lessonWorkedExamples(parseLessonContent(lesson.body)).length>=2,subject.key+'/'+unit.key);
    }
});

test('Explicit display formulas preserve blank lines and original offsets while incomplete delimiters stay text', () => {
    const source = 'A calculation.\n\n$$\n\\frac{x^2-1}{x-1}\n\n= x+1\n$$\n\nCheck x≠1.';
    const document = parseLessonContent(source), math = document.blocks[1];
    assert.equal(math.type, 'math');
    assert.equal(math.raw, document.source.slice(math.sourceStart,math.sourceEnd));
    assert.ok(math.text.includes('\n\n'));
    assert.equal(document.blocks[2].text,'Check x≠1.');
    assert.ok(parseLessonContent('$$\nNever closed.').blocks.every(row=>row.type!=='math'));
});

test('Only explicit mathematical delimiters render; currency and legacy Unicode remain original text', () => {
    assert.deepEqual(splitStudyMath('Costs $5 and $7. A variable x² stays x².'),[{type:'text',text:'Costs $5 and $7. A variable x² stays x².'}]);
    const rows = splitStudyMath(String.raw`Use $x^2$ and \(\frac{1}{2}\), then $$\int_0^1 x\,dx$$.`);
    assert.equal(rows.filter(row=>row.type==='math').length,3);
    assert.equal(rows.find(row=>row.display).text,String.raw`\int_0^1 x\,dx`);
    assert.deepEqual(splitStudyMath(String.raw`An escaped \$5 price.`),[{type:'text',text:String.raw`An escaped \$5 price.`}]);
});

test('KaTeX creates accessible fractions and limits while blocking HTML, external resources and unbounded input', () => {
    const html = renderStudyMath(String.raw`\lim_{x\to 2}\frac{x^2-4}{x-2}=4`,true);
    assert.ok(html.includes('katex-display')&&html.includes('<math')&&html.includes('<mfrac>'));
    for (const payload of [String.raw`\href{javascript:alert(1)}{x}`,String.raw`\includegraphics{https://example.com/tracker.png}`,String.raw`\htmlStyle{background:url(https://example.com)}{x}`]) {
        const rendered = renderStudyMath(payload);
        assert.ok(!rendered || !/<(?:img|a)\b|style="[^\"]*url\(/.test(rendered));
    }
    assert.equal(renderStudyMath('x'.repeat(4001)),null);
    assert.equal(renderStudyMath(String.raw`\frac{1}{`),null);
    assert.equal(renderStudyMath(String.raw`\def\a{\a}\a`),null);
    assert.ok(!(renderStudyMath('<script>oops</script>') || '').includes('<script>'));
});

test('Actual recall controls preserve per-question working, invalidate edits and discard stale account events', async () => {
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const {code}=await swc.transform(readFileSync(new URL('../app/components/LessonReader.js',import.meta.url),'utf8'),{filename:'LessonReader.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
    const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,index)=>Object.is(value,b[index]));
    const source='Worked example 1: Solve a similar problem.\n\nSelf-check: (1) Solve x+2=4. Answer: x=2. (2) Solve 2y=8. Answer: y=4.';
    let props={content:source,title:'Recall fixture',sessionKey:'actor-a'},index=0,tree,scheduled=false;
    const hooks=[],effects=[],snapshots=[],jsx=(type,props)=>({type,props});
    const schedule=()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={useMemo:fn=>fn(),useId:()=>':test:',useRef:initial=>hooks[index++]??={current:initial},useState:initial=>{const at=index++;hooks[at]??={value:initial};return[hooks[at].value,next=>{hooks[at].value=typeof next==='function'?next(hooks[at].value):next;schedule();}];},useEffect:(fn,deps)=>{const at=index++;if(!hooks[at]||!same(hooks[at].deps,deps)){hooks[at]={deps};effects.push(fn);}}};
    const module={exports:{}};
    vm.runInNewContext(code,{module,exports:module.exports,require:name=>name==='react'?react:name==='react/jsx-runtime'?{jsx,jsxs:jsx}:name.endsWith('LanguageContext')?{useLanguage:()=>({language:'en'})}:name.endsWith('lesson-reading.mjs')?lessonReading:name.endsWith('AppIcons')?{ProductIcon:()=>null}:name.endsWith('StudyMath')?{__esModule:true,default:({text})=>text}:name.endsWith('LessonDiagram')||name.endsWith('LessonActivity')||name.endsWith('LessonVisual')?{__esModule:true,default:()=>null}:name.endsWith('.module.css')?{__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})}:require(name)});
    const nodes=node=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(nodes):[node,...nodes(node.props?.children)];
    const text=node=>node==null?'':Array.isArray(node)?node.map(text).join(''):typeof node==='object'?(node.props?.text??text(node.props?.children)):String(node);
    function render(){index=0;tree=module.exports.default(props);snapshots.push(tree);for(const effect of effects.splice(0))effect();}
    const button=label=>{const row=nodes(tree).find(node=>node.type==='button'&&text(node)===label);assert.ok(row,'Missing '+label);return row;};
    const working=()=>nodes(tree).find(node=>node.type==='textarea');
    const flush=async()=>{for(let i=0;i<6;i++)await new Promise(done=>setTimeout(done,0));};
    render();await flush();button('Recall & practice2').props.onClick();await flush();
    assert.equal(working().props.value,'');working().props.onChange({target:{value:'Subtract 2: x=2.'}});await flush();
    button('Compare with answer').props.onClick();await flush();button('Understood').props.onClick();await flush();
    assert.ok(text(tree).includes('1 / 2 reviewed'));
    button('Next check').props.onClick();await flush();assert.equal(working().props.value,'');
    button('Previous check').props.onClick();await flush();assert.equal(working().props.value,'Subtract 2: x=2.');
    working().props.onChange({target:{value:'A revised answer'}});await flush();assert.ok(text(tree).includes('0 / 2 reviewed'));
    const staleWrite=working().props.onChange;
    props={...props,sessionKey:'actor-b'};render();assert.ok(!text(tree).includes('A revised answer'));await flush();
    button('Recall & practice2').props.onClick();await flush();assert.equal(working().props.value,'');
    staleWrite({target:{value:'A stale private answer'}});await flush();assert.equal(working().props.value,'');
    props={...props,content:source.replace('x=2.','x=two.')};render();await flush();button('Recall & practice2').props.onClick();await flush();assert.equal(working().props.value,'');
    assert.ok(!JSON.stringify(snapshots.slice(-2)).includes('A stale private answer'));
});

test('a leading heading that repeats the material title is dropped once', () => {
    const { parseLessonContent, withoutRepeatedTitle } = lessonReading;
    const source = '# Kinematics\n\n## Definitions\nVelocity is the rate of change of displacement.\n\n## Graphs\nGradient of s–t is velocity.';
    const parsed = parseLessonContent(source);
    const shown = withoutRepeatedTitle(parsed, 'Lesson: 2. Kinematics');
    assert.equal(shown.blocks.length, parsed.blocks.length - 1);
    assert.equal(shown.blocks[0].text, 'Definitions');
    assert.deepEqual(shown.outline.map((row) => row.label), ['Definitions', 'Graphs']);
    shown.outline.forEach((row) => assert.equal(shown.blocks[row.blockIndex].anchor, row.anchor));
    assert.equal(withoutRepeatedTitle(parsed, 'Exam practice: kinematics'), parsed);
    assert.equal(withoutRepeatedTitle(parseLessonContent(source.replace('# Kinematics', '# Deeper study: kinematics')), 'Deeper study: Kinematics').blocks[0].text, 'Definitions');
    assert.equal(withoutRepeatedTitle(parsed, ''), parsed);
});
