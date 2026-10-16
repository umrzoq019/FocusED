alter table public.prep_materials add column if not exists sort_order integer;
alter table public.prep_materials add constraint prep_materials_sort_order_range check(sort_order is null or sort_order between 0 and 100000);
create index if not exists prep_materials_unit_study_order_idx on public.prep_materials(unit_id,sort_order,id);
