-- Explicit group deletion must delete its discussions, never publish them.
-- Classroom archiving preserves the existing group and therefore does not run this cascade.
begin;
alter table public.uni_posts drop constraint uni_posts_group_id_fkey;
alter table public.uni_posts add constraint uni_posts_group_id_fkey
  foreign key (group_id) references public.community_groups(id) on delete cascade;
commit;
