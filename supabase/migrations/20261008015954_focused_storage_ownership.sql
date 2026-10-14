-- Exported from applied cloud migration history; runtime data excluded.
-- Upload paths use the existing FocusED profile ID in the first directory.
create policy focused_public_asset_read on storage.objects for select to anon,authenticated using(bucket_id in ('avatars','course_materials','prep_materials'));

create policy focused_asset_upload on storage.objects for insert to authenticated with check(
  (bucket_id='avatars' and (storage.foldername(name))[1]=private.current_user_id())
  or (bucket_id='course_materials' and (private.is_admin('can_manage_courses') or ((storage.foldername(name))[1]=private.current_user_id() and private.current_user_role()='teacher')))
  or (bucket_id='prep_materials' and private.is_admin('can_manage_prep'))
  or (bucket_id in ('papers','essays') and (storage.foldername(name))[1]=private.current_user_id())
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(name))[1])));

create policy focused_private_asset_read on storage.objects for select to authenticated using(
  (bucket_id in ('papers','essays') and ((storage.foldername(name))[1]=private.current_user_id() or private.is_admin('can_manage_classes')
    or exists(select 1 from public.summatives s where s.id=(storage.foldername(name))[2] and private.manages_class(s.class_id))))
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(name))[1]))
  or (bucket_id='prep' and private.is_admin('can_manage_prep')));

create policy focused_asset_update on storage.objects for update to authenticated using(
  (bucket_id in ('avatars','papers','essays') and (storage.foldername(name))[1]=private.current_user_id())
  or (bucket_id='course_materials' and private.is_admin('can_manage_courses'))
  or (bucket_id in ('prep','prep_materials') and private.is_admin('can_manage_prep'))
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(name))[1])))
with check(
  (bucket_id in ('avatars','papers','essays') and (storage.foldername(name))[1]=private.current_user_id())
  or (bucket_id='course_materials' and private.is_admin('can_manage_courses'))
  or (bucket_id in ('prep','prep_materials') and private.is_admin('can_manage_prep'))
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(name))[1])));

create policy focused_asset_delete on storage.objects for delete to authenticated using(
  (bucket_id in ('avatars','papers','essays') and (storage.foldername(name))[1]=private.current_user_id())
  or (bucket_id='course_materials' and private.is_admin('can_manage_courses'))
  or (bucket_id in ('prep','prep_materials') and private.is_admin('can_manage_prep'))
  or (bucket_id='mark_schemes' and private.manages_class((storage.foldername(name))[1])));
