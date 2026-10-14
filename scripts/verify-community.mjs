import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8')),options={auth:{persistSession:false,autoRefreshToken:false}},url=process.env.NEXT_PUBLIC_SUPABASE_URL;
if(new URL(url).hostname!=='ibizdudgcrimzqmhzpui.supabase.co')throw new Error('Cloud project guard failed.');
const service=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options),anon=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options),results=[],clients=[],requests=[];
const report='.codex-temp/community-native-results.json',marker=`QA community ${randomUUID()}`;
const check=(name,pass)=>{results.push({name,pass:Boolean(pass)});writeFileSync(report,JSON.stringify({passed:results.filter(item=>item.pass).length,total:results.length,results},null,2));console.log(`${pass?'PASS':'FAIL'} ${name}`);};
async function must(query,label){const result=await query;if(result.error)throw new Error(`${label} failed (${result.error.code||'database'}).`);return result.data;}
const original={};
for(const role of ['student','teacher','admin']){
 const account=accounts[role];if(!account||!account.email?.startsWith(`focused.qa.${role}.`)||!account.email.endsWith('@example.com')||!account.profileId||!account.authUserId)throw new Error('Disposable account tracking guard failed.');
 const profile=await must(service.from('users').select('id,email,auth_user_id,role,admin_permissions,disabled_at').eq('id',account.profileId).single(),'Native profile guard');
 const {data,error}=await service.auth.admin.getUserById(account.authUserId);
 if(error||!data.user||profile.auth_user_id!==account.authUserId||profile.email!==account.email||data.user.email!==account.email||profile.role!==role||profile.disabled_at)throw new Error('Native disposable identity guard failed.');
 original[role]=profile;
}
const extension=await must(service.from('community_profiles').select('*').eq('user_id',accounts.student.profileId).maybeSingle(),'Original disposable tag');
const student=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);
const signed=await student.auth.signInWithPassword({email:accounts.student.email,password:accounts.student.password});if(signed.error)throw new Error('Disposable native sign-in failed.');clients.push(student);
let groupId=null,noticeId=null,adminChanged=false,studentChanged=false;
async function request(kind,payload,group_id=null,requester_id=accounts.student.profileId){const saved=await must(service.from('community_requests').insert({kind,payload,group_id,requester_id}).select('id').single(),'Disposable request');requests.push(saved.id);return saved.id;}
const decide=(id,approve=true,extra={})=>service.rpc('decide_community_request',{actor_id:accounts.admin.profileId,request_id:id,approve,...extra});
try{
 const groupRequest=await request('group_create',{name:marker,description:'Disposable approved study group.'});
 const before=await anon.from('community_spaces').select('id').eq('name',marker);check('Pending group requests do not create public groups',!before.error&&!before.data.length);
 const clientRPC=await student.rpc('decide_community_request',{actor_id:accounts.admin.profileId,request_id:groupRequest,approve:true});check('Authenticated clients cannot call the service-only decision RPC',clientRPC.error?.code==='42501');
 const spoofed=await service.rpc('decide_community_request',{actor_id:accounts.teacher.profileId,request_id:groupRequest,approve:true});check('Non-admin actors cannot approve requests even through the trusted RPC',spoofed.error?.code==='42501');
 adminChanged=true;await must(service.from('users').update({admin_permissions:{}}).eq('id',accounts.admin.profileId).eq('auth_user_id',accounts.admin.authUserId),'Restrict disposable administrator');
 const denied=await decide(groupRequest);check('Administrator without community grant cannot decide requests',denied.error?.code==='42501');
 await must(service.from('users').update({admin_permissions:original.admin.admin_permissions}).eq('id',accounts.admin.profileId).eq('auth_user_id',accounts.admin.authUserId),'Restore disposable administrator');adminChanged=false;
 const raced=await Promise.all([decide(groupRequest),decide(groupRequest)]);const winner=raced.find(result=>result.data?.success);
 groupId=winner?.data.createdId;check('Concurrent administrators produce exactly one approval and one conflict',raced.filter(result=>result.data?.success).length===1&&raced.filter(result=>result.data?.code==='already_reviewed').length===1&&Boolean(groupId));
 const groups=await must(service.from('community_spaces').select('id').eq('name',marker),'Exact approved group');check('Concurrent approval creates exactly one group',groups.length===1&&groups[0].id===groupId);
 const owner=await must(service.from('community_memberships').select('role').eq('group_id',groupId).eq('user_id',accounts.student.profileId).single(),'Approved owner membership');check('Group creation and owner membership commit together',owner.role==='owner');
 const publicGroup=await must(anon.from('community_spaces').select('id,name').eq('id',groupId),'Anonymous approved group');check('Approved study groups are publicly readable',publicGroup.length===1&&publicGroup[0].name===marker);
 for(const table of ['community_requests','community_memberships','community_profiles','community_publishers']){const hidden=await anon.from(table).select('*').limit(1);check(`Anonymous clients cannot read private ${table}`,hidden.error?.code==='42501');}
 const directInsert=await student.from('community_messages').insert({group_id:groupId,author_id:accounts.student.profileId,body:'Bypass attempt'});check('Browser roles cannot bypass the checked message writer',directInsert.error?.code==='42501');
 const member=await must(service.rpc('send_community_message',{actor_id:accounts.student.profileId,space_id:groupId,message_body:'Disposable member message'}),'Approved member message');check('Approved owner posts a checked message',member.group_id===groupId&&member.author_id===accounts.student.profileId);
 const outsider=await service.rpc('send_community_message',{actor_id:accounts.teacher.profileId,space_id:groupId,message_body:'Denied outsider message'});check('Non-members must request access before posting',outsider.error?.code==='42501');
 const joinRequest=await request('group_join',{reason:'QA access request'},groupId,accounts.teacher.profileId);await must(decide(joinRequest),'Approve access request');
 const teacher=await must(service.rpc('send_community_message',{actor_id:accounts.teacher.profileId,space_id:groupId,message_body:'Disposable approved reply',reply_id:member.id}),'Approved reply');check('Approved membership permits a reply in the same group',teacher.reply_to===member.id);
 const visible=await must(anon.from('community_messages').select('id,body,reply_to').eq('group_id',groupId),'Public messages');check('Public readers can read the approved conversation',visible.length===2);
 await must(service.from('community_memberships').delete().eq('group_id',groupId).eq('user_id',accounts.teacher.profileId),'Revoke membership');
 const removed=await service.rpc('send_community_message',{actor_id:accounts.teacher.profileId,space_id:groupId,message_body:'Denied revoked member'});check('Membership removal revokes posting immediately',removed.error?.code==='42501');
 studentChanged=true;await must(service.from('users').update({disabled_at:new Date().toISOString()}).eq('id',accounts.student.profileId).eq('auth_user_id',accounts.student.authUserId),'Disable disposable account');
 const disabled=await service.rpc('send_community_message',{actor_id:accounts.student.profileId,space_id:groupId,message_body:'Denied disabled member'});check('Disabled accounts cannot post despite old memberships',disabled.error?.code==='42501');
 await must(service.from('users').update({disabled_at:original.student.disabled_at}).eq('id',accounts.student.profileId).eq('auth_user_id',accounts.student.authUserId),'Restore disposable account');studentChanged=false;
 await must(service.from('community_spaces').update({status:'archived'}).eq('id',groupId),'Archive disposable group');
 const archivedGroup=await must(anon.from('community_spaces').select('id').eq('id',groupId),'Archived group privacy'),archivedMessages=await must(anon.from('community_messages').select('id').eq('group_id',groupId),'Archived conversation privacy');
 const archivedPost=await service.rpc('send_community_message',{actor_id:accounts.student.profileId,space_id:groupId,message_body:'Denied archived group'});check('Archiving hides the group and messages and prevents posts',!archivedGroup.length&&!archivedMessages.length&&Boolean(archivedPost.error));
 const noticeRequest=await request('notice',{title:marker,body:'Disposable public notice.'});const noticeRace=await Promise.all([decide(noticeRequest),decide(noticeRequest)]);noticeId=noticeRace.find(result=>result.data?.success)?.data.createdId;
 check('Concurrent notice decisions publish only once',noticeRace.filter(result=>result.data?.success).length===1&&noticeRace.filter(result=>result.data?.code==='already_reviewed').length===1&&Boolean(noticeId));
 const notices=await must(anon.from('community_notices').select('id,title').eq('id',noticeId),'Approved public notice');check('Approved notices are publicly readable',notices.length===1);
 const tagRequest=await request('tag',{label:'QA mentor',reason:'Disposable tag review'}),tagStyle={label:'QA mentor',background:'#214e8a',color:'#ffffff',font:'mono',size:14,radius:12};
 await must(decide(tagRequest,true,{tag_style:tagStyle}),'Approve styled tag');const tag=await must(service.from('community_profiles').select('tag').eq('user_id',accounts.student.profileId).single(),'Saved custom tag');check('Tag approval saves bounded visual settings',JSON.stringify(tag.tag)===JSON.stringify(tagStyle)||Object.entries(tagStyle).every(([key,value])=>tag.tag[key]===value));
 const invalidRequest=await request('tag',{label:'Invalid tag'});const invalid=await decide(invalidRequest,true,{tag_style:{...tagStyle,size:100}}),retained=await must(service.from('community_requests').select('status').eq('id',invalidRequest).single(),'Rejected invalid tag transaction');check('Invalid tag settings roll back the approval transaction',invalid.error?.code==='23514'&&retained.status==='pending');
 const rejected=await must(decide(invalidRequest,false,{decision_note:'Use valid tag settings.'}),'Reject invalid tag request');check('Rejection completes a request without publishing side effects',rejected.status==='rejected');
}catch(error){check('Community verification completes without unexpected failure',false);console.error(error.message);}
finally{
 const errors=[];
 if(studentChanged)try{await must(service.from('users').update({disabled_at:original.student.disabled_at}).eq('id',accounts.student.profileId).eq('auth_user_id',accounts.student.authUserId),'Student restoration');}catch(error){errors.push(error.message);}
 if(adminChanged)try{await must(service.from('users').update({admin_permissions:original.admin.admin_permissions}).eq('id',accounts.admin.profileId).eq('auth_user_id',accounts.admin.authUserId),'Admin restoration');}catch(error){errors.push(error.message);}
 try{if(requests.length)await must(service.from('community_requests').delete().in('id',requests),'Exact request cleanup');if(groupId)await must(service.from('community_spaces').delete().eq('id',groupId).eq('creator_id',accounts.student.profileId),'Exact group cleanup');if(noticeId)await must(service.from('community_notices').delete().eq('id',noticeId).eq('author_id',accounts.student.profileId),'Exact notice cleanup');if(extension)await must(service.from('community_profiles').upsert(extension,{onConflict:'user_id'}),'Restore prior disposable tag');else await must(service.from('community_profiles').delete().eq('user_id',accounts.student.profileId),'Exact tag cleanup');}catch(error){errors.push(error.message);}
 const remainingRequests=requests.length?await must(service.from('community_requests').select('id').in('id',requests),'Verify request cleanup'):[];
 const remainingGroups=await must(service.from('community_spaces').select('id').eq('name',marker),'Verify group cleanup');
 const finalAdmin=await must(service.from('users').select('admin_permissions').eq('id',accounts.admin.profileId).single(),'Verify grant restoration'),finalStudent=await must(service.from('users').select('disabled_at').eq('id',accounts.student.profileId).single(),'Verify account restoration');
 check('Exact disposable fixtures removed and account grants restored',errors.length===0&&!remainingRequests.length&&!remainingGroups.length&&JSON.stringify(finalAdmin.admin_permissions)===JSON.stringify(original.admin.admin_permissions)&&finalStudent.disabled_at===original.student.disabled_at);
 errors.forEach(error=>console.error(error));for(const client of clients)await client.auth.signOut({scope:'local'});
}
if(results.some(result=>!result.pass))process.exitCode=1;
