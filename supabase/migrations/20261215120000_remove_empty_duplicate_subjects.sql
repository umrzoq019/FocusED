-- Remove legacy exam subjects that have units but no lessons, questions or
-- flashcards. Each one duplicates a subject that has real content, and
-- learners saw them as empty entries in the subject list.
-- Guarded: a subject is only deleted if it still has no content and no course link.
delete from public.prep_subjects s
where s.id in (
  'sub_1772034542168k8nodt', -- A-level "Mathematics - 9709"
  'sub_1772096271289m03l5h', -- A-level "Mathematics Statistics"
  'sub_17720346186599pm8dk', -- A-level "Computer Science - 9618"
  'sub_ielts_acad',          -- IELTS "Academic"
  'sub_igcse_phys'           -- IGCSE "Physics"
)
and not exists (
  select 1 from public.prep_units u
  join public.prep_materials m on m.unit_id = u.id
  where u.subject_id = s.id
)
and not exists (
  select 1 from public.prep_units u
  join public.prep_questions q on q.unit_id = u.id
  where u.subject_id = s.id
)
and not exists (
  select 1 from public.prep_flashcards f
  where f.subject_id = s.id
     or f.unit_id in (select u.id from public.prep_units u where u.subject_id = s.id)
)
and not exists (
  select 1 from public.course_prep_subjects c where c.subject_id = s.id
);
