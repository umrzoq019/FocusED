// Small keyed hook host for reader interaction tests. It executes the actual
// reader, Blocks and activity components; hidden DOM remains mounted like React.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import * as reading from '../../app/lib/lesson-reading.mjs';
import * as visuals from '../../app/lib/lesson-visuals.mjs';

export async function createLessonReaderHost(initialProps) {
    const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
    const instances=new Map(),functionIds=new WeakMap(),focusEvents=[],effects=[];
    let props=initialProps,active,hookIndex=0,nextId=0,tree,scheduled=false;
    const same=(a,b)=>a&&b&&a.length===b.length&&a.every((value,i)=>Object.is(value,b[i]));
    const schedule=()=>{if(!scheduled){scheduled=true;queueMicrotask(()=>{scheduled=false;render();});}};
    const react={
        useId:()=>`:reader-${active.id}:`,
        useRef:value=>{const at=hookIndex++;return active.hooks[at]??={current:value};},
        useMemo:(fn,deps)=>{const at=hookIndex++;if(!active.hooks[at]||!same(active.hooks[at].deps,deps))active.hooks[at]={deps,value:fn()};return active.hooks[at].value;},
        useState:initial=>{
            const instance=active,at=hookIndex++;instance.hooks[at]??={value:typeof initial==='function'?initial():initial};
            return [instance.hooks[at].value,value=>{instance.hooks[at].value=typeof value==='function'?value(instance.hooks[at].value):value;schedule();}];
        },
        useEffect:(fn,deps)=>{const at=hookIndex++;if(!active.hooks[at]||!same(active.hooks[at].deps,deps)){active.hooks[at]={deps};effects.push(fn);}},
    };
    const jsx=(type,props,key)=>({type,props,key});
    const components=new Map();
    async function load(name) {
        const {code}=await swc.transform(readFileSync(new URL(`../../app/components/${name}.js`,import.meta.url),'utf8'),{filename:name+'.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
        const module={exports:{}};
        vm.runInNewContext(code,{module,exports:module.exports,queueMicrotask,require:name=>{
            if(name==='react')return react;
            if(name==='react/jsx-runtime')return {jsx,jsxs:jsx,Fragment:'fragment'};
            if(name.endsWith('LanguageContext'))return {useLanguage:()=>({language:'en'})};
            if(name.endsWith('lesson-reading.mjs'))return reading;
            if(name.endsWith('lesson-visuals.mjs'))return visuals;
            if(name.endsWith('AppIcons'))return {ProductIcon:()=>null};
            if(name.endsWith('StudyMath'))return {__esModule:true,default:({text})=>text,Formula:({text})=>text};
            if(name.endsWith('LessonDiagram'))return {__esModule:true,default:()=>null};
            if(name.endsWith('LessonActivity'))return {__esModule:true,default:components.get('LessonActivity')};
            if(name.endsWith('LessonVisual'))return {__esModule:true,default:components.get('LessonVisual')};
            if(name.endsWith('.module.css'))return {__esModule:true,default:new Proxy({},{get:(_,key)=>String(key)})};
            return require(name);
        }});
        components.set(name,module.exports.default);return module.exports.default;
    }
    await load('LessonActivity');await load('LessonVisual');const Reader=await load('LessonReader');
    let seen;
    function reconcile(node,path) {
        if(node==null||typeof node==='boolean')return null;
        if(Array.isArray(node))return node.map((child,i)=>reconcile(child,path+'.'+(child?.key??i)));
        if(typeof node!=='object')return node;
        if(typeof node.type==='function') {
            if(!functionIds.has(node.type))functionIds.set(node.type,++nextId);
            const key=path+':'+functionIds.get(node.type);seen.add(key);
            const instance=instances.get(key)||{id:++nextId,hooks:[]};instances.set(key,instance);active=instance;hookIndex=0;
            return reconcile(node.type(node.props),key);
        }
        if(node.props.ref&&typeof node.props.ref==='object')node.props.ref.current={focus:options=>focusEvents.push({type:'focus',options}),scrollIntoView:options=>focusEvents.push({type:'scroll',options})};
        return {...node,props:{...node.props,children:reconcile(node.props.children,path+':'+node.type)}};
    }
    function render() {
        seen=new Set();tree=reconcile(jsx(Reader,props),'root');
        for(const key of instances.keys())if(!seen.has(key))instances.delete(key);
        for(const effect of effects.splice(0))effect();
    }
    const nodes=(node=tree)=>node==null||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(row=>nodes(row)):node.props.hidden?[]:[node,...nodes(node.props.children)];
    const text=(node=tree)=>node==null||typeof node==='boolean'?'':Array.isArray(node)?node.map(row=>text(row)).join(''):typeof node==='object'?node.props.hidden?'':text(node.props.children):String(node);
    const button=label=>{const found=nodes().find(node=>node.type==='button'&&text(node)===label);if(!found)throw Error('Missing '+label);return found;};
    const flush=async()=>{for(let i=0;i<6;i++)await new Promise(done=>setTimeout(done,0));};
    render();await flush();
    return {nodes,text,button,focusEvents,flush,setProps:async patch=>{props={...props,...patch};render();await flush();}};
}
