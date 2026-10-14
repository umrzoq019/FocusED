-- Exported from applied cloud migration history; runtime data excluded.
drop policy settings_read on public.system_settings;

create policy settings_public_read on public.system_settings for select to anon using(key not like 'api_%' and key not like '%secret%' and key not like '%token%' and key not like 'promo%');

create policy settings_member_read on public.system_settings for select to authenticated using(key not like 'api_%' and key not like '%secret%' and key not like '%token%' and (key not like 'promo%' or private.is_admin('can_manage_settings')));

create policy auth_account_links_service_only on public.auth_account_links for all to service_role using(true) with check(true);

alter function public.join_class_by_code(text) set schema private;

alter function public.join_community_group(text,text) set schema private;

alter function public.like_post(text) set schema private;

alter function public.user_directory() set schema private;

create function public.join_class_by_code(class_code text) returns public.classes language sql security invoker set search_path='' as $$ select private.join_class_by_code(class_code); $$;

create function public.join_community_group(target_group text,group_password text default '') returns boolean language sql security invoker set search_path='' as $$ select private.join_community_group(target_group,group_password); $$;

create function public.like_post(target_post text) returns text[] language sql security invoker set search_path='' as $$ select private.like_post(target_post); $$;

create function public.user_directory() returns table(id text,first_name text,surname text,username text,role text,avatar text) language sql stable security invoker set search_path='' as $$ select * from private.user_directory(); $$;

revoke execute on function public.join_class_by_code(text),public.join_community_group(text,text),public.like_post(text),public.user_directory() from public,anon;

grant execute on function public.join_class_by_code(text),public.join_community_group(text,text),public.like_post(text),public.user_directory() to authenticated;
