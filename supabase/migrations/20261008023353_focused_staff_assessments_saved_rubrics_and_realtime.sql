-- Exported from applied cloud migration history; runtime data excluded.
alter table public.exams add column if not exists mark_scheme jsonb;

drop policy summatives_read on public.summatives;

create policy summatives_read on public.summatives for select to authenticated using(private.manages_class(class_id));

drop policy papers_read on public.student_papers;

drop policy papers_insert on public.student_papers;

drop policy papers_student_draft_update on public.student_papers;

drop policy papers_teacher_update on public.student_papers;

drop policy papers_teacher_delete on public.student_papers;

create policy papers_staff on public.student_papers for all to authenticated using(private.manages_class(class_id)) with check(private.manages_class(class_id));

do $$ declare table_name text; begin foreach table_name in array array['courses','course_subtopics','course_lectures','prep_subjects','prep_units','prep_materials','prep_questions','prep_flashcards','universities','messages','classes','user_courses','role_permissions','system_settings'] loop if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename=table_name) then execute format('alter publication supabase_realtime add table public.%I',table_name); end if; end loop; end $$;
