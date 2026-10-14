import dotenv from 'dotenv';
import {createClient} from '@supabase/supabase-js';
import {readFileSync} from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8')),url=process.env.NEXT_PUBLIC_SUPABASE_URL,options={auth:{persistSession:false,autoRefreshToken:false}};
const service=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.SUPABASE_SECRET_KEY,options),clients=[],channels=[],results=[];
const check=(name,pass)=>results.push({name,pass});
async function clientFor(role){const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,options);const {error}=await client.auth.signInWithPassword({email:accounts[role].email,password:accounts[role].password});if(error)throw new Error('Disposable realtime sign-in failed.');await client.realtime.setAuth();clients.push(client);return client;}
function subscribe(channel){return new Promise(resolve=>{const timer=setTimeout(()=>resolve('TIMEOUT'),15000);channel.subscribe(status=>{if(['SUBSCRIBED','CHANNEL_ERROR','TIMED_OUT'].includes(status)){clearTimeout(timer);resolve(status);}});});}
function delivery(channel){let resolve;const promise=new Promise(done=>resolve=done);channel.on('broadcast',{event:'profile_changed'},payload=>resolve(payload.payload));return promise;}
async function waitFor(promise){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>timer=setTimeout(()=>reject(new Error('Private realtime notification timed out.')),15000))]);}finally{clearTimeout(timer);}}
const student=await clientFor('security'),administrator=await clientFor('admin'),teacher=await clientFor('teacher');
const own=student.channel('focused:account:'+accounts.security.authUserId,{config:{private:true}}),adminChannel=administrator.channel('focused:admin:users',{config:{private:true}}),forbidden=teacher.channel('focused:account:'+accounts.security.authUserId,{config:{private:true}});
channels.push([student,own],[administrator,adminChannel],[teacher,forbidden]);
const ownDelivery=delivery(own),adminDelivery=delivery(adminChannel);
const {data:old,error:readError}=await service.from('users').select('bio').eq('id',accounts.security.profileId).single();if(readError)throw new Error('Disposable profile read failed.');
try{
  const [ownStatus,adminStatus,forbiddenStatus]=await Promise.all([subscribe(own),subscribe(adminChannel),subscribe(forbidden)]);
  check('Own private notification channel authorized',ownStatus==='SUBSCRIBED');
  check('User-management admin notification channel authorized',adminStatus==='SUBSCRIBED');
  check('Another user cannot join private account channel',forbiddenStatus==='CHANNEL_ERROR');
  const {error}=await service.from('users').update({bio:'Disposable private realtime '+Date.now()}).eq('id',accounts.security.profileId);if(error)throw new Error('Disposable profile update failed.');
  const [ownPayload,adminPayload]=await Promise.all([waitFor(ownDelivery),waitFor(adminDelivery)]);
  check('Own account receives profile changes live',ownPayload.profile_id===accounts.security.profileId);
  check('Admin receives member changes live',adminPayload.profile_id===accounts.security.profileId);
  const safePayload=payload=>Object.keys(payload).every(key=>['id','profile_id'].includes(key))&&/^[0-9a-f-]{36}$/.test(payload.id);
  check('Notifications contain only profile and generated event IDs',safePayload(ownPayload)&&safePayload(adminPayload));
}finally{
  await service.from('users').update({bio:old.bio}).eq('id',accounts.security.profileId);
  for(const [client,channel] of channels)await client.removeChannel(channel);
  for(const client of clients)await client.auth.signOut({scope:'local'});
}
console.log(JSON.stringify({passed:results.filter(row=>row.pass).length,total:results.length,results},null,2));
if(results.some(row=>!row.pass))process.exitCode=1;
