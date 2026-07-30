-- Content Studio (generic content: website/landing pages, emails, ad copy, briefs, FAQs...),
-- plus specialised Blog Studio, Social Media Studio and Video Studio tables.
--
-- Design note: content_versions, approvals and generated_outputs (0009) are
-- polymorphic — they reference a `content_type` + `content_id` pair rather than
-- a foreign key into one specific table, because a single approval/version/audit
-- trail needs to cover content_items, blog_posts, social_posts and video_projects
-- uniformly. Referential integrity for the pair is enforced in application code
-- (src/lib/content/*.ts), which is the reasonable trade-off for a polymorphic
-- association in Postgres without partitioned FKs.

create table content_templates (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete cascade,
  name text not null,
  content_type text not null,
  body_template text not null,
  brief_defaults jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create trigger trg_content_templates_updated_at before update on content_templates
  for each row execute function set_updated_at();

create table content_items (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  campaign_id uuid references campaigns(id) on delete set null,
  content_type text not null, -- website_page | landing_page | product_page | service_page | email_campaign | sales_email | ad_copy | google_ads | meta_ads | brochure | case_study | press_release | newsletter | product_announcement | event_promotion | sales_deck | creative_brief | campaign_concept | seo_title | meta_description | cta_options | faq | chatbot_qa
  title text not null,
  brief jsonb not null default '{}'::jsonb, -- audience, objective, platform, tone, funnel_stage, country, keywords, word_count, cta, instructions
  body text,
  status content_status not null default 'idea',
  version int not null default 1,
  locked boolean not null default false, -- true once approved; edits must create a new version
  reviewer_id uuid references user_profiles(id) on delete set null,
  ai_model text,
  ai_provider text,
  knowledge_sources jsonb not null default '[]'::jsonb,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_content_items_updated_at before update on content_items
  for each row execute function set_updated_at();

create index idx_content_items_brand on content_items(brand_id) where deleted_at is null;
create index idx_content_items_type on content_items(content_type);
create index idx_content_items_status on content_items(status);

create table blog_posts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  campaign_id uuid references campaigns(id) on delete set null,
  topic text not null,
  primary_keyword text,
  secondary_keywords text[],
  search_intent text,
  target_audience text,
  target_location text,
  competitor_urls text[],
  word_count_target int,
  internal_links text[],
  external_sources text[],
  cta text,
  required_faqs text[],
  tone text,
  objective text,

  seo_title text,
  url_slug text,
  meta_title text,
  meta_description text,
  h1 text,
  outline jsonb,
  intro text,
  body text,
  faq_section jsonb,
  featured_image_prompt text,
  social_promo_copy text,
  email_promo_copy text,

  seo_checklist jsonb not null default '{}'::jsonb,
  content_score int,

  status content_status not null default 'idea',
  version int not null default 1,
  locked boolean not null default false,
  author_id uuid references user_profiles(id) on delete set null,
  reviewer_id uuid references user_profiles(id) on delete set null,
  publish_date date,
  published_url text,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_blog_posts_updated_at before update on blog_posts
  for each row execute function set_updated_at();

create index idx_blog_posts_brand on blog_posts(brand_id) where deleted_at is null;
create index idx_blog_posts_status on blog_posts(status);
create unique index uq_blog_posts_slug on blog_posts(brand_id, url_slug) where url_slug is not null;

create table social_posts (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  campaign_id uuid references campaigns(id) on delete set null,
  platform text not null, -- linkedin | instagram | facebook | x | youtube | threads
  objective text,
  post_type text,
  topic text,
  audience text,
  country text,
  tone text,
  cta text,
  keywords text[],
  hashtags text[],
  link text,
  creative_format text,

  hook text,
  caption text,
  image_headline text,
  supporting_copy text,
  alt_text text,
  visual_concept text,
  image_prompt text,
  carousel_slides jsonb,
  recommended_posting_time text,
  platform_variations jsonb,

  status content_status not null default 'idea',
  version int not null default 1,
  locked boolean not null default false,
  reviewer_id uuid references user_profiles(id) on delete set null,
  scheduled_at timestamptz,
  published_at timestamptz,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_social_posts_updated_at before update on social_posts
  for each row execute function set_updated_at();

create index idx_social_posts_brand on social_posts(brand_id) where deleted_at is null;
create index idx_social_posts_platform on social_posts(platform);
create index idx_social_posts_status on social_posts(status);

create table video_projects (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  campaign_id uuid references campaigns(id) on delete set null,
  video_type text not null,
  aspect_ratio text not null default '16:9', -- 9:16 | 1:1 | 4:5 | 16:9
  target_duration_seconds int,
  concept text,
  title text,
  hook text,
  script text,
  voiceover text,
  storyboard jsonb, -- array of {scene, visual, on_screen_text, duration}
  on_screen_text text,
  b_roll_suggestions text,
  caption text,
  cta text,
  thumbnail_text text,
  thumbnail_prompt text,
  editing_notes text,
  music_mood text,
  production_provider text, -- 'none' | 'runway' | 'pika' | 'heygen' | 'synthesia' | 'elevenlabs'
  production_status text not null default 'brief_only', -- brief_only | queued | rendering | rendered | failed
  rendered_asset_id uuid references files(id) on delete set null,

  status content_status not null default 'idea',
  version int not null default 1,
  locked boolean not null default false,
  reviewer_id uuid references user_profiles(id) on delete set null,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_video_projects_updated_at before update on video_projects
  for each row execute function set_updated_at();

create index idx_video_projects_brand on video_projects(brand_id) where deleted_at is null;

-- Polymorphic version history for content_items / blog_posts / social_posts / video_projects.
create table content_versions (
  id uuid primary key default gen_random_uuid(),
  content_type text not null, -- 'content_item' | 'blog_post' | 'social_post' | 'video_project'
  content_id uuid not null,
  version int not null,
  snapshot jsonb not null,
  change_summary text,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index idx_content_versions_target on content_versions(content_type, content_id, version desc);

-- Polymorphic approval workflow.
create table approvals (
  id uuid primary key default gen_random_uuid(),
  content_type text not null,
  content_id uuid not null,
  status approval_status not null default 'pending',
  reviewer_id uuid references user_profiles(id) on delete set null,
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create trigger trg_approvals_updated_at before update on approvals
  for each row execute function set_updated_at();

create index idx_approvals_target on approvals(content_type, content_id, created_at desc);

-- Content Calendar: schedules any content type (including items that may not
-- yet exist as a content row, e.g. a planned "website update").
create table content_calendar (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id),
  campaign_id uuid references campaigns(id) on delete set null,
  item_type calendar_item_type not null,
  title text not null,
  platform text,
  content_type text,
  content_id uuid, -- optional polymorphic link back to the underlying content row
  owner_id uuid references user_profiles(id) on delete set null,
  reviewer_id uuid references user_profiles(id) on delete set null,
  due_date date,
  publish_date date not null,
  status text not null default 'planned', -- planned | in_progress | in_review | scheduled | published | overdue
  priority lead_priority not null default 'medium',
  approval_status approval_status not null default 'pending',
  notes text,
  color_tag text,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  updated_by uuid
);

create trigger trg_content_calendar_updated_at before update on content_calendar
  for each row execute function set_updated_at();

create index idx_content_calendar_brand_date on content_calendar(brand_id, publish_date) where deleted_at is null;
