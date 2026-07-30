-- Supabase Storage bucket for the Asset Library / Brand Repository uploads.
-- The bucket is private; the app serves files through short-lived signed URLs
-- (src/lib/storage.ts) rather than public URLs.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'assets',
  'assets',
  false,
  26214400, -- 25 MB per file, matches NEXT_PUBLIC_MAX_UPLOAD_MB default
  array[
    'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml',
    'video/mp4', 'video/quicktime',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv', 'text/plain', 'text/markdown'
  ]
)
on conflict (id) do nothing;

create policy storage_assets_select on storage.objects for select to authenticated
  using (bucket_id = 'assets');

create policy storage_assets_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'assets');

create policy storage_assets_update on storage.objects for update to authenticated
  using (bucket_id = 'assets');

create policy storage_assets_delete on storage.objects for delete to authenticated
  using (bucket_id = 'assets' and (select is_admin()));
