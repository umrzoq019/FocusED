-- One catalogue: every exam-preparation subject is also an enrollable course, named after its subject.
-- Seven subjects had no course, so they could not be added to My courses; five linked courses carried old
-- names ("Selected Units", "0610 supplement") that no longer matched the subject they open.

insert into public.courses (id, code, name, description, metadata)
select md5('focused-subject-course-' || s.id)::uuid,
       'FOCUSED-SUBJECT-' || upper(regexp_replace(s.id, '[^a-zA-Z0-9]+', '-', 'g')),
       s.name,
       format('%s units of lessons, practice questions and flashcards. This course opens the %s exam preparation subject.',
              (select count(*) from public.prep_units u where u.subject_id = s.id), s.name),
       jsonb_build_object('qualification', s.exam_type, 'prepSubject', s.id, 'units', (select count(*) from public.prep_units u where u.subject_id = s.id))
from public.prep_subjects s
where not exists (select 1 from public.course_prep_subjects l where l.subject_id = s.id)
on conflict (id) do nothing;

insert into public.course_prep_subjects (course_id, subject_id)
select md5('focused-subject-course-' || s.id)::uuid, s.id
from public.prep_subjects s
where not exists (select 1 from public.course_prep_subjects l where l.subject_id = s.id)
  and exists (select 1 from public.courses c where c.id = md5('focused-subject-course-' || s.id)::uuid)
on conflict do nothing;

with renamed as (
    select c.id, s.name, (select count(*) from public.prep_units u where u.subject_id = s.id) as units
    from public.courses c
    join public.course_prep_subjects l on l.course_id = c.id
    join public.prep_subjects s on s.id = l.subject_id
    where s.id in ('sub_1772034524775pfum2i', 'sub_alevel_chem', 'sub_alevel_phys')
       or c.name ilike '%supplement%'
)
update public.courses c
set name = case
        when r.name ilike 'Biology (9700)' then 'Cambridge AS & A Level Biology 9700'
        when r.name ilike 'Chemistry (9701)' then 'Cambridge AS & A Level Chemistry 9701'
        when r.name ilike 'Physics (9702)' then 'Cambridge AS & A Level Physics 9702'
        else r.name end,
    description = format('%s units of lessons, practice questions and flashcards, matching the %s exam preparation subject.', r.units, r.name),
    metadata = coalesce(c.metadata, '{}'::jsonb)
        || jsonb_build_object('units', r.units, 'scope', format('%s units of lessons, practice questions and flashcards.', r.units)),
    updated_at = now()
from renamed r
where c.id = r.id;
