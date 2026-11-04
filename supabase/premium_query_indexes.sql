-- Cover account histories and new foreign keys without changing access rules.
begin;
create index if not exists focused_premium_orders_owner_time on public.premium_orders(user_id,created_at desc);
create index if not exists focused_premium_orders_reviewer on public.premium_orders(decided_by);
create index if not exists focused_premium_orders_promotion on public.premium_orders(promo_code);
create index if not exists focused_premium_redemptions_order on public.premium_redemptions(order_id);
commit;
