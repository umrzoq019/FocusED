-- Canonical cloud routine definitions and actual EXECUTE grants.
-- Exported on 13 October 2026. Replay after the ordered migration history.
-- Runtime records, credentials and provider configuration are not exported.

CREATE OR REPLACE FUNCTION private.can_read_class(target_class text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select private.manages_class(target_class) or exists(select 1 from public.class_students where class_id=target_class and user_id=private.current_user_id());
$function$;
revoke all on function "private"."can_read_class"(target_class text) from PUBLIC,anon,authenticated;
grant execute on function "private"."can_read_class"(target_class text) to "postgres";
grant execute on function "private"."can_read_class"(target_class text) to "authenticated";
grant execute on function "private"."can_read_class"(target_class text) to "service_role";

CREATE OR REPLACE FUNCTION private.can_read_group(target_group text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null and (private.manages_group(target_group) or exists(select 1 from public.community_groups where id=target_group and not is_private)
    or exists(select 1 from public.community_group_members where group_id=target_group and user_id=private.current_user_id()));
$function$;
revoke all on function "private"."can_read_group"(target_group text) from PUBLIC,anon,authenticated;
grant execute on function "private"."can_read_group"(target_group text) to "postgres";
grant execute on function "private"."can_read_group"(target_group text) to "authenticated";
grant execute on function "private"."can_read_group"(target_group text) to "service_role";

CREATE OR REPLACE FUNCTION private.can_read_post(target_post text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null and exists(select 1 from public.uni_posts where id=target_post and (group_id is null or private.can_read_group(group_id)));
$function$;
revoke all on function "private"."can_read_post"(target_post text) from PUBLIC,anon,authenticated;
grant execute on function "private"."can_read_post"(target_post text) to "postgres";
grant execute on function "private"."can_read_post"(target_post text) to "authenticated";
grant execute on function "private"."can_read_post"(target_post text) to "service_role";

CREATE OR REPLACE FUNCTION private.current_user_id()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select id from public.users where auth_user_id=(select auth.uid()) and disabled_at is null;
$function$;
revoke all on function "private"."current_user_id"() from PUBLIC,anon,authenticated;
grant execute on function "private"."current_user_id"() to "postgres";
grant execute on function "private"."current_user_id"() to "authenticated";
grant execute on function "private"."current_user_id"() to "service_role";

CREATE OR REPLACE FUNCTION private.current_user_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select role from public.users where auth_user_id=(select auth.uid()) and disabled_at is null;
$function$;
revoke all on function "private"."current_user_role"() from PUBLIC,anon,authenticated;
grant execute on function "private"."current_user_role"() to "postgres";
grant execute on function "private"."current_user_role"() to "authenticated";
grant execute on function "private"."current_user_role"() to "service_role";

CREATE OR REPLACE FUNCTION private.derive_course_progress()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare valid_ids jsonb; lecture_count integer; completed_count integer;
begin
  if jsonb_typeof(new.completed_lectures)<>'array' then raise exception 'Completed lessons must be a list'; end if;
  select count(*) into lecture_count from public.course_lectures l join public.course_subtopics s on l.subtopic_id=s.id where s.course_id=new.course_id;
  select coalesce(jsonb_agg(distinct l.id::text),'[]'::jsonb) into valid_ids
    from public.course_lectures l join public.course_subtopics s on l.subtopic_id=s.id
    where s.course_id=new.course_id and new.completed_lectures @> jsonb_build_array(l.id::text);
  completed_count:=jsonb_array_length(valid_ids);
  new.completed_lectures:=valid_ids;
  new.progress:=case when lecture_count>0 then round(completed_count::numeric*100/lecture_count)::integer else 0 end;
  return new;
end;
$function$;
revoke all on function "private"."derive_course_progress"() from PUBLIC,anon,authenticated;
grant execute on function "private"."derive_course_progress"() to "postgres";

CREATE OR REPLACE FUNCTION private.enforce_course_enrollment()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor public.users; course_limit integer; enrolled integer; configured_limit text;
begin
  if auth.uid() is not null and not private.is_admin('can_manage_courses') and not private.feature_allowed('access_courses') then
    raise exception 'Courses are not enabled for your account type';
  end if;
  if exists(select 1 from public.user_courses where user_id=new.user_id and course_id=new.course_id) then return new; end if;
  select * into actor from public.users where id=new.user_id and disabled_at is null for update;
  if not found then raise exception 'Account unavailable'; end if;
  if actor.role='admin' then return new; end if;
  select value into configured_limit from public.system_settings
    where key=case when actor.is_premium then 'course_limit_premium' else 'course_limit_standard' end;
  if configured_limit ~ '^[0-9]+$' then course_limit:=least(configured_limit::numeric,1000)::integer; end if;
  course_limit:=coalesce(course_limit,case when actor.is_premium then 5 else 2 end);
  select count(*) into enrolled from public.user_courses where user_id=new.user_id;
  if enrolled>=course_limit then raise exception 'Your enrollment limit is % courses. Unenroll from a course or contact an administrator.',course_limit; end if;
  return new;
end;
$function$;
revoke all on function "private"."enforce_course_enrollment"() from PUBLIC,anon,authenticated;
grant execute on function "private"."enforce_course_enrollment"() to "postgres";

CREATE OR REPLACE FUNCTION private.enroll_class_student(target_class text, target_student text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor text:=private.current_user_id(); classroom public.classes; member_name text;
begin
  if actor is null or not exists(select 1 from public.users where id=actor and role in ('teacher','admin') and disabled_at is null)
     or not private.manages_class(target_class) then
    raise exception 'You can only enroll students in classrooms you manage';
  end if;
  select * into classroom from public.classes where id=target_class for update;
  if not found then raise exception 'Classroom was not found'; end if;
  select coalesce(nullif(trim(concat_ws(' ',u.first_name,u.surname)),''),u.username,'Student')
    into member_name from public.users u join auth.users account on account.id=u.auth_user_id
    where u.id=target_student and u.role='student' and u.disabled_at is null
      and (account.banned_until is null or account.banned_until<=now());
  if not found then raise exception 'Select an active registered student'; end if;
  if classroom.group_chat_id is not null then
    perform 1 from public.community_groups where id=classroom.group_chat_id and owner_id=classroom.teacher_id and is_private for share;
    if not found then raise exception 'The classroom community is unavailable; contact an administrator'; end if;
  end if;
  insert into public.class_students(class_id,user_id,name) values(classroom.id,target_student,member_name)
    on conflict(class_id,user_id) do nothing;
  if classroom.group_chat_id is not null then
    insert into public.community_group_members(group_id,user_id) values(classroom.group_chat_id,target_student)
      on conflict(group_id,user_id) do nothing;
  end if;
end;
$function$;
revoke all on function "private"."enroll_class_student"(target_class text, target_student text) from PUBLIC,anon,authenticated;
grant execute on function "private"."enroll_class_student"(target_class text, target_student text) to "postgres";
grant execute on function "private"."enroll_class_student"(target_class text, target_student text) to "authenticated";

CREATE OR REPLACE FUNCTION private.feature_allowed(feature_key_value text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$ select case when private.current_user_role()='admin' then true else coalesce((select enabled from public.role_permissions where role=private.current_user_role() and feature_key=feature_key_value),case when feature_key_value in ('can_create_class','can_upload_paper') then private.current_user_role()='teacher' else private.current_user_role() in ('student','teacher') or feature_key_value in ('access_community','access_university_hub') end) end; $function$;
revoke all on function "private"."feature_allowed"(feature_key_value text) from PUBLIC,anon,authenticated;
grant execute on function "private"."feature_allowed"(feature_key_value text) to "postgres";
grant execute on function "private"."feature_allowed"(feature_key_value text) to "authenticated";
grant execute on function "private"."feature_allowed"(feature_key_value text) to "service_role";

CREATE OR REPLACE FUNCTION private.guard_attachments()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ declare owner_profile text; item jsonb; begin if current_user in ('postgres','service_role','supabase_admin') then return new; end if; owner_profile:=to_jsonb(new)->>(case when tg_table_name='messages' then 'from_id' else 'author_id' end); if tg_op='UPDATE' then if new.attachments is not distinct from old.attachments then return new; end if; if owner_profile<>private.current_user_id() then raise exception 'Only the author can change attachments'; end if; end if; if jsonb_typeof(new.attachments) is distinct from 'array' or jsonb_array_length(new.attachments)>10 then raise exception 'Attachments must be a list of up to ten files'; end if; for item in select value from jsonb_array_elements(new.attachments) loop if jsonb_typeof(item) is distinct from 'object' or item->>'bucket' is distinct from 'attachments' or coalesce(item->>'path','') not like owner_profile||'/%' or item->>'path' ~ '(^|/)\.\.(/|$)' or length(item->>'path')>2048 or jsonb_typeof(item->'name') is distinct from 'string' or length(item->>'name')>255 then raise exception 'Attachment must belong to its author'; end if; end loop; return new; end; $function$;
revoke all on function "private"."guard_attachments"() from PUBLIC,anon,authenticated;
grant execute on function "private"."guard_attachments"() to "postgres";

CREATE OR REPLACE FUNCTION private.guard_message_update()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  if new.from_id is distinct from old.from_id or new.to_id is distinct from old.to_id or new.is_group is distinct from old.is_group or new.timestamp is distinct from old.timestamp or new.from_name is distinct from old.from_name or new.from_avatar is distinct from old.from_avatar then raise exception 'Message ownership cannot be changed'; end if;
  if old.from_id<>private.current_user_id() and (new.text is distinct from old.text or new.edited is distinct from old.edited) then raise exception 'Only the sender can edit message text'; end if;
  return new;
end;
$function$;
revoke all on function "private"."guard_message_update"() from PUBLIC,anon,authenticated;
grant execute on function "private"."guard_message_update"() to "postgres";

CREATE OR REPLACE FUNCTION private.guard_parent_student_link()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare actor text:=private.current_user_id();
begin
  if current_user in ('postgres','service_role','supabase_admin') or private.is_admin('can_manage_users') then return new; end if;
  if tg_op='INSERT' then
    if new.parent_id<>actor or private.current_user_role()<>'parent' or new.status<>'pending' or not private.is_student_profile(new.student_id) then
      raise exception 'A parent can only request pending access to a student';
    end if;
    new.created_at:=now(); new.responded_at:=null;
    return new;
  end if;
  if new.id is distinct from old.id or new.parent_id is distinct from old.parent_id
    or new.student_id is distinct from old.student_id or new.created_at is distinct from old.created_at then
    raise exception 'Consent link participants cannot be changed';
  end if;
  if new.status=old.status then
    new.responded_at:=old.responded_at;
    return new;
  elsif old.status='pending' and new.status='approved' and actor=old.student_id and private.current_user_role()='student' then
    new.responded_at:=now();
  elsif new.status='revoked' and actor in (old.parent_id,old.student_id) then
    new.responded_at:=now();
  elsif old.status='revoked' and new.status='pending' and actor=old.parent_id and private.current_user_role()='parent' and private.is_student_profile(old.student_id) then
    new.responded_at:=null;
  else raise exception 'Only the student can approve a parent access request'; end if;
  return new;
end;
$function$;
revoke all on function "private"."guard_parent_student_link"() from PUBLIC,anon,authenticated;
grant execute on function "private"."guard_parent_student_link"() to "postgres";

CREATE OR REPLACE FUNCTION private.guard_student_paper()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare target public.summatives;
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  if private.manages_class(new.class_id) then return new; end if;
  select * into target from public.summatives where id=new.summative_id and class_id=new.class_id;
  if not found then raise exception 'Paper does not belong to this class'; end if;
  if target.available_from is not null and now()<target.available_from then raise exception 'This exam has not opened yet'; end if;
  if target.available_until is not null and now()>target.available_until then raise exception 'This exam has closed'; end if;
  if tg_op='INSERT' then
    if new.mark is not null or new.feedback is not null or new.grading_results is not null or new.question_marks is not null or new.comments is not null then raise exception 'Students cannot assign grades'; end if;
    new.started_at:=now();
    new.total_marks:=target.total_marks;
  else
    if old.submitted_at is not null or old.mark is not null then raise exception 'Submitted papers cannot be edited'; end if;
    if new.student_id is distinct from old.student_id or new.class_id is distinct from old.class_id or new.summative_id is distinct from old.summative_id
       or new.mark is distinct from old.mark or new.total_marks is distinct from old.total_marks or new.feedback is distinct from old.feedback or new.grading_results is distinct from old.grading_results or new.question_marks is distinct from old.question_marks or new.comments is distinct from old.comments then raise exception 'Students cannot change paper ownership or grades'; end if;
    new.started_at:=coalesce(old.started_at,now());
  end if;
  if new.submitted_at is not null then new.submitted_at:=now(); end if;
  return new;
end;
$function$;
revoke all on function "private"."guard_student_paper"() from PUBLIC,anon,authenticated;
grant execute on function "private"."guard_student_paper"() to "postgres";

CREATE OR REPLACE FUNCTION private.is_admin(permission text DEFAULT NULL::text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists(select 1 from public.users where auth_user_id=(select auth.uid()) and disabled_at is null and role='admin'
    and (permission is null or admin_permissions is null or coalesce((admin_permissions->>permission)::boolean,false)
      or (permission='can_manage_uni' and coalesce((admin_permissions->>'can_manage_universities')::boolean,false))));
$function$;
revoke all on function "private"."is_admin"(permission text) from PUBLIC,anon,authenticated;
grant execute on function "private"."is_admin"(permission text) to "postgres";
grant execute on function "private"."is_admin"(permission text) to "authenticated";
grant execute on function "private"."is_admin"(permission text) to "service_role";

CREATE OR REPLACE FUNCTION private.is_student_profile(target_id text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select auth.uid() is not null and exists(select 1 from public.users where id=target_id and role='student' and disabled_at is null);
$function$;
revoke all on function "private"."is_student_profile"(target_id text) from PUBLIC,anon,authenticated;
grant execute on function "private"."is_student_profile"(target_id text) to "postgres";
grant execute on function "private"."is_student_profile"(target_id text) to "authenticated";

CREATE OR REPLACE FUNCTION private.join_class_by_code(class_code text)
 RETURNS classes
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
$function$;
revoke all on function "private"."join_class_by_code"(class_code text) from PUBLIC,anon,authenticated;
grant execute on function "private"."join_class_by_code"(class_code text) to "postgres";
grant execute on function "private"."join_class_by_code"(class_code text) to "authenticated";
grant execute on function "private"."join_class_by_code"(class_code text) to "service_role";

CREATE OR REPLACE FUNCTION private.join_community_group(target_group text, group_password text DEFAULT ''::text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor text:=private.current_user_id(); target public.community_groups;
begin
  if actor is null then raise exception 'Authentication required'; end if;
  select * into target from public.community_groups where id=target_group;
  if not found or (target.is_private and coalesce(target.password,'')<>coalesce(group_password,'')) then raise exception 'Group or password is incorrect'; end if;
  insert into public.community_group_members(group_id,user_id) values(target_group,actor) on conflict(group_id,user_id) do nothing;
  return true;
end;
$function$;
revoke all on function "private"."join_community_group"(target_group text, group_password text) from PUBLIC,anon,authenticated;
grant execute on function "private"."join_community_group"(target_group text, group_password text) to "postgres";
grant execute on function "private"."join_community_group"(target_group text, group_password text) to "authenticated";
grant execute on function "private"."join_community_group"(target_group text, group_password text) to "service_role";

CREATE OR REPLACE FUNCTION private.like_post(target_post text)
 RETURNS text[]
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor text:=private.current_user_id(); old_likes text[]; new_likes text[];
begin
  if actor is null or not private.can_read_post(target_post) then raise exception 'Post unavailable'; end if;
  select likes into old_likes from public.uni_posts where id=target_post for update;
  new_likes:=case when actor=any(old_likes) then array_remove(old_likes,actor) else array_append(old_likes,actor) end;
  update public.uni_posts set likes=new_likes where id=target_post;
  return new_likes;
end;
$function$;
revoke all on function "private"."like_post"(target_post text) from PUBLIC,anon,authenticated;
grant execute on function "private"."like_post"(target_post text) to "postgres";
grant execute on function "private"."like_post"(target_post text) to "authenticated";
grant execute on function "private"."like_post"(target_post text) to "service_role";

CREATE OR REPLACE FUNCTION private.manages_class(target_class text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null and (private.is_admin('can_manage_classes') or exists(select 1 from public.classes where id=target_class and teacher_id=private.current_user_id()));
$function$;
revoke all on function "private"."manages_class"(target_class text) from PUBLIC,anon,authenticated;
grant execute on function "private"."manages_class"(target_class text) to "postgres";
grant execute on function "private"."manages_class"(target_class text) to "authenticated";
grant execute on function "private"."manages_class"(target_class text) to "service_role";

CREATE OR REPLACE FUNCTION private.manages_group(target_group text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null and (private.is_admin('can_manage_content') or exists(select 1 from public.community_groups where id=target_group and owner_id=private.current_user_id()));
$function$;
revoke all on function "private"."manages_group"(target_group text) from PUBLIC,anon,authenticated;
grant execute on function "private"."manages_group"(target_group text) to "postgres";
grant execute on function "private"."manages_group"(target_group text) to "authenticated";
grant execute on function "private"."manages_group"(target_group text) to "service_role";

CREATE OR REPLACE FUNCTION private.notify_profile_change()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare changed public.users;
begin
  if tg_op='DELETE' then changed:=old; else changed:=new; end if;
  if changed.auth_user_id is not null then
    perform realtime.send(jsonb_build_object('profile_id',changed.id),'profile_changed','focused:account:'||changed.auth_user_id::text,true);
  end if;
  perform realtime.send(jsonb_build_object('profile_id',changed.id),'profile_changed','focused:admin:users',true);
  return null;
end;
$function$;
revoke all on function "private"."notify_profile_change"() from PUBLIC,anon,authenticated;
grant execute on function "private"."notify_profile_change"() to "postgres";

CREATE OR REPLACE FUNCTION private.sync_auth_email()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if new.email is distinct from old.email then update public.users set email=lower(new.email) where auth_user_id=new.id; end if;
  return new;
end;
$function$;
revoke all on function "private"."sync_auth_email"() from PUBLIC,anon,authenticated;
grant execute on function "private"."sync_auth_email"() to "postgres";

CREATE OR REPLACE FUNCTION private.user_directory()
 RETURNS TABLE(id text, first_name text, surname text, username text, role text, avatar text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select u.id,u.first_name,u.surname,u.username,u.role,u.avatar from public.users u where (select auth.uid()) is not null and private.current_user_id() is not null and u.disabled_at is null;
$function$;
revoke all on function "private"."user_directory"() from PUBLIC,anon,authenticated;
grant execute on function "private"."user_directory"() to "postgres";
grant execute on function "private"."user_directory"() to "authenticated";
grant execute on function "private"."user_directory"() to "service_role";

CREATE OR REPLACE FUNCTION public.award_focus_points(profile_id text, points integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare result public.users;
begin
  if points<1 or points>100 then raise exception 'Invalid points'; end if;
  update public.users set xp=xp+points,level=floor((xp+points)/100.0)::integer+1 where id=profile_id and disabled_at is null returning * into result;
  if not found then raise exception 'Account not found'; end if;
  return jsonb_build_object('xp',result.xp,'level',result.level);
end;
$function$;
revoke all on function "public"."award_focus_points"(profile_id text, points integer) from PUBLIC,anon,authenticated;
grant execute on function "public"."award_focus_points"(profile_id text, points integer) to "postgres";
grant execute on function "public"."award_focus_points"(profile_id text, points integer) to "service_role";

CREATE OR REPLACE FUNCTION public.consume_ai_credit(profile_id text, credit_cost integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
$function$;
revoke all on function "public"."consume_ai_credit"(profile_id text, credit_cost integer) from PUBLIC,anon,authenticated;
grant execute on function "public"."consume_ai_credit"(profile_id text, credit_cost integer) to "postgres";
grant execute on function "public"."consume_ai_credit"(profile_id text, credit_cost integer) to "service_role";

CREATE OR REPLACE FUNCTION public.decide_community_request(actor_id text, request_id text, approve boolean, decision_note text DEFAULT ''::text, tag_style jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare actor public.users%rowtype; req public.community_requests%rowtype; created_id text;
begin
 select * into actor from public.users where id=actor_id and disabled_at is null for share;
 if not found or actor.role<>'admin' or (actor.admin_permissions is not null and coalesce((actor.admin_permissions->>'can_manage_community')::boolean,false)=false) then raise exception 'Administrator access is required' using errcode='42501'; end if;
 if length(coalesce(decision_note,''))>1000 then raise exception 'Decision note is too long'; end if;
 select * into req from public.community_requests where id=request_id for update;
 if not found then return jsonb_build_object('success',false,'error','Request not found','code','not_found'); end if;
 if req.status<>'pending' then return jsonb_build_object('success',false,'error','Another administrator already reviewed this request','code','already_reviewed','status',req.status); end if;
 if approve and not exists(select 1 from public.users where id=req.requester_id and disabled_at is null) then raise exception 'The requesting account is disabled'; end if;
 if approve then
   if req.kind='group_create' then
     insert into public.community_spaces(name,description,creator_id) values(req.payload->>'name',coalesce(req.payload->>'description',''),req.requester_id) returning id into created_id;
     insert into public.community_memberships(group_id,user_id,role) values(created_id,req.requester_id,'owner');
   elsif req.kind='group_join' then
     perform 1 from public.community_spaces where id=req.group_id and status='approved' for share;
     if not found then raise exception 'The group is unavailable'; end if;
     insert into public.community_memberships(group_id,user_id) values(req.group_id,req.requester_id) on conflict(group_id,user_id) do nothing;
     created_id:=req.group_id;
   elsif req.kind='notice' then
     insert into public.community_notices(title,body,author_id,approved_by) values(req.payload->>'title',req.payload->>'body',req.requester_id,actor_id) returning id into created_id;
   elsif req.kind='tag' then
     if tag_style is null then tag_style:=jsonb_build_object('label',req.payload->>'label','background','#dce9ff','color','#183a69','font','system','size',12,'radius',8); end if;
     insert into public.community_profiles(user_id,tag) values(req.requester_id,tag_style) on conflict(user_id) do update set tag=excluded.tag,updated_at=now();
     created_id:=req.requester_id;
   end if;
 end if;
 update public.community_requests set status=case when approve then 'approved' else 'rejected' end,reviewed_by=actor_id,review_note=coalesce(decision_note,''),reviewed_at=now() where id=request_id;
 return jsonb_build_object('success',true,'status',case when approve then 'approved' else 'rejected' end,'createdId',created_id);
end;
$function$;
revoke all on function "public"."decide_community_request"(actor_id text, request_id text, approve boolean, decision_note text, tag_style jsonb) from PUBLIC,anon,authenticated;
grant execute on function "public"."decide_community_request"(actor_id text, request_id text, approve boolean, decision_note text, tag_style jsonb) to "postgres";
grant execute on function "public"."decide_community_request"(actor_id text, request_id text, approve boolean, decision_note text, tag_style jsonb) to "service_role";

CREATE OR REPLACE FUNCTION public.enroll_class_student(target_class text, target_student text)
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$
  select private.enroll_class_student(target_class,target_student);
$function$;
revoke all on function "public"."enroll_class_student"(target_class text, target_student text) from PUBLIC,anon,authenticated;
grant execute on function "public"."enroll_class_student"(target_class text, target_student text) to "postgres";
grant execute on function "public"."enroll_class_student"(target_class text, target_student text) to "authenticated";
grant execute on function "public"."enroll_class_student"(target_class text, target_student text) to "service_role";

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare pending public.auth_account_links; requested_role text; first_name_value text; surname_value text;
begin
  select * into pending from public.auth_account_links where token::text=new.raw_user_meta_data->>'account_link_token' and lower(email)=lower(new.email) and created_at>now()-interval '1 hour';
  if found and pending.profile_id is not null then
    update public.users set auth_user_id=new.id where id=pending.profile_id and auth_user_id is null and lower(email)=lower(new.email);
    if not found then raise exception 'Existing account could not be linked'; end if;
  else
    requested_role:=case when pending.token is not null then pending.approved_role else coalesce(new.raw_user_meta_data->>'requested_role','student') end;
    if requested_role not in ('student','teacher','parent') and not (requested_role='admin' and pending.approved_role='admin') then requested_role:='student'; end if;
    first_name_value:=left(coalesce(new.raw_user_meta_data->>'first_name','Learner'),100);
    surname_value:=left(coalesce(new.raw_user_meta_data->>'surname',''),100);
    insert into public.users(id,auth_user_id,first_name,surname,username,email,role,avatar,admin_permissions)
      values(new.id::text,new.id,first_name_value,surname_value,coalesce(nullif(new.raw_user_meta_data->>'username',''),'learner_'||substr(new.id::text,1,8)),lower(new.email),requested_role,upper(left(first_name_value,1)||left(surname_value,1)),pending.admin_permissions);
  end if;
  if pending.token is not null then delete from public.auth_account_links where token=pending.token; end if;
  insert into public.user_credits(user_id) select id from public.users where auth_user_id=new.id on conflict(user_id) do nothing;
  return new;
end;
$function$;
revoke all on function "public"."handle_new_user"() from PUBLIC,anon,authenticated;
grant execute on function "public"."handle_new_user"() to "postgres";
grant execute on function "public"."handle_new_user"() to "service_role";

CREATE OR REPLACE FUNCTION public.join_class_by_code(class_code text)
 RETURNS classes
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.join_class_by_code(class_code); $function$;
revoke all on function "public"."join_class_by_code"(class_code text) from PUBLIC,anon,authenticated;
grant execute on function "public"."join_class_by_code"(class_code text) to "postgres";
grant execute on function "public"."join_class_by_code"(class_code text) to "authenticated";
grant execute on function "public"."join_class_by_code"(class_code text) to "service_role";

CREATE OR REPLACE FUNCTION public.join_community_group(target_group text, group_password text DEFAULT ''::text)
 RETURNS boolean
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.join_community_group(target_group,group_password); $function$;
revoke all on function "public"."join_community_group"(target_group text, group_password text) from PUBLIC,anon,authenticated;
grant execute on function "public"."join_community_group"(target_group text, group_password text) to "postgres";
grant execute on function "public"."join_community_group"(target_group text, group_password text) to "authenticated";
grant execute on function "public"."join_community_group"(target_group text, group_password text) to "service_role";

CREATE OR REPLACE FUNCTION public.like_post(target_post text)
 RETURNS text[]
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.like_post(target_post); $function$;
revoke all on function "public"."like_post"(target_post text) from PUBLIC,anon,authenticated;
grant execute on function "public"."like_post"(target_post text) to "postgres";
grant execute on function "public"."like_post"(target_post text) to "authenticated";
grant execute on function "public"."like_post"(target_post text) to "service_role";

CREATE OR REPLACE FUNCTION public.record_login(profile_id text)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$ declare actor public.users; today date:=(now() at time zone 'Asia/Tashkent')::date; new_streak integer; begin select * into actor from public.users where id=profile_id and disabled_at is null for update; if not found then raise exception 'Account not found'; end if; new_streak:=case when actor.last_login_date=today then actor.streak when actor.last_login_date=today-1 then actor.streak+1 else 1 end; update public.users set streak=new_streak,last_login_date=today,badges=case when new_streak in (3,7,30) and not ('STREAK_'||new_streak::text)=any(badges) then array_append(badges,'STREAK_'||new_streak::text) else badges end where id=profile_id; end; $function$;
revoke all on function "public"."record_login"(profile_id text) from PUBLIC,anon,authenticated;
grant execute on function "public"."record_login"(profile_id text) to "postgres";
grant execute on function "public"."record_login"(profile_id text) to "service_role";

CREATE OR REPLACE FUNCTION public.redeem_promo(profile_id text, promo_code text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare config public.system_settings; promos jsonb; promo jsonb; promo_index integer; reward integer;
begin
  if not exists(select 1 from public.users where id=profile_id and disabled_at is null) then raise exception 'Account not found'; end if;
  select * into config from public.system_settings where key='promocodes' for update;
  if not found then return jsonb_build_object('success',false,'error','Invalid promocode.'); end if;
  promos:=config.value::jsonb;
  select value,(ordinality-1)::integer into promo,promo_index from jsonb_array_elements(promos) with ordinality where upper(value->>'code')=upper(trim(promo_code)) limit 1;
  if promo is null then return jsonb_build_object('success',false,'error','Invalid promocode.'); end if;
  if coalesce(promo->'usedBy','[]'::jsonb) ? profile_id then return jsonb_build_object('success',false,'error','You already redeemed this code.'); end if;
  if coalesce((promo->>'maxUses')::integer,0)>0 and jsonb_array_length(coalesce(promo->'usedBy','[]'::jsonb)) >= (promo->>'maxUses')::integer then return jsonb_build_object('success',false,'error','This code has reached its redemption limit.'); end if;
  if promo->>'type'='credits' then
    reward:=coalesce((promo->>'amount')::integer,50);
    if reward<1 or reward>100000 then raise exception 'Invalid promotion reward'; end if;
    insert into public.user_credits(user_id,credits) values(profile_id,30+reward) on conflict(user_id) do update set credits=public.user_credits.credits+reward;
  elsif promo->>'type'='premium' then update public.users set is_premium=true where id=profile_id;
  else return jsonb_build_object('success',false,'error','This promocode is unavailable.'); end if;
  promo:=jsonb_set(promo,'{usedBy}',coalesce(promo->'usedBy','[]'::jsonb)||jsonb_build_array(profile_id));
  promos:=jsonb_set(promos,array[promo_index::text],promo);
  update public.system_settings set value=promos::text,updated_at=now() where key='promocodes';
  return jsonb_build_object('success',true,'message',case when reward is not null then 'Redeemed: +'||reward||' AI credits' else 'Premium status unlocked' end);
end;
$function$;
revoke all on function "public"."redeem_promo"(profile_id text, promo_code text) from PUBLIC,anon,authenticated;
grant execute on function "public"."redeem_promo"(profile_id text, promo_code text) to "postgres";
grant execute on function "public"."redeem_promo"(profile_id text, promo_code text) to "service_role";

CREATE OR REPLACE FUNCTION public.send_community_message(actor_id text, space_id text, message_body text, reply_id text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare actor public.users%rowtype; result public.community_messages%rowtype;
begin
 select * into actor from public.users where id=actor_id and disabled_at is null for share;
 if not found then raise exception 'An active account is required' using errcode='42501'; end if;
 if actor.role<>'admin' and exists(select 1 from public.role_permissions where role=actor.role and feature_key='access_community' and enabled=false) then raise exception 'Community access is disabled' using errcode='42501'; end if;
 perform 1 from public.community_spaces where id=space_id and status='approved' for share;
 if not found then raise exception 'The group is unavailable'; end if;
 if not(actor.role='admin' and (actor.admin_permissions is null or coalesce((actor.admin_permissions->>'can_manage_community')::boolean,false))) then
   perform 1 from public.community_memberships where group_id=space_id and user_id=actor_id for share;
   if not found then raise exception 'Request access before posting' using errcode='42501'; end if;
 end if;
 if reply_id is not null and not exists(select 1 from public.community_messages where id=reply_id and group_id=space_id and removed_at is null) then raise exception 'The replied message is unavailable'; end if;
 insert into public.community_messages(group_id,author_id,body,reply_to) values(space_id,actor_id,message_body,reply_id) returning * into result;
 return to_jsonb(result);
end;
$function$;
revoke all on function "public"."send_community_message"(actor_id text, space_id text, message_body text, reply_id text) from PUBLIC,anon,authenticated;
grant execute on function "public"."send_community_message"(actor_id text, space_id text, message_body text, reply_id text) to "postgres";
grant execute on function "public"."send_community_message"(actor_id text, space_id text, message_body text, reply_id text) to "service_role";

CREATE OR REPLACE FUNCTION public.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;
revoke all on function "public"."set_updated_at"() from PUBLIC,anon,authenticated;
grant execute on function "public"."set_updated_at"() to PUBLIC;
grant execute on function "public"."set_updated_at"() to "postgres";
grant execute on function "public"."set_updated_at"() to "anon";
grant execute on function "public"."set_updated_at"() to "authenticated";
grant execute on function "public"."set_updated_at"() to "service_role";

CREATE OR REPLACE FUNCTION public.submit_contact_request(request_data jsonb, owner_id text, throttle_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare existing public.contact_requests%rowtype; new_row public.contact_requests%rowtype;
begin
 if throttle_key is null or length(throttle_key)<>64 then raise exception 'Invalid request throttle'; end if;
 if owner_id is not null and not exists(select 1 from public.users where id=owner_id and disabled_at is null) then raise exception 'Active account required' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(throttle_key,0));
 select * into existing from public.contact_requests where id=(request_data->>'id')::uuid;
 if found then
  if existing.user_id is distinct from owner_id or existing.sender_name is distinct from request_data->>'sender_name' or existing.sender_email is distinct from request_data->>'sender_email' or existing.subject is distinct from request_data->>'subject' or existing.message is distinct from request_data->>'message' then raise exception 'Request reference already used' using errcode='23505'; end if;
  return jsonb_build_object('id',existing.id,'deliveryStatus',existing.delivery_status,'duplicate',true);
 end if;
 if (select count(*) from public.contact_requests where rate_key=throttle_key and created_at>now()-interval '1 hour')>=5 then raise exception 'Contact request limit reached' using errcode='P0001'; end if;
 insert into public.contact_requests(id,user_id,sender_name,sender_email,subject,message,rate_key) values((request_data->>'id')::uuid,owner_id,request_data->>'sender_name',request_data->>'sender_email',request_data->>'subject',request_data->>'message',throttle_key) returning * into new_row;
 return jsonb_build_object('id',new_row.id,'deliveryStatus',new_row.delivery_status,'duplicate',false);
end; $function$;
revoke all on function "public"."submit_contact_request"(request_data jsonb, owner_id text, throttle_key text) from PUBLIC,anon,authenticated;
grant execute on function "public"."submit_contact_request"(request_data jsonb, owner_id text, throttle_key text) to "postgres";
grant execute on function "public"."submit_contact_request"(request_data jsonb, owner_id text, throttle_key text) to "service_role";

CREATE OR REPLACE FUNCTION public.user_directory()
 RETURNS TABLE(id text, first_name text, surname text, username text, role text, avatar text)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$ select * from private.user_directory(); $function$;
revoke all on function "public"."user_directory"() from PUBLIC,anon,authenticated;
grant execute on function "public"."user_directory"() to "postgres";
grant execute on function "public"."user_directory"() to "authenticated";
grant execute on function "public"."user_directory"() to "service_role";

