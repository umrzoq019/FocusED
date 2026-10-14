import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { readFileSync,unlinkSync } from 'node:fs';
dotenv.config({path:'.env.local',quiet:true});
const admin=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const accounts=JSON.parse(readFileSync('.codex-temp/qa-accounts.json','utf8'));
const dryRun=process.argv.includes('--dry-run');
if(process.argv.slice(2).some(value=>value!=='--dry-run'))throw new Error('Only --dry-run is supported.');
const tracked=Object.values(accounts),profileIds=tracked.map(account=>account.profileId);
if(!tracked.length || new Set(profileIds).size!==tracked.length)throw new Error('Cleanup refused: empty or duplicate QA identities.');
const ownedTables = { student_papers:'student_id', class_students:'user_id', community_group_members:'user_id', prep_flashcards:'user_id', exams:'user_id', post_comments:'author_id', uni_posts:'author_id', community_groups:'owner_id', bin:'owner_id', courses:'teacher_id', classes:'teacher_id', auth_account_links:'profile_id', contact_requests:'user_id', community_messages:'author_id', community_notices:'author_id', community_requests:'requester_id', community_memberships:'user_id', community_publishers:'user_id', community_profiles:'user_id', applicant_workspaces:'user_id', community_spaces:'creator_id' };
async function removeOwnedStorage(bucket, prefix) {
  const paths=[];
  async function collect(folder) {
    for(let offset=0;;offset+=1000) {
      const {data,error}=await admin.storage.from(bucket).list(folder,{limit:1000,offset,sortBy:{column:'name',order:'asc'}});
      if(error)throw new Error('QA storage listing failed: '+bucket);
      for(const item of data||[]) {
        const path=folder+'/'+item.name;
        if(!path.startsWith(prefix+'/') || item.name.includes('/') || item.name==='..')throw new Error('QA storage path escaped its owner folder.');
        if(item.id)paths.push(path); else await collect(path);
      }
      if((data||[]).length<1000)break;
    }
  }
  await collect(prefix);
  for(let offset=0;offset<paths.length;offset+=100) {
    const {error}=await admin.storage.from(bucket).remove(paths.slice(offset,offset+100));
    if(error)throw new Error('QA storage removal failed: '+bucket);
  }
}
// Verify every tracked account before deleting any data. Existing platform members are excluded.
for(const account of tracked){
  if(!/^focused\.qa\.(student|teacher|parent|admin)\.[a-z0-9]+@example\.com$/.test(account.email))throw new Error('Cleanup refused for a non-QA email.');
  if(!/^[a-zA-Z0-9_-]+$/.test(account.profileId) || !account.authUserId)throw new Error('Cleanup refused: invalid QA identifiers.');
  const {data:profile,error}=await admin.from('users').select('id,email,auth_user_id').eq('id',account.profileId).maybeSingle();
  if(error || profile && (profile.email!==account.email || profile.auth_user_id!==account.authUserId))throw new Error('Cleanup refused: QA profile identity mismatch.');
  const {data:auth,error:authError}=await admin.auth.admin.getUserById(account.authUserId);
  if(auth?.user && auth.user.email!==account.email || authError && authError.status!==404)throw new Error('Cleanup refused: QA Auth identity mismatch.');
}
// Profile deletion cascades through consent links, notes, credits, course enrollment,
// journeys, mistakes and study sessions. The explicit list covers tables without
// an owner foreign key and courses, whose teacher foreign key uses SET NULL.
const counts={};
const {data:publicSpaces,error:spacesError}=await admin.from('community_spaces').select('id').in('creator_id',profileIds);
if(spacesError)throw new Error('QA public group ownership inspection failed.');
if(publicSpaces?.length)for(const [table,column] of [['community_memberships','user_id'],['community_messages','author_id'],['community_requests','requester_id']]) {
  const {count,error}=await admin.from(table).select('*',{count:'exact',head:true}).in('group_id',publicSpaces.map(row=>row.id)).or(`${column}.is.null,${column}.not.in.(${profileIds.join(',')})`);
  if(error||count)throw new Error('Cleanup refused: a QA public group contains an untracked member’s records.');
}
const countFields={...ownedTables,user_notes:'user_id',user_credits:'user_id',user_courses:'user_id',uni_journeys:'user_id',mistake_logs:'user_id',study_sessions:'user_id'};
for(const [table,column] of Object.entries(countFields)) {
  const {count,error}=await admin.from(table).select('*',{count:'exact',head:true}).in(column,profileIds);
  if(error)throw new Error('QA ownership inspection failed: '+table);
  counts[table]=count;
}
for(const [table,columns] of [['messages',['from_id','to_id']],['parent_student_links',['parent_id','student_id']]]) {
  const expression=columns.map(column=>column+'.in.('+profileIds.join(',')+')').join(',');
  const {count,error}=await admin.from(table).select('*',{count:'exact',head:true}).or(expression);
  if(error)throw new Error('QA relationship inspection failed: '+table);
  counts[table]=count;
}
const {data:groups,error:groupError}=await admin.from('community_groups').select('id').in('owner_id',profileIds);
if(groupError)throw new Error('QA group ownership inspection failed.');
if(groups?.length) {
  const {count,error}=await admin.from('uni_posts').select('*',{count:'exact',head:true}).in('group_id',groups.map(group=>group.id)).not('author_id','in','('+profileIds.join(',')+')');
  if(error || count)throw new Error('Cleanup refused: a QA group contains content belonging to an untracked member.');
}
// Refuse cascades that would erase an original member's work attached to a QA fixture.
for (const [parentTable,ownerColumn,childTables] of [
  ['classes','teacher_id',[['class_students','class_id','user_id'],['student_papers','class_id','student_id']]],
  ['courses','teacher_id',[['user_courses','course_id','user_id']]],
  ['uni_posts','author_id',[['post_comments','post_id','author_id']]],
]) {
  const {data:parents,error:parentError}=await admin.from(parentTable).select('id').in(ownerColumn,profileIds);
  if(parentError)throw new Error('QA cascade ownership inspection failed: '+parentTable);
  if(!parents?.length)continue;
  for(const [childTable,parentColumn,childOwner] of childTables) {
    const {count,error}=await admin.from(childTable).select('*',{count:'exact',head:true})
      .in(parentColumn,parents.map(row=>row.id)).not(childOwner,'in','('+profileIds.join(',')+')');
    if(error||count)throw new Error('Cleanup refused: '+childTable+' contains an untracked member\'s work.');
  }
}
if(dryRun) {
  console.log(JSON.stringify({mode:'dry-run',verifiedQaAccounts:tracked.length,ownedRecords:counts,storageScope:'Only exact verified profile folders and QA-owned classroom mark-scheme folders; inspected again before removal.',mutations:0},null,2));
  process.exit(0);
}
for(const account of tracked){
  const {error:disableError}=await admin.from('users').update({disabled_at:new Date().toISOString()}).eq('id',account.profileId).eq('email',account.email);
  if(disableError)throw new Error('QA profile could not be disabled before cleanup.');
  if(account.accessToken)await admin.auth.admin.signOut(account.accessToken,'global');
  const {data:classes,error:classError}=await admin.from('classes').select('id').eq('teacher_id',account.profileId);
  if(classError)throw new Error('QA classroom lookup failed.');
  for(const bucket of ['avatars','papers','essays','course_materials','prep_materials','prep','attachments','mark_schemes','applicant_records'])await removeOwnedStorage(bucket,account.profileId);
  for(const classroom of classes||[]) {
    if(!/^[a-zA-Z0-9_-]+$/.test(classroom.id))throw new Error('Cleanup refused: invalid QA classroom identifier.');
    await removeOwnedStorage('mark_schemes',classroom.id);
  }
  // Remove only fixtures owned by verified QA profiles; no name-based bulk deletion.
  for(const [table,column] of Object.entries(ownedTables)) {
    const {error:ownedError}=await admin.from(table).delete().eq(column,account.profileId);
    if(ownedError)throw new Error('QA-owned data cleanup failed: '+table);
  }
  for(const column of ['from_id','to_id']) {
    const {error}=await admin.from('messages').delete().eq(column,account.profileId);
    if(error)throw new Error('QA message cleanup failed.');
  }
  const {error:deleteError}=await admin.from('users').delete().eq('id',account.profileId).eq('email',account.email);
  if(deleteError)throw new Error('QA profile cleanup failed.');
  const {error:authError}=await admin.auth.admin.deleteUser(account.authUserId);
  if(authError && authError.status!==404)throw new Error('QA Auth cleanup failed.');
  const {error:linkError}=await admin.from('auth_account_links').delete().eq('email',account.email);
  if(linkError)throw new Error('QA account-link cleanup failed.');
}
unlinkSync('.codex-temp/qa-accounts.json');
console.log('Disposable QA accounts removed; original member records preserved.');
