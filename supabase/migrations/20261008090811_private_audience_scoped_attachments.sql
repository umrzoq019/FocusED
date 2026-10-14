-- Exported from applied cloud migration history; runtime data excluded.
alter table public.messages add column if not exists attachments jsonb not null default '[]';

alter table public.uni_posts add column if not exists attachments jsonb not null default '[]';

create or replace function private.guard_attachments() returns trigger
language plpgsql set search_path='' as $$
declare owner_profile text; item jsonb;
begin
  if current_user in ('postgres','service_role','supabase_admin') then return new; end if;
  owner_profile:=case when tg_table_name='messages' then new.from_id else new.author_id end;
  if tg_op='UPDATE' then
    if new.attachments is not distinct from old.attachments then return new; end if;
    if owner_profile<>private.current_user_id() then raise exception 'Only the author can change attachments'; end if;
  end if;
  if jsonb_typeof(new.attachments) is distinct from 'array' or jsonb_array_length(new.attachments)>10 then
    raise exception 'Attachments must be a list of up to ten files';
  end if;
  for item in select value from jsonb_array_elements(new.attachments) loop
    if jsonb_typeof(item) is distinct from 'object'
      or item->>'bucket' is distinct from 'attachments'
      or coalesce(item->>'path','') not like owner_profile||'/%'
      or item->>'path' ~ '(^|/)\.\.(/|$)'
      or length(item->>'path')>2048
      or jsonb_typeof(item->'name') is distinct from 'string'
      or length(item->>'name')>255 then
      raise exception 'Attachment must belong to its author';
    end if;
  end loop;
  return new;
end;
$$;

revoke execute on function private.guard_attachments() from public,anon,authenticated;

drop trigger if exists focused_guard_message_attachments on public.messages;

create trigger focused_guard_message_attachments before insert or update of attachments on public.messages
  for each row execute function private.guard_attachments();

drop trigger if exists focused_guard_post_attachments on public.uni_posts;

create trigger focused_guard_post_attachments before insert or update of attachments on public.uni_posts
  for each row execute function private.guard_attachments();

drop policy if exists focused_attachments_read on storage.objects;

drop policy if exists focused_attachments_insert on storage.objects;

drop policy if exists focused_attachments_update on storage.objects;

drop policy if exists focused_attachments_delete on storage.objects;

create policy focused_attachments_read on storage.objects for select to authenticated using(
  bucket_id='attachments' and (
    (storage.foldername(storage.objects.name))[1]=private.current_user_id()
    or exists(select 1 from public.messages m where m.attachments @> jsonb_build_array(jsonb_build_object('bucket','attachments','path',storage.objects.name)))
    or exists(select 1 from public.uni_posts p where p.attachments @> jsonb_build_array(jsonb_build_object('bucket','attachments','path',storage.objects.name)))));

create policy focused_attachments_insert on storage.objects for insert to authenticated with check(
  bucket_id='attachments' and (storage.foldername(name))[1]=private.current_user_id());

create policy focused_attachments_update on storage.objects for update to authenticated using(
  bucket_id='attachments' and (storage.foldername(name))[1]=private.current_user_id())
  with check(bucket_id='attachments' and (storage.foldername(name))[1]=private.current_user_id());

create policy focused_attachments_delete on storage.objects for delete to authenticated using(
  bucket_id='attachments' and (storage.foldername(name))[1]=private.current_user_id());

create index if not exists messages_attachments_idx on public.messages using gin(attachments jsonb_path_ops) where attachments<>'[]'::jsonb;

create index if not exists posts_attachments_idx on public.uni_posts using gin(attachments jsonb_path_ops) where attachments<>'[]'::jsonb;
