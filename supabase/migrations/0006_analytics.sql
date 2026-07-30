-- Website analytics, currently populated from a Google Sheet export (see data_sources).
-- Field set mirrors a GA4 export so the same tables can later be filled directly
-- from the GA4 Data API without a schema change (Phase 5).

create table analytics_daily (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  data_source_id uuid references data_sources(id) on delete set null,
  website text,
  date date not null,
  users int not null default 0,
  new_users int not null default 0,
  sessions int not null default 0,
  engaged_sessions int not null default 0,
  engagement_rate numeric(6, 3),
  avg_engagement_time_seconds numeric(10, 2),
  views int not null default 0,
  events int not null default 0,
  conversions int not null default 0,
  organic_traffic int not null default 0,
  paid_traffic int not null default 0,
  referral_traffic int not null default 0,
  direct_traffic int not null default 0,
  social_traffic int not null default 0,
  device_category text,
  country text,
  city text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_analytics_daily_updated_at before update on analytics_daily
  for each row execute function set_updated_at();

create index idx_analytics_daily_brand_date on analytics_daily(brand_id, date);
create unique index uq_analytics_daily_row on analytics_daily(brand_id, coalesce(website,''), date, coalesce(country,''), coalesce(device_category,''));

create table analytics_pages (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  data_source_id uuid references data_sources(id) on delete set null,
  website text,
  date date not null,
  landing_page text not null,
  page_title text,
  views int not null default 0,
  users int not null default 0,
  engagement_rate numeric(6, 3),
  conversions int not null default 0,
  is_exit_page boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_analytics_pages_brand_date on analytics_pages(brand_id, date);
create index idx_analytics_pages_landing on analytics_pages(landing_page);

create table analytics_sources (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  data_source_id uuid references data_sources(id) on delete set null,
  website text,
  date date not null,
  traffic_source text,
  medium text,
  campaign text,
  browser text,
  operating_system text,
  sessions int not null default 0,
  users int not null default 0,
  conversions int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_analytics_sources_brand_date on analytics_sources(brand_id, date);
create index idx_analytics_sources_medium on analytics_sources(medium);
