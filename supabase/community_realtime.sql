-- Realtime carries changes from public group content only. Approval requests,
-- membership records, publisher grants and profile contacts stay unpublished.
do $$
begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') then
   if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='community_spaces') then
     alter publication supabase_realtime add table public.community_spaces;
   end if;
   if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='community_messages') then
     alter publication supabase_realtime add table public.community_messages;
   end if;
   if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='community_notices') then
     alter publication supabase_realtime add table public.community_notices;
   end if;
 end if;
end;
$$;
