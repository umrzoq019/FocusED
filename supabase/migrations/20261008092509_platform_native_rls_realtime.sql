-- Exported from applied cloud migration history; runtime data excluded.
-- Only platform public tables with native RLS are published; Storage and Auth stay excluded.
do $$
declare target_table text;
begin
  if exists(select 1 from pg_publication where pubname='supabase_realtime') then
    foreach target_table in array array['system_settings','role_permissions','courses','course_subtopics','course_lectures','prep_subjects','prep_units','prep_materials','prep_questions','prep_flashcards','classes','class_students','summatives','student_papers','parent_student_links','messages','uni_posts','post_comments','community_groups','community_group_members','user_courses','user_credits','uni_journeys'] loop
      if not exists(select 1 from pg_tables where schemaname='public' and tablename=target_table and rowsecurity) then
        raise exception 'Realtime table requires native RLS: %',target_table;
      end if;
      if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=target_table) then
        execute format('alter publication supabase_realtime add table public.%I',target_table);
      end if;
    end loop;
  end if;
end;
$$;
