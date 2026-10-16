do $$ begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='course_prep_subjects') then
    alter publication supabase_realtime add table public.course_prep_subjects;
  end if;
end $$;
