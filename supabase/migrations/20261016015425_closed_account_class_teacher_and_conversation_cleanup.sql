create or replace function public.finish_account_deletion(p_request_id uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare request public.account_deletion_requests; item record;
begin
  select * into request from public.account_deletion_requests where id=p_request_id for update;
  if not found or request.state<>'auth_removed' then raise exception 'Native sign-in removal must complete before private-data cleanup'; end if;
  -- Delete only private account-owned rows. Shared classes, published posts,
  -- messages, assessments and submitted classwork keep an anonymised author.
  for item in select * from (values
    ('user_notes','user_id'),('user_credits','user_id'),('user_courses','user_id'),
    ('uni_journeys','user_id'),('mistake_logs','user_id'),('study_sessions','user_id'),
    ('prep_flashcards','user_id'),('flashcard_progress','user_id'),('bin','owner_id'),
    ('contact_requests','user_id'),('community_requests','requester_id'),
    ('community_memberships','user_id'),('community_group_members','user_id'),
    ('community_publishers','user_id'),('community_profiles','user_id'),('applicant_workspaces','user_id'),('conversation_preferences','user_id')
  ) as scope(table_name,column_name) loop
    if pg_catalog.to_regclass('public.'||item.table_name) is not null then
      execute pg_catalog.format('delete from public.%I where %I = %L',item.table_name,item.column_name,request.profile_id);
    end if;
  end loop;
  delete from public.parent_student_links where parent_id=request.profile_id or student_id=request.profile_id;
  delete from public.auth_account_links where profile_id=request.profile_id or lower(email)=(select lower(email) from public.users where id=request.profile_id);
  -- Older shared records store a display-name snapshot as well as an author ID.
  -- Clear only this member's snapshots, retaining classmates' contributions.
  update public.classes set teacher_name='Deleted user' where teacher_id=request.profile_id;
  if pg_catalog.to_regclass('public.class_teachers') is not null then
    execute 'update public.class_teachers set name=$1 where user_id=$2' using 'Deleted user',request.profile_id;
  end if;
  update public.class_students set name='Deleted user' where user_id=request.profile_id;
  update public.community_groups set owner_name='Deleted user' where owner_id=request.profile_id;
  update public.post_comments set author_name='Deleted user' where author_id=request.profile_id;
  update public.uni_posts set author_name='Deleted user' where author_id=request.profile_id;
  update public.users set first_name='Deleted',surname='user',username='deleted_'||substr(replace(request.id::text,'-',''),1,12),
    email='deleted-'||request.id::text||'@accounts.focused.invalid',avatar='',bio='',telegram_id=null,
    badges=array[]::text[],study_plans='{}'::jsonb,role='student',admin_permissions=null,auth_user_id=null,
    disabled_at=request.disabled_at
    where id=request.profile_id and disabled_at=request.disabled_at;
  if not found then raise exception 'The account state changed; cleanup was not finalised'; end if;
  update public.account_deletion_requests set state='completed',completed_at=now() where id=request.id;
end; $$;
revoke all on function public.begin_account_deletion(text,uuid) from public,anon,authenticated;
revoke all on function public.cancel_account_deletion(uuid) from public,anon,authenticated;
revoke all on function public.finish_account_deletion(uuid) from public,anon,authenticated;
grant execute on function public.begin_account_deletion(text,uuid) to service_role;
grant execute on function public.cancel_account_deletion(uuid) to service_role;
grant execute on function public.finish_account_deletion(uuid) to service_role;
