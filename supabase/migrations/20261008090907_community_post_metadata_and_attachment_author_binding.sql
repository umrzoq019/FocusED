-- Exported from applied cloud migration history; runtime data excluded.
alter table public.uni_posts add column if not exists type text default 'application';

alter table public.uni_posts add column if not exists edu_level text;

alter table public.uni_posts add column if not exists university text;

alter table public.uni_posts add column if not exists status text;

alter table public.uni_posts add constraint focused_post_type_check check(type is null or type in ('','application','essay','resource','discussion'));

alter table public.uni_posts add constraint focused_post_education_check check(edu_level is null or edu_level in ('','IGCSE','SAT','IELTS','A-levels','High School','Gap Year','Bachelor','Masters'));

alter table public.uni_posts add constraint focused_post_status_check check(status is null or status in ('','applied','accepted','rejected','studying'));

drop policy if exists focused_attachments_read on storage.objects;

create policy focused_attachments_read on storage.objects for select to authenticated using(
  bucket_id='attachments' and (
    (storage.foldername(storage.objects.name))[1]=private.current_user_id()
    or exists(select 1 from public.messages m
      where m.from_id=(storage.foldername(storage.objects.name))[1]
        and m.attachments @> jsonb_build_array(jsonb_build_object('bucket','attachments','path',storage.objects.name)))
    or exists(select 1 from public.uni_posts p
      where p.author_id=(storage.foldername(storage.objects.name))[1]
        and p.attachments @> jsonb_build_array(jsonb_build_object('bucket','attachments','path',storage.objects.name)))));
