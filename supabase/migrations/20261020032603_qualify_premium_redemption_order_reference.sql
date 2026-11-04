-- Correct the parameter/column name collision in rejected-promotion cleanup.
-- Function-only follow-up to the already-applied premium membership migration.
begin;
create or replace function public.focused_decide_order(actor_id text,order_id uuid,approve boolean,decision_text text default '') returns jsonb language plpgsql set search_path='' as $$
declare actor public.users; purchase public.premium_orders; months integer; recipient text;
begin
 select * into actor from public.users where id=actor_id and role='admin' and disabled_at is null;
 if not found or actor.admin_permissions is not null and not coalesce((actor.admin_permissions->>'can_manage_settings')::boolean,false) then raise exception 'Administrator permission required'; end if;
 select user_id into recipient from public.premium_orders where id=order_id;
 -- Match create/deletion lock ordering and never grant a closed account access.
 perform 1 from public.users where id=recipient and disabled_at is null for update;
 if not found then raise exception 'The requesting account is unavailable'; end if;
 select * into purchase from public.premium_orders where id=order_id for update;
 if not found or purchase.status<>'pending' then raise exception 'This request has already been decided'; end if;
 update public.premium_orders set status=case when approve then 'approved' else 'rejected' end,decided_by=actor_id,decision_note=left(decision_text,1000),decided_at=now() where id=order_id;
 if approve then
  months:=case when purchase.plan='annual' then 12 else 1 end;
  insert into public.premium_memberships(user_id,expires_at) values(purchase.user_id,now()+make_interval(months=>months)) on conflict(user_id) do update set expires_at=greatest(now(),public.premium_memberships.expires_at)+make_interval(months=>months),updated_at=now();
 elsif purchase.promo_code is not null then
  delete from public.premium_redemptions r where r.code=purchase.promo_code and r.user_id=purchase.user_id and r.order_id=purchase.id;
  if found then update public.premium_promo_codes set used_count=greatest(0,used_count-1) where code=purchase.promo_code; end if;
 end if;
 return jsonb_build_object('success',true);
end; $$;
commit;
