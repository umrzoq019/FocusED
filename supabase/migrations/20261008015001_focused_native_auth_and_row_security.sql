-- Exported from applied cloud migration history; runtime data excluded.
-- Applied through the connected Supabase migration API. Keeps existing profile IDs and content.
create schema if not exists private;

revoke all on schema private from public, anon;

grant usage on schema private to authenticated, service_role;

alter table public.users add column if not exists auth_user_id uuid unique references auth.users(id) on delete set null;

alter table public.users add column if not exists bio text not null default '';

alter table public.users add column if not exists xp integer not null default 0;

alter table public.users add column if not exists level integer not null default 1;

alter table public.users add column if not exists study_plans jsonb not null default '{}';

alter table public.users add column if not exists disabled_at timestamptz;

alter table public.users alter column password_hash set default 'managed-by-supabase-auth';

create unique index if not exists users_username_lower_idx on public.users(lower(username));

create unique index if not exists users_email_lower_idx on public.users(lower(email));

create or replace function private.current_user_id() returns text language sql stable security definer set search_path='' as $$
  select id from public.users where auth_user_id=(select auth.uid()) and disabled_at is null;
$$;

create or replace function private.current_user_role() returns text language sql stable security definer set search_path='' as $$
  select role from public.users where auth_user_id=(select auth.uid()) and disabled_at is null;
$$;

create or replace function private.is_admin(permission text default null) returns boolean language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.users where auth_user_id=(select auth.uid()) and disabled_at is null and role='admin'
    and (permission is null or admin_permissions is null or coalesce((admin_permissions->>permission)::boolean,false)
      or (permission='can_manage_uni' and coalesce((admin_permissions->>'can_manage_universities')::boolean,false))));
$$;

create or replace function private.manages_class(target_class text) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (private.is_admin('can_manage_classes') or exists(select 1 from public.classes where id=target_class and teacher_id=private.current_user_id()));
$$;

create or replace function private.can_read_class(target_class text) returns boolean language sql stable security definer set search_path='' as $$
  select private.manages_class(target_class) or exists(select 1 from public.class_students where class_id=target_class and user_id=private.current_user_id());
$$;

create or replace function private.manages_group(target_group text) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (private.is_admin('can_manage_content') or exists(select 1 from public.community_groups where id=target_group and owner_id=private.current_user_id()));
$$;

create or replace function private.can_read_group(target_group text) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and (private.manages_group(target_group) or exists(select 1 from public.community_groups where id=target_group and not is_private)
    or exists(select 1 from public.community_group_members where group_id=target_group and user_id=private.current_user_id()));
$$;

create or replace function private.can_read_post(target_post text) returns boolean language sql stable security definer set search_path='' as $$
  select (select auth.uid()) is not null and exists(select 1 from public.uni_posts where id=target_post and (group_id is null or private.can_read_group(group_id)));
$$;

revoke all on all functions in schema private from public,anon;

grant execute on all functions in schema private to authenticated,service_role;

-- Repair the existing signup trigger, which referred to a nonexistent profiles table.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path='' as $$
declare legacy_id text; requested_role text; first_name_value text; surname_value text;
begin
  legacy_id:=new.raw_app_meta_data->>'focused_profile_id';
  if legacy_id is not null then
    update public.users set auth_user_id=new.id where id=legacy_id and auth_user_id is null and lower(email)=lower(new.email);
    if not found then raise exception 'Legacy account could not be linked'; end if;
  else
    requested_role:=coalesce(new.raw_app_meta_data->>'focused_role',new.raw_user_meta_data->>'requested_role','student');
    if requested_role not in ('student','teacher','parent') and not (requested_role='admin' and new.raw_app_meta_data->>'focused_role'='admin') then requested_role:='student'; end if;
    first_name_value:=left(coalesce(new.raw_user_meta_data->>'first_name','Learner'),100);
    surname_value:=left(coalesce(new.raw_user_meta_data->>'surname',''),100);
    insert into public.users(id,auth_user_id,first_name,surname,username,email,role,avatar,admin_permissions)
      values(new.id::text,new.id,first_name_value,surname_value,
        coalesce(nullif(new.raw_user_meta_data->>'username',''),'learner_'||substr(new.id::text,1,8)),lower(new.email),requested_role,
        upper(left(first_name_value,1)||left(surname_value,1)),new.raw_app_meta_data->'focused_admin_permissions');
  end if;
  insert into public.user_credits(user_id) select id from public.users where auth_user_id=new.id on conflict(user_id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public,anon,authenticated;

-- Replace contradictory policies, including anonymous reads of passwords, messages and exam results.
do $$ declare policy_row record; table_name text;
begin
  for policy_row in select tablename,policyname from pg_policies where schemaname='public' loop
    execute format('drop policy %I on public.%I',policy_row.policyname,policy_row.tablename);
  end loop;
  for table_name in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security',table_name);
    execute format('revoke all on public.%I from anon,authenticated',table_name);
    execute format('grant select,insert,update,delete on public.%I to authenticated,service_role',table_name);
  end loop;
end $$;

grant usage,select on all sequences in schema public to authenticated,service_role;

-- Credentials are exclusively managed by Auth; users may only edit profile fields.
revoke all on public.users from authenticated;

grant select(id,auth_user_id,first_name,surname,username,email,role,badges,streak,last_login_date,avatar,is_premium,language,vision_mode,created_at,telegram_id,admin_permissions,xp,level,study_plans,bio,disabled_at) on public.users to authenticated;

grant update(first_name,surname,username,bio,avatar,language,vision_mode,study_plans) on public.users to authenticated;

create policy users_read on public.users for select to authenticated using (auth_user_id=(select auth.uid()) or private.is_admin('can_manage_users'));

create policy users_update on public.users for update to authenticated using (auth_user_id=(select auth.uid()) and disabled_at is null) with check (auth_user_id=(select auth.uid()) and disabled_at is null);

-- Safe directory exposes only names and avatars to signed-in members.
create or replace function public.user_directory() returns table(id text,first_name text,surname text,username text,role text,avatar text) language sql stable security definer set search_path='' as $$
  select u.id,u.first_name,u.surname,u.username,u.role,u.avatar from public.users u where (select auth.uid()) is not null and private.current_user_id() is not null and u.disabled_at is null;
$$;

revoke all on function public.user_directory() from public,anon;

grant execute on function public.user_directory() to authenticated;

do $$ declare table_name text; permission text;
begin
  foreach table_name in array array['courses','course_subtopics','course_lectures','universities','prep_subjects','prep_units','prep_materials','prep_questions'] loop
    permission:=case when table_name like 'course%' then 'can_manage_courses' when table_name='universities' then 'can_manage_uni' else 'can_manage_prep' end;
    execute format('grant select on public.%I to anon',table_name);
    execute format('create policy content_read on public.%I for select to anon,authenticated using(true)',table_name);
    execute format('create policy content_admin on public.%I for all to authenticated using(private.is_admin(%L)) with check(private.is_admin(%L))',table_name,permission,permission);
  end loop;
end $$;

grant select on public.role_permissions,public.system_settings to anon;

create policy permissions_read on public.role_permissions for select to anon,authenticated using(true);

create policy permissions_admin on public.role_permissions for all to authenticated using(private.is_admin('can_manage_permissions')) with check(private.is_admin('can_manage_permissions'));

create policy settings_read on public.system_settings for select to anon,authenticated using(key not like 'api_%' and key not like '%secret%' and key not like '%token%' and key not like 'promo%');

create policy settings_admin on public.system_settings for all to authenticated using(private.is_admin('can_manage_settings')) with check(private.is_admin('can_manage_settings'));

create policy flashcards_read on public.prep_flashcards for select to authenticated using(user_id is null or user_id=private.current_user_id() or private.is_admin('can_manage_prep'));

create policy flashcards_write on public.prep_flashcards for all to authenticated using(user_id=private.current_user_id() or private.is_admin('can_manage_prep')) with check(user_id=private.current_user_id() or private.is_admin('can_manage_prep'));

do $$ declare table_name text;
begin
  foreach table_name in array array['exams','study_sessions','mistake_logs','uni_journeys','user_courses'] loop
    execute format('create policy personal_read on public.%I for select to authenticated using(user_id=private.current_user_id() or private.is_admin())',table_name);
    execute format('create policy personal_write on public.%I for all to authenticated using(user_id=private.current_user_id() or private.is_admin()) with check(user_id=private.current_user_id() or private.is_admin())',table_name);
  end loop;
end $$;

create policy credits_read on public.user_credits for select to authenticated using(user_id=private.current_user_id() or private.is_admin('can_manage_users'));

create policy credits_admin on public.user_credits for all to authenticated using(private.is_admin('can_manage_users')) with check(private.is_admin('can_manage_users'));

create policy bin_owner on public.bin for all to authenticated using(owner_id=private.current_user_id() or private.is_admin()) with check(owner_id=private.current_user_id() or private.is_admin());

create policy classes_read on public.classes for select to authenticated using(private.can_read_class(id));

create policy classes_write on public.classes for all to authenticated using(private.manages_class(id)) with check(private.is_admin('can_manage_classes') or (teacher_id=private.current_user_id() and private.current_user_role()='teacher'));

create policy members_read on public.class_students for select to authenticated using(private.can_read_class(class_id));

create policy members_remove on public.class_students for delete to authenticated using(user_id=private.current_user_id() or private.manages_class(class_id));

create policy members_admin on public.class_students for all to authenticated using(private.manages_class(class_id)) with check(private.manages_class(class_id));

create policy summatives_read on public.summatives for select to authenticated using(private.can_read_class(class_id));

create policy summatives_write on public.summatives for all to authenticated using(private.manages_class(class_id)) with check(private.manages_class(class_id));

create policy papers_read on public.student_papers for select to authenticated using(student_id=private.current_user_id() or private.manages_class(class_id));

create policy papers_insert on public.student_papers for insert to authenticated with check(student_id=private.current_user_id() and private.can_read_class(class_id) and mark is null and feedback is null);

create policy papers_teacher_update on public.student_papers for update to authenticated using(private.manages_class(class_id)) with check(private.manages_class(class_id));

create policy papers_teacher_delete on public.student_papers for delete to authenticated using(private.manages_class(class_id));

create policy groups_read on public.community_groups for select to authenticated using(not is_private or private.can_read_group(id));

create policy groups_write on public.community_groups for all to authenticated using(private.manages_group(id)) with check(owner_id=private.current_user_id() or private.is_admin('can_manage_content'));

create policy group_members_read on public.community_group_members for select to authenticated using(private.can_read_group(group_id));

create policy group_members_delete on public.community_group_members for delete to authenticated using(user_id=private.current_user_id() or private.manages_group(group_id));

create policy group_members_admin on public.community_group_members for all to authenticated using(private.manages_group(group_id)) with check(private.manages_group(group_id));

create policy posts_read on public.uni_posts for select to authenticated using(group_id is null or private.can_read_group(group_id));

create policy posts_write on public.uni_posts for all to authenticated using(author_id=private.current_user_id() or private.is_admin('can_manage_content')) with check(private.is_admin('can_manage_content') or (author_id=private.current_user_id() and (group_id is null or private.can_read_group(group_id))));

create policy comments_read on public.post_comments for select to authenticated using(private.can_read_post(post_id));

create policy comments_write on public.post_comments for all to authenticated using(author_id=private.current_user_id() or private.is_admin('can_manage_content')) with check(private.is_admin('can_manage_content') or (author_id=private.current_user_id() and private.can_read_post(post_id)));

create policy messages_read on public.messages for select to authenticated using((not is_group and (from_id=private.current_user_id() or to_id=private.current_user_id())) or (is_group and private.can_read_group(to_id)));

create policy messages_insert on public.messages for insert to authenticated with check(from_id=private.current_user_id() and ((not is_group and exists(select 1 from public.user_directory() u where u.id=to_id)) or (is_group and private.can_read_group(to_id))));

create policy messages_update on public.messages for update to authenticated using(from_id=private.current_user_id() or (not is_group and to_id=private.current_user_id())) with check(from_id=private.current_user_id() or (not is_group and to_id=private.current_user_id()));

create policy messages_delete on public.messages for delete to authenticated using(from_id=private.current_user_id());

create or replace function public.join_class_by_code(class_code text) returns public.classes language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); result public.classes; member_name text;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  select * into result from public.classes where lower(code)=lower(trim(class_code));
  if not found then raise exception 'Class code was not found'; end if;
  select first_name||' '||surname into member_name from public.users where id=actor;
  insert into public.class_students(class_id,user_id,name) values(result.id,actor,member_name) on conflict(class_id,user_id) do nothing;
  if result.group_chat_id is not null then insert into public.community_group_members(group_id,user_id) values(result.group_chat_id,actor) on conflict(group_id,user_id) do nothing; end if;
  return result;
end;
$$;

revoke all on function public.join_class_by_code(text) from public,anon;

grant execute on function public.join_class_by_code(text) to authenticated;

create or replace function public.join_community_group(target_group text,group_password text default '') returns boolean language plpgsql security definer set search_path='' as $$
declare actor text:=private.current_user_id(); target public.community_groups;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  select * into target from public.community_groups where id=target_group;
  if not found or (target.is_private and coalesce(target.password,'')<>coalesce(group_password,'')) then raise exception 'Group or password is incorrect'; end if;
  insert into public.community_group_members(group_id,user_id) values(target_group,actor) on conflict(group_id,user_id) do nothing;
  return true;
end;
$$;

revoke all on function public.join_community_group(text,text) from public,anon;

grant execute on function public.join_community_group(text,text) to authenticated;

-- Group passwords are never included in browser reads.
revoke select on public.community_groups from authenticated;

grant select(id,owner_id,owner_name,name,description,is_private,created_at) on public.community_groups to authenticated;

-- Server-only atomic credit debit. The verified API decides the cost, never a browser-supplied profile.
create or replace function public.consume_ai_credit(profile_id text,credit_cost integer) returns jsonb language plpgsql security invoker set search_path='' as $$
declare actor public.users; balance public.user_credits;
begin
  if credit_cost is null or credit_cost<1 or credit_cost>20 then raise exception 'Invalid credit cost'; end if;
  select * into actor from public.users where id=profile_id and disabled_at is null;
  if not found then raise exception 'Account not found'; end if;
  if actor.role='admin' or actor.is_premium then return jsonb_build_object('success',true,'unlimited',true); end if;
  insert into public.user_credits(user_id) values(profile_id) on conflict(user_id) do nothing;
  select * into balance from public.user_credits where user_id=profile_id for update;
  if date_trunc('month',balance.last_reset_date)<date_trunc('month',now()) then
    update public.user_credits set credits=30,last_reset_date=now() where user_id=profile_id returning * into balance;
  end if;
  if balance.credits<credit_cost then return jsonb_build_object('success',false,'remaining',balance.credits,'error','Insufficient AI credits.'); end if;
  update public.user_credits set credits=credits-credit_cost where user_id=profile_id returning * into balance;
  return jsonb_build_object('success',true,'remaining',balance.credits);
end;
$$;

revoke all on function public.consume_ai_credit(text,integer) from public,anon,authenticated;

grant execute on function public.consume_ai_credit(text,integer) to service_role;

create index if not exists classes_teacher_idx on public.classes(teacher_id);

create index if not exists class_students_user_idx on public.class_students(user_id);

create index if not exists papers_student_idx on public.student_papers(student_id);

create index if not exists papers_class_idx on public.student_papers(class_id);

create index if not exists messages_to_timestamp_idx on public.messages(to_id,timestamp desc);

create index if not exists messages_from_timestamp_idx on public.messages(from_id,timestamp desc);

create index if not exists group_members_user_idx on public.community_group_members(user_id);

create index if not exists exams_owner_created_idx on public.exams(user_id,created_at desc);

create index if not exists sessions_owner_created_idx on public.study_sessions(user_id,created_at desc);
