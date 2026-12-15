-- The Physics 9702 AS units had a single "lesson" that was only a link to a site's homepage,
-- labelled "general link, not a topic page". Each unit now has a full FocusED lesson, so remove them.
delete from public.prep_materials m
using public.prep_units u
where m.unit_id = u.id
  and u.subject_id = 'sub_alevel_phys'
  and m.title like '%general link, not a topic page%'
  and exists (select 1 from public.prep_materials l where l.unit_id = u.id and l.id like 'focused-9702as-lesson-%');
