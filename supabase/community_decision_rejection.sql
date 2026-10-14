-- Rejecting a stale request remains available when its requester is disabled.
-- Approval still requires an active requester; atomicity and service-only access remain.
create or replace function public.decide_community_request(actor_id text, request_id text, approve boolean, decision_note text default '', tag_style jsonb default null)
returns jsonb language plpgsql security invoker set search_path='' as $$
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
$$;
revoke all on function public.decide_community_request(text,text,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.decide_community_request(text,text,boolean,text,jsonb) to service_role;

