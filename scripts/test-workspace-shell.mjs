import './test-community-navigation.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import * as routes from '../app/lib/workspace-routes.mjs';
import { safeAuthDestination } from '../app/lib/provider-auth.mjs';
const require=createRequire(import.meta.url),swc=require('next/dist/build/swc');await swc.loadBindings();
const {code}=await swc.transform(readFileSync('app/components/AppFrame.js','utf8'),{filename:'AppFrame.js',jsc:{parser:{syntax:'ecmascript',jsx:true},transform:{react:{runtime:'automatic'}}},module:{type:'commonjs'}});
function render(path,user,{loading=false,allowed=true,hash='#reading'}={}) {
 const effects=[],redirects=[],module={exports:{}};
 vm.runInNewContext(code,{module,exports:module.exports,window:{location:{search:'?course=saved&lesson=next',hash}},encodeURIComponent,
  require:name=>{
   if(name==='react')return{useEffect:fn=>effects.push(fn),useRef:initial=>({current:initial})};
   if(name==='react/jsx-runtime')return{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props}),Fragment:'fragment'};
   if(name==='next/navigation')return{usePathname:()=>path,useRouter:()=>({replace:value=>redirects.push(value)})};
   if(name==='next/link')return{__esModule:true,default:'link'};
   if(name==='next/dynamic')return{__esModule:true,default:()=> 'chatbot'};
   if(name.endsWith('/AuthContext'))return{useAuth:()=>({user,loading})};
   if(name.endsWith('/DataContext'))return{useData:()=>({connectionStatus:'connected',dataErrors:[],refreshAll(){},rolePermissions:[],loading:false})};
   if(name.endsWith('/features'))return{canAccess:()=>allowed};
   if(name.endsWith('/workspace-routes.mjs'))return routes;
   if(name.endsWith('/provider-auth.mjs'))return {safeAuthDestination};
   return{__esModule:true,default:name.endsWith('/Sidebar')?'sidebar':name.endsWith('/Navbar')?'navbar':'footer'};
  }});
 const node=module.exports.default({children:{type:'content',props:{}}});for(const effect of effects)effect();
 const all=value=>Array.isArray(value)?value.flatMap(all):!value||typeof value!=='object'?[]:[value,...all(value.props?.children)];
 return{nodes:all(node),redirects};
}
test('Public utilities preserve workspace navigation for every signed-in role',()=>{
 for(const role of ['student','teacher','admin','parent'])for(const path of ['/contact','/notices','/community','/install','/watch','/updates','/updates/focused-learning-workspace','/learn','/national-library','/mock-exams','/mock-exams/topic','/telegram','/premium','/resources','/resources/ielts-writing-task-2','/offline-packs']){
  const result=render(path,{id:'member',role});assert.ok(result.nodes.some(row=>row.type==='sidebar'));assert.ok(result.nodes.some(row=>row.type==='content'));assert.equal(result.nodes.some(row=>row.type==='navbar'),false);assert.deepEqual(result.redirects,[]);
 }
});
test('Guest contact, notices, groups and preparation keep public navigation without sign-in redirects',()=>{
 for(const path of ['/contact','/notices','/community','/exam-prep','/exam-prep/sat','/install','/watch','/updates','/updates/focused-learning-workspace','/learn','/national-library','/mock-exams','/mock-exams/topic','/telegram','/premium','/resources','/resources/a-level-computer-science-binary','/offline-packs']){const result=render(path,null);assert.ok(result.nodes.some(row=>row.type==='navbar'));assert.ok(result.nodes.some(row=>row.type==='content'));assert.equal(result.nodes.some(row=>row.type==='sidebar'),false);assert.deepEqual(result.redirects,[]);}
});
test('Public information matching does not expose similarly named protected routes',()=>{
 for(const path of ['/watch-admin','/watch/private','/updates-admin','/install-admin','/updates-private/drafts','/installation','/learn-admin','/national-library-admin','/mock-exams-admin','/resources-admin','/resources-private/drafts','/offline-packs-admin','/offline-packs/private']){assert.equal(routes.isPublicInformationRoute(path),false);assert.equal(routes.requiresWorkspaceAuth(path),true);assert.ok(render(path,null).redirects.length);}
});
test('Protected routes keep the complete return link, query and fragment when authentication is required',()=>{
 const result=render('/courses',null);assert.equal(result.redirects[0],'/login?next='+encodeURIComponent('/courses?course=saved&lesson=next#reading'));assert.equal(result.nodes.some(row=>row.type==='content'),false);
});
test('Guests and non-admins cannot mount the admin panel',()=>{
 for(const path of ['/admin','/admin/settings']){
  const guest=render(path,null);assert.ok(guest.redirects[0].startsWith('/login?next='));
  const student=render(path,{id:'member',role:'student'});assert.deepEqual(student.redirects,['/dashboard']);
  assert.equal(guest.nodes.concat(student.nodes).some(row=>row.type==='content'),false);
  assert.ok(render(path,{id:'staff',role:'admin'}).nodes.some(row=>row.type==='content'));
 }
 assert.ok(render('/exam-prep-admin',null).redirects[0].startsWith('/login?next='));
});

test('Telegram launch data never becomes part of the login URL or saved return destination',()=>{
 const result=render('/courses',null,{hash:'#tgWebAppData=user%3Dprivate-personal-data&tgWebAppVersion=9.0'});
 assert.equal(result.redirects[0],'/login?next='+encodeURIComponent('/courses?course=saved&lesson=next'));
 assert.ok(!result.redirects[0].includes('private-personal-data'));
 assert.equal(safeAuthDestination('/exam-creator?view=checker&tgWebAppData=private#tgWebAppPlatform=android'),'/exam-creator?view=checker');
});
test('Home and auth flows keep their public page layout for signed-in users',()=>{
 for(const path of ['/','/login','/register','/auth/callback']){const result=render(path,{id:'member',role:'student'});assert.equal(result.nodes.some(row=>row.type==='sidebar'),false);assert.ok(result.nodes.some(row=>row.type==='content'));}
});
test('Reading, flashcards, assessment, classes and shared utility pages do not have an obstructing floating assistant',()=>{
 for(const path of ['/watch','/courses','/exam-prep/sat','/flashcards','/exam-creator','/classes','/contact','/notices','/community','/resources','/resources/ielts-writing-task-2'])assert.equal(render(path,{id:'member',role:'student'}).nodes.some(row=>row.type==='chatbot'&&row.props.showToggle!==false),false,path);
 // The panel stays mounted without its floating button so question cards can still open FocusED AI.
 assert.ok(render('/exam-prep/sat',{id:'member',role:'student'}).nodes.some(row=>row.type==='chatbot'&&row.props.showToggle===false));
});
test('Disabled protected features retain sidebar and a route back to the dashboard',()=>{
 const result=render('/courses',{id:'member',role:'student'},{allowed:false});assert.ok(result.nodes.some(row=>row.type==='sidebar'));assert.equal(result.nodes.some(row=>row.type==='content'),false);assert.ok(result.nodes.some(row=>row.type==='link'&&row.props.href==='/dashboard'));
});


