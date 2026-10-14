-- Applied cloud migration 20261012153252: private_contact_inbox_and_atomic_submission
-- Exported from the connected project on 13 October 2026.

create table public.contact_requests (
 id uuid primary key,
 user_id text references public.users(id) on delete set null,
 sender_name text not null check(length(trim(sender_name)) between 2 and 100),
 sender_email text not null check(length(sender_email) between 3 and 254),
 subject text not null check(length(trim(subject)) between 3 and 160),
 message text not null check(length(trim(message)) between 10 and 8000),
 rate_key text not null,
 created_at timestamptz not null default now(),
 delivery_status text not null default 'queued' check(delivery_status in('queued','sending','sent','failed','uncertain')),
 provider_id text, sent_at timestamptz,
 admin_status text not null default 'new' check(admin_status in('new','in_progress','resolved'))
);
create index contact_requests_user_idx on public.contact_requests(user_id,created_at desc);
create index contact_requests_inbox_idx on public.contact_requests(admin_status,created_at desc,id);
create index contact_requests_rate_idx on public.contact_requests(rate_key,created_at desc);
alter table public.contact_requests enable row level security;
revoke all on public.contact_requests from public,anon,authenticated;
grant all on public.contact_requests to service_role;
grant select(id,user_id,sender_name,sender_email,subject,message,created_at,delivery_status,provider_id,sent_at,admin_status) on public.contact_requests to authenticated;
create policy own_or_support_contact_read on public.contact_requests for select to authenticated using(user_id=(select private.current_user_id()) or (select private.is_admin('can_manage_support')));

create function public.submit_contact_request(request_data jsonb, owner_id text, throttle_key text)
returns jsonb language plpgsql security invoker set search_path='' as $$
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
end; $$;
revoke all on function public.submit_contact_request(jsonb,text,text) from public,anon,authenticated;
grant execute on function public.submit_contact_request(jsonb,text,text) to service_role;

