-- Middle-50% SAT section scores per university, read from the College Scorecard
-- figures already stored in universities.provenance. A thin view so the catalog
-- API can compare a student's score without loading every figure.
create or replace view public.university_sat_ranges
with (security_invoker = true) as
select u.id as university_id,
       max((f->>'value')::numeric) filter (where f->>'metric' = 'SATVR25') as vr25,
       max((f->>'value')::numeric) filter (where f->>'metric' = 'SATMT25') as mt25,
       max((f->>'value')::numeric) filter (where f->>'metric' = 'SATVR75') as vr75,
       max((f->>'value')::numeric) filter (where f->>'metric' = 'SATMT75') as mt75,
       max(f->>'period') filter (where f->>'metric' = 'SATVR25') as period
from public.universities u
cross join lateral jsonb_array_elements(case when jsonb_typeof(u.provenance->'figures') = 'array' then u.provenance->'figures' else '[]'::jsonb end) f
where f->>'metric' in ('SATVR25', 'SATMT25', 'SATVR75', 'SATMT75')
  and jsonb_typeof(f->'value') = 'number'
group by u.id;

grant select on public.university_sat_ranges to anon, authenticated;
