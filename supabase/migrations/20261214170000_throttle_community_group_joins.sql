-- Private groups are joined with an invitation code. The join function had no limit on guesses,
-- so a signed-in account could try codes without end. Record failed attempts and refuse after
-- ten wrong codes in fifteen minutes. A wrong code now returns false instead of raising, so the
-- attempt record is kept (an exception would roll it back).
create table if not exists private.group_join_attempts (
    user_id text not null,
    group_id text not null,
    attempted_at timestamptz not null default now()
);
create index if not exists group_join_attempts_user_time_idx on private.group_join_attempts (user_id, attempted_at desc);
revoke all on private.group_join_attempts from public, anon, authenticated;

create or replace function public.join_community_group(target_group text, group_password text default ''::text)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
    actor text := private.current_user_id();
    target public.community_groups%rowtype;
begin
    if actor is null then raise exception 'Authentication required' using errcode = '42501'; end if;
    if (select count(*) from private.group_join_attempts a where a.user_id = actor and a.attempted_at > now() - interval '15 minutes') >= 10 then
        raise exception 'Too many incorrect codes. Try again in 15 minutes.' using errcode = '54000';
    end if;
    select * into target from public.community_groups where id = target_group for share;
    if not found or not target.is_private or coalesce(target.password, '') = '' or target.password <> coalesce(group_password, '') then
        insert into private.group_join_attempts (user_id, group_id) values (actor, left(coalesce(target_group, ''), 120));
        delete from private.group_join_attempts a where a.attempted_at < now() - interval '1 day';
        return false;
    end if;
    insert into public.community_group_members (group_id, user_id) values (target_group, actor) on conflict (group_id, user_id) do nothing;
    return true;
end;
$function$;
