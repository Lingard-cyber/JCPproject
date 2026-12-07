-- Applied migration: 20261207051806_storage_studio_media

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'studio-media',
  'studio-media',
  true,
  15728640,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Admins can select studio-media objects"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'studio-media'
    and exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

create policy "Admins can insert studio-media objects"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'studio-media'
    and exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

create policy "Admins can update studio-media objects"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'studio-media'
    and exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    bucket_id = 'studio-media'
    and exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

create policy "Admins can delete studio-media objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'studio-media'
    and exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );
