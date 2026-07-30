-- Asset library and brand repository documents, backed by Supabase Storage.
-- `storage_path` is the object key inside the `assets` bucket; the bucket is
-- private and files are served through signed URLs (see src/lib/storage.ts).

create table folders (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete cascade,
  parent_id uuid references folders(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index idx_folders_brand on folders(brand_id);

create table files (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete cascade,
  folder_id uuid references folders(id) on delete set null,
  campaign_id uuid references campaigns(id) on delete set null,
  name text not null,
  description text,
  file_type text not null, -- image | video | document | presentation | spreadsheet | logo | template | other
  mime_type text,
  size_bytes bigint,
  storage_path text not null,
  checksum text, -- sha256, used for duplicate detection
  category text,
  tags text[] not null default '{}',
  approval_status asset_approval_status not null default 'draft',
  download_count int not null default 0,
  last_used_at timestamptz,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_files_updated_at before update on files
  for each row execute function set_updated_at();

create index idx_files_brand on files(brand_id) where deleted_at is null;
create index idx_files_type on files(file_type);
create index idx_files_checksum on files(checksum);
create index idx_files_tags on files using gin(tags);
create index idx_files_search on files using gin ((coalesce(name,'') || ' ' || coalesce(description,'')) gin_trgm_ops);

create table file_versions (
  id uuid primary key default gen_random_uuid(),
  file_id uuid not null references files(id) on delete cascade,
  version int not null,
  storage_path text not null,
  size_bytes bigint,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index idx_file_versions_file on file_versions(file_id, version desc);
