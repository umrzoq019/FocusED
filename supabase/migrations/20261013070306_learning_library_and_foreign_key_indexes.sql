-- Cover the library's selected-unit reads and existing foreign-key cascades.
create index if not exists course_lectures_subtopic_order_idx on public.course_lectures(subtopic_id,ord,id);
create index if not exists course_subtopics_course_order_idx on public.course_subtopics(course_id,ord,id);
create index if not exists prep_materials_unit_idx on public.prep_materials(unit_id,id);
create index if not exists prep_questions_unit_idx on public.prep_questions(unit_id,id);
create index if not exists courses_teacher_idx on public.courses(teacher_id);
create index if not exists user_courses_course_idx on public.user_courses(course_id);
create index if not exists mistake_logs_user_idx on public.mistake_logs(user_id);
create index if not exists auth_account_links_profile_idx on public.auth_account_links(profile_id);
-- Verified identical to idx_classes_teacher_id and not a constraint index.
-- Keep the existing covering index; remove only its redundant duplicate.
drop index if exists public.classes_teacher_idx;
