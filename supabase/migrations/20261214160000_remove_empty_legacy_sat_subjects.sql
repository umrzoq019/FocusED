-- The SAT library listed seven early placeholder subjects next to the complete Digital SAT
-- Mathematics and Reading and Writing subjects. They held units but no materials, questions,
-- flashcards or course links, and one name was misspelled ("Standart"). Remove only SAT
-- subjects that are still empty, so nothing a learner can open is lost.
delete from public.prep_subjects s
where s.exam_type = 'SAT'
  and s.name in ('Algebra(Math)', 'SAT Advanced Math', 'SAT EBRW Craft and Structure', 'SAT EBRW Expression of Ideas',
                 'SAT EBRW Information and Ideas', 'SAT Math Geometry and Trigonometry', 'Standart English Conventions')
  and not exists (select 1 from public.course_prep_subjects c where c.subject_id = s.id)
  and not exists (
    select 1 from public.prep_units u
    where u.subject_id = s.id
      and (exists (select 1 from public.prep_materials m where m.unit_id = u.id)
        or exists (select 1 from public.prep_questions q where q.unit_id = u.id)
        or exists (select 1 from public.prep_flashcards f where f.unit_id = u.id))
  );
