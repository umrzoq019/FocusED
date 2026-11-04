alter table public.universities add column if not exists provenance jsonb not null default '{}'::jsonb;
alter table public.universities add constraint universities_provenance_object check (jsonb_typeof(provenance) = 'object' and octet_length(provenance::text) <= 16000);
comment on column public.universities.provenance is 'Admin-editable provenance and dated institutional figures. Release dates are separate from measurement periods. No student data.';
