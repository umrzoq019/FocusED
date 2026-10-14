-- Applied cloud migration 20261012153044: approved_public_community_and_profile_tags
-- Exported from the connected project on 13 October 2026.

-- Public groups are separate from classroom-private public.community_groups.
-- Browser roles can read safe projections only. Checked server mutations and
-- atomic approval routines use service_role; no public SECURITY DEFINER RPCs.
create table public.community_spaces (
 id text primary key default gen_random_uuid()::text,
 name text not null check(length(trim(name)) between 1 and 80),
 description text not null default '' check(length(description)<=2000),
 creator_id text references public.users(id) on delete set null,
 status text not null default 'approved' check(status in('approved','archived')),
 created_at timestamptz not null default now()
);
create table public.community_memberships (
 group_id text not null references public.community_spaces(id) on delete cascade,
 user_id text not null references public.users(id) on delete cascade,
 role text not null default 'member' check(role in('member','moderator','owner')),
 joined_at timestamptz not null default now(), primary key(group_id,user_id)
);
create index community_memberships_user_idx on public.community_memberships(user_id,group_id);
create table public.community_messages (
 id text primary key default gen_random_uuid()::text,
 group_id text not null references public.community_spaces(id) on delete cascade,
 author_id text references public.users(id) on delete set null,
 body text not null check(length(trim(body)) between 1 and 4000),
 reply_to text references public.community_messages(id) on delete set null,
 created_at timestamptz not null default now(), updated_at timestamptz, removed_at timestamptz
);
create index community_messages_group_cursor_idx on public.community_messages(group_id,created_at desc,id desc);
create index community_messages_author_idx on public.community_messages(author_id);
create index community_messages_reply_idx on public.community_messages(reply_to);
create table public.community_requests (
 id text primary key default gen_random_uuid()::text,
 requester_id text not null references public.users(id) on delete cascade,
 kind text not null check(kind in('group_create','group_join','notice','tag')),
 group_id text references public.community_spaces(id) on delete cascade,
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=20000),
 status text not null default 'pending' check(status in('pending','approved','rejected')),
 reviewed_by text references public.users(id) on delete set null,
 review_note text not null default '' check(length(review_note)<=1000),
 created_at timestamptz not null default now(), reviewed_at timestamptz,
 check((kind='group_join')=(group_id is not null))
);
create unique index community_requests_pending_once_idx on public.community_requests(requester_id,kind,coalesce(group_id,'')) where status='pending';
create index community_requests_queue_idx on public.community_requests(status,created_at,id);
create index community_requests_requester_idx on public.community_requests(requester_id,created_at desc);
create index community_requests_group_idx on public.community_requests(group_id);
create index community_requests_reviewer_idx on public.community_requests(reviewed_by);
create table public.community_notices (
 id text primary key default gen_random_uuid()::text,
 title text not null check(length(trim(title)) between 1 and 160),
 body text not null check(length(trim(body)) between 1 and 10000),
 author_id text references public.users(id) on delete set null,
 approved_by text references public.users(id) on delete set null,
 published_at timestamptz not null default now(), updated_at timestamptz,
 archived_at timestamptz
);
create index community_notices_cursor_idx on public.community_notices(published_at desc,id desc) where archived_at is null;
create index community_notices_author_idx on public.community_notices(author_id);
create index community_notices_approver_idx on public.community_notices(approved_by);
create table public.community_publishers (
 user_id text primary key references public.users(id) on delete cascade,
 granted_by text references public.users(id) on delete set null,
 created_at timestamptz not null default now()
);
create index community_publishers_granter_idx on public.community_publishers(granted_by);
create table public.community_profiles (
 user_id text primary key references public.users(id) on delete cascade,
 social_links jsonb not null default '{}'::jsonb check(jsonb_typeof(social_links)='object' and octet_length(social_links::text)<=12000),
 share_links boolean not null default false,
 tag jsonb check(tag is null or (jsonb_typeof(tag)='object' and tag ?& array['label','background','color','font','size','radius'] and length(trim(tag->>'label')) between 1 and 32 and tag->>'background' ~ '^#[0-9a-fA-F]{6}$' and tag->>'color' ~ '^#[0-9a-fA-F]{6}$' and tag->>'font' in('system','serif','mono') and jsonb_typeof(tag->'size')='number' and jsonb_typeof(tag->'radius')='number' and (tag->>'size')::integer between 10 and 20 and (tag->>'radius')::integer between 0 and 24)),
 updated_at timestamptz not null default now()
);
alter table public.community_spaces enable row level security;
alter table public.community_memberships enable row level security;
alter table public.community_messages enable row level security;
alter table public.community_requests enable row level security;
alter table public.community_notices enable row level security;
alter table public.community_publishers enable row level security;
alter table public.community_profiles enable row level security;
revoke all on public.community_spaces,public.community_memberships,public.community_messages,public.community_requests,public.community_notices,public.community_publishers,public.community_profiles from public,anon,authenticated;
grant all on public.community_spaces,public.community_memberships,public.community_messages,public.community_requests,public.community_notices,public.community_publishers,public.community_profiles to service_role;
grant select on public.community_spaces,public.community_messages,public.community_notices to anon,authenticated;
create policy public_approved_spaces on public.community_spaces for select to anon,authenticated using(status='approved');
create policy public_approved_messages on public.community_messages for select to anon,authenticated using(removed_at is null and exists(select 1 from public.community_spaces g where g.id=group_id and g.status='approved'));
create policy public_approved_notices on public.community_notices for select to anon,authenticated using(archived_at is null);

-- The API passes an actor only after native JWT verification. This routine also
-- rechecks active membership, feature permission and administrator grants.
create function public.decide_community_request(actor_id text, request_id text, approve boolean, decision_note text default '', tag_style jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare actor public.users%rowtype; req public.community_requests%rowtype; created_id text;
begin
 select * into actor from public.users where id=actor_id and disabled_at is null for share;
 if not found or actor.role<>'admin' or (actor.admin_permissions is not null and coalesce((actor.admin_permissions->>'can_manage_community')::boolean,false)=false) then raise exception 'Administrator access is required' using errcode='42501'; end if;
 if length(coalesce(decision_note,''))>1000 then raise exception 'Decision note is too long'; end if;
 select * into req from public.community_requests where id=request_id for update;
 if not found then return jsonb_build_object('success',false,'error','Request not found','code','not_found'); end if;
 if req.status<>'pending' then return jsonb_build_object('success',false,'error','Another administrator already reviewed this request','code','already_reviewed','status',req.status); end if;
 if not exists(select 1 from public.users where id=req.requester_id and disabled_at is null) then raise exception 'The requesting account is disabled'; end if;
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
$$;
revoke all on function public.decide_community_request(text,text,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.decide_community_request(text,text,boolean,text,jsonb) to service_role;

create function public.send_community_message(actor_id text, space_id text, message_body text, reply_id text default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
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
$$;
revoke all on function public.send_community_message(text,text,text,text) from public,anon,authenticated;
grant execute on function public.send_community_message(text,text,text,text) to service_role;

