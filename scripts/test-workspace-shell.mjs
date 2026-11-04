import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import * as routes from '../app/lib/workspace-routes.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/components/AppFrame.js','utf8'),{filename:'AppFrame.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
function render(path,user,{loading=false,allowed=true}={}) {
 const effects=[],redirects=[],module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,window:{location:{search:'?course=saved&lesson=next',hash:'#reading'}},encodeURIComponent,
  require:name=>{
   if(name==='react')return{useEffect:fn=>effects.push(fn)};
   if(name==='react/jsx-runtime')return{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props}),Fragment:'fragment'};
   if(name==='next/navigation')return{usePathname:()=>path,useRouter:()=>({replace:value=>redirects.push(value)})};
   if(name==='next/link')return{__esModule:true,default:'link'};
   if(name==='next/dynamic')return{__esModule:true,default:()=> 'chatbot'};
   if(name.endsWith('/AuthContext'))return{useAuth:()=>({user,loading})};
   if(name.endsWith('/DataContext'))return{useData:()=>({connectionStatus:'connected',dataErrors:[],refreshAll(){},rolePermissions:[],loading:false})};
   if(name.endsWith('/features'))return{canAccess:()=>allowed};
   if(name.endsWith('/workspace-routes.mjs'))return routes;
   return{__esModule:true,default:name.endsWith('/Sidebar')?'sidebar':name.endsWith('/Navbar')?'navbar':'footer'};
  }});
 const node=module.exports.default({children:{type:'content',props:{}}});for(const effect of effects)effect();
 const all=value=>Array.isArray(value)?value.flatMap(all):!value||typeof value!=='object'?[]:[value,...all(value.props?.children)];
 return{nodes:all(node),redirects};
}
test('Public utilities preserve workspace navigation for every signed-in role',()=>{
 for(const role of ['student','teacher','admin','parent'])for(const path of ['/contact','/notices','/community','/install','/updates','/updates/focused-learning-workspace','/learn','/learn/linear-equations']){
  const result=render(path,{id:'member',role});assert.ok(result.nodes.some(row=>row.type==='sidebar'));assert.ok(result.nodes.some(row=>row.type==='content'));assert.equal(result.nodes.some(row=>row.type==='navbar'),false);assert.deepEqual(result.redirects,[]);
 }
});
test('Guest contact, notices, groups and preparation keep public navigation without sign-in redirects',()=>{
 for(const path of ['/contact','/notices','/community','/exam-prep','/exam-prep/sat','/install','/updates','/updates/focused-learning-workspace','/learn','/learn/linear-equations']){const result=render(path,null);assert.ok(result.nodes.some(row=>row.type==='navbar'));assert.ok(result.nodes.some(row=>row.type==='content'));assert.equal(result.nodes.some(row=>row.type==='sidebar'),false);assert.deepEqual(result.redirects,[]);}
});
test('Public information matching does not expose similarly named protected routes',()=>{
 for(const path of ['/updates-admin','/install-admin','/updates-private/drafts','/installation','/learn-admin','/learning','/learners/private']){assert.equal(routes.isPublicInformationRoute(path),false);assert.equal(routes.requiresWorkspaceAuth(path),true);assert.ok(render(path,null).redirects.length);}
});
test('Protected routes keep the complete return link, query and fragment when authentication is required',()=>{
 const result=render('/courses',null);assert.equal(result.redirects[0],'/login?next='+encodeURIComponent('/courses?course=saved&lesson=next#reading'));assert.equal(result.nodes.some(row=>row.type==='content'),false);
});
test('Home and auth flows keep their public page layout for signed-in users',()=>{
 for(const path of ['/','/login','/register','/auth/callback']){const result=render(path,{id:'member',role:'student'});assert.equal(result.nodes.some(row=>row.type==='sidebar'),false);assert.ok(result.nodes.some(row=>row.type==='content'));}
});
test('Reading, practice, classes and shared utility pages do not have an obstructing floating assistant',()=>{
 for(const path of ['/courses','/exam-prep/sat','/classes','/contact','/notices','/community','/learn','/learn/linear-equations'])assert.equal(render(path,{id:'member',role:'student'}).nodes.some(row=>row.type==='chatbot'),false);
});
test('Disabled protected features retain sidebar and a route back to the dashboard',()=>{
 const result=render('/courses',{id:'member',role:'student'},{allowed:false});assert.ok(result.nodes.some(row=>row.type==='sidebar'));assert.equal(result.nodes.some(row=>row.type==='content'),false);assert.ok(result.nodes.some(row=>row.type==='link'&&row.props.href==='/dashboard'));
});


