create table leads (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  data_source_id uuid references data_sources(id) on delete set null,
  external_row_id text, -- source-sheet row identifier, used for upsert-on-sync

  full_name text,
  first_name text,
  last_name text,
  company text,
  job_title text,
  email text,
  phone text,
  country text,
  city text,
  region text,

  product_interest text,
  lead_source text,
  campaign_id uuid references campaigns(id) on delete set null,

  assigned_to uuid references user_profiles(id) on delete set null,
  status lead_status not null default 'new',
  priority lead_priority not null default 'medium',
  lead_score int,

  date_created timestamptz not null default now(),
  last_contacted_date timestamptz,
  next_follow_up_date date,
  won_date date,
  lost_date date,
  lost_reason text,
  junk_reason text,

  website text,
  linkedin_url text,
  industry text,
  company_size text,
  estimated_deal_value numeric(14, 2),
  currency text default 'USD',

  tags text[] not null default '{}',
  notes text,

  is_demo boolean not null default false,
  deleted_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_leads_updated_at before update on leads
  for each row execute function set_updated_at();

create index idx_leads_brand on leads(brand_id) where deleted_at is null;
create index idx_leads_status on leads(status) where deleted_at is null;
create index idx_leads_date_created on leads(date_created);
create index idx_leads_country on leads(country);
create index idx_leads_source on leads(lead_source);
create index idx_leads_campaign on leads(campaign_id);
create index idx_leads_assigned on leads(assigned_to);
create index idx_leads_email_lower on leads(lower(email));
create index idx_leads_data_source_row on leads(data_source_id, external_row_id);
create index idx_leads_search on leads using gin (
  (coalesce(full_name, '') || ' ' || coalesce(company, '') || ' ' || coalesce(email, '')) gin_trgm_ops
);

create table lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  activity_type text not null, -- 'status_change' | 'note' | 'email' | 'call' | 'assignment' | 'sync'
  from_value text,
  to_value text,
  description text,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index idx_lead_activities_lead on lead_activities(lead_id, created_at desc);

create table lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create trigger trg_lead_notes_updated_at before update on lead_notes
  for each row execute function set_updated_at();

create index idx_lead_notes_lead on lead_notes(lead_id, created_at desc);

-- Configurable lead status list surfaced in settings (labels/colours), separate
-- from the `lead_status` enum which defines the fixed set the DB accepts.
create table lead_status_config (
  status lead_status primary key,
  label text not null,
  color_tone text not null default 'neutral',
  sort_order int not null default 0,
  is_active boolean not null default true
);

-- Automatic status-change activity logging.
create or replace function log_lead_status_change()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into lead_activities (lead_id, activity_type, from_value, to_value, created_by)
    values (new.id, 'status_change', old.status::text, new.status::text, new.updated_by);
  end if;
  return new;
end;
$$;

create trigger trg_leads_status_change after update on leads
  for each row execute function log_lead_status_change();
