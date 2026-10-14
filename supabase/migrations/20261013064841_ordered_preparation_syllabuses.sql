-- Applied cloud migration 20261013064841: ordered_preparation_syllabuses
-- Exported from the connected project on 13 October 2026.

-- One source of order for both admin editing and the preparation library.
alter table public.prep_units add column if not exists ord integer not null default 0 check (ord >= 0);
create index if not exists prep_units_subject_order_idx on public.prep_units(subject_id,ord,id);
-- These fifteen records were just published by the completed SAT/IELTS import.
-- Earlier administrator edits and all other preparation records are preserved.
update public.prep_units set ord = case
 when id = 'focused-international-v1-unit-sat-mathematics-algebra' then 1
 when id = 'focused-international-v1-unit-sat-mathematics-advanced-math' then 2
 when id = 'focused-international-v1-unit-sat-mathematics-problem-solving-data' then 3
 when id = 'focused-international-v1-unit-sat-mathematics-geometry-trigonometry' then 4
 when id = 'focused-international-v1-unit-sat-reading-writing-information-ideas' then 1
 when id = 'focused-international-v1-unit-sat-reading-writing-craft-structure' then 2
 when id = 'focused-international-v1-unit-sat-reading-writing-expression-ideas' then 3
 when id = 'focused-international-v1-unit-sat-reading-writing-standard-english' then 4
 when id = 'focused-international-v1-unit-ielts-academic-listening-listening-evidence' then 1
 when id = 'focused-international-v1-unit-ielts-academic-reading-reading-evidence' then 1
 when id = 'focused-international-v1-unit-ielts-academic-writing-task-one-data' then 1
 when id = 'focused-international-v1-unit-ielts-academic-writing-task-one-process-map' then 2
 when id = 'focused-international-v1-unit-ielts-academic-writing-task-two-argument' then 3
 when id = 'focused-international-v1-unit-ielts-academic-speaking-part-one-interview' then 1
 when id = 'focused-international-v1-unit-ielts-academic-speaking-long-turn-discussion' then 2
 else ord end
where ord = 0 and id like 'focused-international-v1-unit-%' and subject_id in
 ('focused-international-v1-subject-sat-mathematics','focused-international-v1-subject-sat-reading-writing','focused-international-v1-subject-ielts-academic-listening','focused-international-v1-subject-ielts-academic-reading','focused-international-v1-subject-ielts-academic-writing','focused-international-v1-subject-ielts-academic-speaking');

