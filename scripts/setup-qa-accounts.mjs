import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { randomUUID, randomBytes } from 'node:crypto';
import { mkdirSync,writeFileSync,existsSync } from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
if(existsSync('.codex-temp/qa-accounts.json'))throw new Error('QA accounts file already exists; reuse it to preserve cleanup tracking.');
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const admin=createClient(url,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const suffix=Date.now().toString(36);
const accounts={};
mkdirSync('.codex-temp',{recursive:true});
for(const role of ['student','teacher','admin']){
  const email='focused.qa.'+role+'.'+suffix+'@example.com';
  const password='FocusQA9!'+randomBytes(24).toString('base64url');
  const token=randomUUID();
  const {error:linkError}=await admin.from('auth_account_links').insert({token,email,approved_role:role});
  if(linkError)throw new Error('Could not prepare QA account.');
  const {data,error}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{first_name:'FocusED',surname:'QA '+role,username:'qa_'+role+'_'+suffix,account_link_token:token}});
  if(error)throw new Error('Could not create '+role+' QA account: '+error.code);
  accounts[role]={email,password,profileId:data.user.id,authUserId:data.user.id};
  writeFileSync('.codex-temp/qa-accounts.json',JSON.stringify(accounts,null,2),{mode:0o600});
  const client=createClient(url,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:signin,error:signinError}=await client.auth.signInWithPassword({email,password});
  if(signinError)throw new Error('Could not sign in QA account.');
  accounts[role].accessToken=signin.session.access_token;
  accounts[role].refreshToken=signin.session.refresh_token;
  writeFileSync('.codex-temp/qa-accounts.json',JSON.stringify(accounts,null,2),{mode:0o600});
}
console.log('Disposable QA accounts ready in .codex-temp/qa-accounts.json (credentials not printed).');
