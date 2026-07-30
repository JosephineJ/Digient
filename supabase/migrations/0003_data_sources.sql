-- Reusable Google Sheets / CSV / Excel connector plus generic third-party integration status.

create table data_sources (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete cascade,
  name text not null,
  data_type data_source_type not null,
  method data_source_method not null,
  -- Google Sheets: spreadsheet id + worksheet/gid. CSV URL: published csv link.
  spreadsheet_id text,
  worksheet_name text,
  csv_url text,
  column_mapping jsonb not null default '{}'::jsonb,
  refresh_schedule text not null default 'manual', -- 'manual' | 'on_dashboard_open' | 'hourly' | 'daily'
  is_active boolean not null default true,
  last_synced_at timestamptz,
  last_sync_status sync_status not null default 'never_run',
  last_row_count int,
  last_sheet_modified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_data_sources_updated_at before update on data_sources
  for each row execute function set_updated_at();

create index idx_data_sources_brand on data_sources(brand_id);

create table sync_logs (
  id uuid primary key default gen_random_uuid(),
  data_source_id uuid not null references data_sources(id) on delete cascade,
  status sync_status not null,
  rows_processed int not null default 0,
  rows_inserted int not null default 0,
  rows_updated int not null default 0,
  rows_failed int not null default 0,
  error_message text,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  triggered_by uuid
);

create index idx_sync_logs_source on sync_logs(data_source_id, started_at desc);

-- Third-party service connection status (AI providers, Cloudinary, webhooks, future integrations).
-- Credentials themselves live only in environment variables; this table stores status metadata only.
create table integrations (
  id uuid primary key default gen_random_uuid(),
  provider text not null unique, -- 'openai' | 'gemini' | 'anthropic' | 'google_sheets' | 'cloudinary' | 'webhook' | ...
  category text not null,        -- 'ai' | 'data' | 'storage' | 'future'
  display_name text not null,
  status text not null default 'not_connected', -- 'connected' | 'not_connected' | 'error'
  is_configured_via_env boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  last_checked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_integrations_updated_at before update on integrations
  for each row execute function set_updated_at();
