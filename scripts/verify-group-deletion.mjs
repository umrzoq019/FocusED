import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8'));
const options={auth:{persistSession:false,autoRefreshToken:false}},url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const service=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options);
const sessions=[],results=[],groupId='qa_group_'+randomUUID(),postId='qa_post_'+randomUUID(),commentId='qa_comment_'+randomUUID();
const check=(name,pass)=>results.push({name,pass});
async function must(query,label){const result=await query;if(result.error)throw new Error(label+' failed ('+result.error.code+').');return result.data;}
async function clientFor(role){const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);const {error}=await client.auth.signInWithPassword({email:accounts[role].email,password:accounts[role].password});if(error)throw new Error('Disposable native sign-in failed.');sessions.push(client);return client;}
const owner=await clientFor('teacher'),outsider=await clientFor('security');
try{
  await must(owner.from('community_groups').insert({id:groupId,owner_id:accounts.teacher.profileId,owner_name:'QA owner',name:'Disposable private deletion check',is_private:true,password:randomUUID()}),'Private group creation');
  await must(owner.from('uni_posts').insert({id:postId,author_id:accounts.teacher.profileId,author_name:'QA owner',group_id:groupId,title:'Private fixture',content:'Private content must never become public after deleting its group',tags:[],likes:[]}),'Private post creation');
  await must(owner.from('post_comments').insert({id:commentId,post_id:postId,author_id:accounts.teacher.profileId,author_name:'QA owner',text:'Private comment fixture'}),'Private comment creation');
  const hidden=await must(outsider.from('uni_posts').select('id').eq('id',postId),'Outside audience check');
  check('Private group post hidden before deletion',hidden.length===0);
  const forged=await outsider.from('community_groups').delete().eq('id',groupId).select('id');
  check('Unrelated member cannot delete private group',!!forged.error||forged.data?.length===0);
  const deleted=await must(owner.from('community_groups').delete().eq('id',groupId).select('id'),'Owner group deletion');
  check('Owner can explicitly delete own group',deleted.length===1);
  const posts=await must(service.from('uni_posts').select('id,group_id').eq('id',postId),'Post deletion inspection');
  check('Group deletion removes its posts instead of publishing them',posts.length===0);
  const comments=await must(service.from('post_comments').select('id').eq('id',commentId),'Comment deletion inspection');
  check('Group deletion removes associated comments',comments.length===0);
  const exposed=await must(outsider.from('uni_posts').select('id').eq('id',postId),'Audience check after deletion');
  check('Private content never appears in public community feed',exposed.length===0);
}finally{
  await must(service.from('post_comments').delete().eq('id',commentId).eq('author_id',accounts.teacher.profileId),'Comment fixture cleanup');
  await must(service.from('uni_posts').delete().eq('id',postId).eq('author_id',accounts.teacher.profileId),'Post fixture cleanup');
  await must(service.from('community_groups').delete().eq('id',groupId).eq('owner_id',accounts.teacher.profileId),'Group fixture cleanup');
  for(const client of sessions)await client.auth.signOut({scope:'local'});
}
const report={passed:results.filter(row=>row.pass).length,total:results.length,results};
writeFileSync('.codex-temp/group-deletion-results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(results.some(row=>!row.pass))process.exitCode=1;
