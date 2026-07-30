-- Demonstration data for the Marketing Command Centre.
-- Every row inserted here is flagged is_demo = true so it can be identified in
-- the UI and removed in one click from Settings > Demo data without touching
-- live, imported records. Run after all files in supabase/migrations/.
--
-- Usage: supabase db execute --file supabase/seed.sql
--   or:  psql "$DATABASE_URL" -f supabase/seed.sql

begin;

-- ---------------------------------------------------------------------------
-- Brands + brand profiles
-- ---------------------------------------------------------------------------

insert into brands (slug, name, short_name, description, website, accent_color, sort_order)
values
  ('digient', 'Digient', 'Digient', 'B2B iGaming technology and platform provider.', 'https://digient.in', '#2b3a8f', 1),
  ('optikpi', 'OptiKPI', 'OptiKPI', 'iGaming CRM, CDP, automation, analytics and player engagement platform.', 'https://optikpi.com', '#7c3aed', 2),
  ('bookzzy', 'Bookzzy', 'Bookzzy', 'AI-powered lead-generation and website conversion platform.', 'https://bookzzy.com', '#0d9488', 3),
  ('craft32-dental', 'Craft32 Dental', 'Craft32', 'Specialist dental clinic — orthodontics, implants, smile design.', 'https://craft32dental.com', '#14b8a6', 4)
on conflict (slug) do nothing;

insert into brand_profiles (
  brand_id, company_description, products_services, target_audience, industries, target_countries, brand_tone,
  approved_terminology, restricted_terminology, main_ctas, differentiators, competitors, seo_keywords,
  compliance_notes, ai_system_instructions, requires_medical_disclaimer
)
select b.id, v.company_description, v.products_services, v.target_audience, v.industries, v.target_countries, v.brand_tone,
       v.approved_terminology, v.restricted_terminology, v.main_ctas, v.differentiators, v.competitors, v.seo_keywords,
       v.compliance_notes, v.ai_system_instructions, v.requires_medical_disclaimer
from brands b
join (values
  ('digient',
   'Digient is a B2B iGaming technology and platform provider serving casino, sportsbook, poker and lottery operators.',
   'Turnkey and white-label iGaming platforms, game aggregation, payments and operator tooling.',
   'iGaming operators, founders, CEOs, CTOs, COOs and product heads at casino, sportsbook, poker and lottery businesses.',
   'iGaming, online casino, sports betting, lottery',
   array['Malta','UK','Curacao','India','Philippines'],
   'Operator-focused, confident, technical when required, commercially relevant, experienced, direct, non-generic.',
   array['operator','platform','turnkey','white-label','aggregation'],
   array['guaranteed returns','risk-free','get rich'],
   array['Book a platform demo','Talk to our team','See the platform'],
   'Deep operator experience, fast time-to-market, modular architecture.',
   array['Software provider A','Software provider B'],
   array['iGaming platform provider','casino software','sportsbook platform','white-label casino'],
   'Avoid unapproved regulatory, revenue or performance claims. No guarantees of licensing outcomes.',
   'Write as an experienced iGaming technology partner speaking operator-to-operator. Be specific and commercially grounded, never generic hype.',
   false),
  ('optikpi',
   'OptiKPI is a CRM, CDP, marketing automation and analytics platform purpose-built for iGaming player engagement.',
   'Player segmentation, real-time triggers, personalisation, campaign automation, retention and lifecycle analytics.',
   'iGaming CRM/retention teams, marketing directors, CMOs, CROs and product teams at operators.',
   'iGaming, online casino, sports betting',
   array['Malta','UK','Sweden','India'],
   'Operator-friendly, intelligent, sharp, insight-driven.',
   array['retention','segmentation','churn','lifecycle','personalisation','real-time triggers'],
   array['guaranteed uplift','instant ROI'],
   array['Book a demo','See OptiKPI in action','Talk to sales'],
   'Real-time player behaviour triggers, unified player data, purpose-built for iGaming (not generic MarTech).',
   array['Generic CRM vendor A','Generic CDP vendor B'],
   array['iGaming CRM','player retention software','CDP for casino operators'],
   'Do not promise specific uplift percentages without a verified source.',
   'Write as a sharp, data-driven retention and CRM specialist speaking to iGaming marketing leaders. Focus on player lifecycle outcomes.',
   false),
  ('bookzzy',
   'Bookzzy is an AI-powered lead-generation and website conversion platform for growing businesses.',
   'ZYNC AI Chat, FormIQ Smart Forms, RetainIQ Exit Pop-ups, BookingIQ Appointment Booking, RecruitIQ AI Hiring Assistant.',
   'Marketing and growth teams at SMBs and mid-market companies wanting more website conversions without engineering effort.',
   'SaaS, professional services, e-commerce, local services',
   array['United States','United Kingdom','India'],
   'Modern, clear, conversion-focused, startup-friendly, practical, non-technical unless requested.',
   array['conversion','lead capture','smart forms','AI chat','no-code'],
   array['guaranteed leads','100% conversion'],
   array['Start free','Book a walkthrough','See it on your site'],
   'Deploys in minutes without developers, unified suite instead of five separate tools.',
   array['Generic chat widget vendor','Generic form builder'],
   array['AI website chat','smart forms','exit intent popup','appointment booking widget'],
   'Do not promise specific conversion percentage increases without a verified case study.',
   'Write as a practical, modern product marketer speaking to non-technical growth teams. Keep it concrete — features and outcomes, not hype.',
   false),
  ('craft32-dental',
   'Craft32 Dental is a specialist dental clinic in Chennai offering orthodontics, implants, smile design and preventive care.',
   'Braces, clear aligners, smile design, dental implants, root canal treatment, preventive care.',
   'Patients and parents in Chennai considering orthodontics, implants or smile design; some international patients.',
   'Dental / healthcare',
   array['India'],
   'Reassuring, patient-friendly, clear, warm, medically responsible, locally relevant.',
   array['specialist-led care','comfort','modern technology','personalised treatment plan'],
   array['painless','instant results','guaranteed cure','miracle'],
   array['Book a consultation','Ask a question','See before & after'],
   'Specialist-led (not general dentists), modern technology, patient comfort focus.',
   array['Local dental clinic A','Local dental clinic B'],
   array['orthodontist Chennai','dental implants Chennai','clear aligners India','smile design'],
   'Every piece of content mentioning treatment outcomes must go through the medical disclaimer workflow before publishing. No exaggerated or guaranteed medical claims.',
   'Write as a warm, trustworthy dental specialist speaking to patients and parents. Be medically responsible — never promise outcomes, always encourage a consultation for personalised advice.',
   true)
) as v(slug, company_description, products_services, target_audience, industries, target_countries, brand_tone,
       approved_terminology, restricted_terminology, main_ctas, differentiators, competitors, seo_keywords,
       compliance_notes, ai_system_instructions, requires_medical_disclaimer)
  on v.slug = b.slug
on conflict (brand_id) do nothing;

-- ---------------------------------------------------------------------------
-- Lead status display config
-- ---------------------------------------------------------------------------

insert into lead_status_config (status, label, color_tone, sort_order)
values
  ('new','New','accent',1),('contacted','Contacted','accent',2),('qualified','Qualified','success',3),
  ('in_progress','In Progress','warning',4),('follow_up_required','Follow-up Required','warning',5),
  ('demo_scheduled','Demo Scheduled','accent',6),('proposal_sent','Proposal Sent','accent',7),
  ('negotiation','Negotiation','warning',8),('won','Won','success',9),('lost','Lost','destructive',10),
  ('junk','Junk','neutral',11),('no_response','No Response','neutral',12),('duplicate','Duplicate','neutral',13),
  ('unqualified','Unqualified','neutral',14)
on conflict (status) do nothing;

-- ---------------------------------------------------------------------------
-- Integration registry rows (status is derived at runtime from env vars; these
-- rows just give the Integrations page something to render before first load)
-- ---------------------------------------------------------------------------

insert into integrations (provider, category, display_name, status)
values
  ('openai','ai','OpenAI','not_connected'), ('gemini','ai','Google Gemini','not_connected'),
  ('anthropic','ai','Anthropic Claude','not_connected'), ('google_sheets','data','Google Sheets API','not_connected'),
  ('cloudinary','storage','Cloudinary','not_connected')
on conflict (provider) do nothing;

-- ---------------------------------------------------------------------------
-- Demo leads (35 per brand, varied status/country/source/priority)
-- ---------------------------------------------------------------------------

with brand_list as (
  select id, slug, row_number() over (order by sort_order) as brand_idx from brands
),
params as (
  select
    array['New Delhi','Mumbai','London','Valletta','Manila','New York','Toronto','Dubai','Chennai','Singapore'] as cities,
    array['India','United Kingdom','Malta','Philippines','United States','Canada','UAE','Singapore','Sweden','Germany'] as countries,
    array['Website Form','Referral','LinkedIn Ads','Google Ads','Trade Show','Cold Outreach','Webinar','Partner Referral'] as sources,
    array['new','contacted','qualified','in_progress','follow_up_required','demo_scheduled','proposal_sent','negotiation','won','lost','junk','no_response']::lead_status[] as statuses,
    array['low','medium','high','urgent']::lead_priority[] as priorities,
    array['Acme Corp','Northwind Ltd','Globex','Initech','Umbrella Group','Stark Industries','Wayne Enterprises','Hooli','Vandelay Industries','Soylent Co'] as companies,
    array['CEO','Marketing Director','CTO','Head of Growth','COO','Product Manager','VP Sales','Founder'] as titles
),
generated as (
  select
    bl.id as brand_id,
    n,
    p.cities[1 + (n % 10)] as city,
    p.countries[1 + (n % 10)] as country,
    p.sources[1 + (n % 8)] as source,
    p.statuses[1 + (n % 12)] as status,
    p.priorities[1 + (n % 4)] as priority,
    p.companies[1 + (n % 10)] as company,
    p.titles[1 + (n % 8)] as title
  from brand_list bl
  cross join generate_series(1, 35) as n
  cross join params p
)
insert into leads (
  brand_id, full_name, first_name, last_name, company, job_title, email, phone, country, city, lead_source,
  status, priority, lead_score, date_created, next_follow_up_date, estimated_deal_value, currency, is_demo
)
select
  g.brand_id,
  'Demo Lead ' || g.n,
  'Demo',
  'Lead ' || g.n,
  g.company,
  g.title,
  lower('demo.lead.' || g.n || '.' || substr(g.brand_id::text, 1, 6) || '@example.com'),
  '+1555010' || lpad(g.n::text, 4, '0'),
  g.country,
  g.city,
  g.source,
  g.status,
  g.priority,
  40 + (g.n * 7) % 60,
  now() - ((g.n * 3) || ' days')::interval,
  case when g.status in ('follow_up_required','contacted','in_progress') then (now() + ((g.n % 10) || ' days')::interval)::date else null end,
  (5000 + (g.n * 431) % 45000)::numeric,
  'USD',
  true
from generated g;

-- ---------------------------------------------------------------------------
-- Demo campaigns (2 per brand)
-- ---------------------------------------------------------------------------

insert into campaigns (brand_id, name, objective, target_audience, geography, start_date, end_date, budget, channels, key_message, cta, status, is_demo)
select b.id, v.name, v.objective, v.target_audience, v.geography, v.start_date, v.end_date, v.budget, v.channels, v.key_message, v.cta, v.status::campaign_status, true
from brands b
join (values
  ('digient', 'Q3 Operator Acquisition', 'Generate qualified operator demos', 'iGaming operators', 'Malta, UK', current_date - 60, current_date + 30, 15000, array['LinkedIn','Google Ads'], 'The platform operators actually want to run.', 'Book a demo', 'active'),
  ('digient', 'Trade Show Follow-up', 'Convert trade show contacts', 'iGaming operators', 'Global', current_date - 20, current_date + 10, 4000, array['Email'], 'Great meeting you — here''s what''s next.', 'Schedule a call', 'active'),
  ('optikpi', 'Retention Suite Launch', 'Promote new retention automation features', 'CRM/retention teams', 'Malta, Sweden', current_date - 45, current_date + 15, 12000, array['LinkedIn','Email'], 'Turn player data into retained revenue.', 'See it in action', 'active'),
  ('optikpi', 'Webinar: Real-time Triggers', 'Drive webinar sign-ups', 'Marketing directors', 'Global', current_date - 10, current_date + 5, 3000, array['LinkedIn','Email'], 'Real-time triggers, real retention.', 'Register now', 'scheduled'),
  ('bookzzy', 'ZYNC AI Chat Launch', 'Drive trial sign-ups for AI chat', 'SMB marketing teams', 'United States', current_date - 30, current_date + 20, 8000, array['Google Ads','Meta Ads'], 'Answer every visitor, instantly.', 'Start free', 'active'),
  ('bookzzy', 'FormIQ Case Study Push', 'Promote smart forms case study', 'Growth teams', 'United States, UK', current_date - 15, current_date + 15, 2500, array['LinkedIn'], 'Forms that convert, not frustrate.', 'Read the case study', 'active'),
  ('craft32-dental', 'Clear Aligners Awareness', 'Patient education and consultation bookings', 'Chennai adults', 'Chennai', current_date - 25, current_date + 35, 5000, array['Instagram','Google Ads'], 'A confident smile, on your schedule.', 'Book a consultation', 'active'),
  ('craft32-dental', 'Smile Design Spotlight', 'Promote smile design services', 'Chennai patients', 'Chennai', current_date - 5, current_date + 25, 3000, array['Instagram'], 'See what''s possible for your smile.', 'Ask a question', 'scheduled')
) as v(slug, name, objective, target_audience, geography, start_date, end_date, budget, channels, key_message, cta, status)
  on v.slug = b.slug;

-- ---------------------------------------------------------------------------
-- Demo analytics (last 30 days per brand)
-- ---------------------------------------------------------------------------

insert into analytics_daily (brand_id, website, date, users, new_users, sessions, engaged_sessions, engagement_rate, views, conversions, organic_traffic, paid_traffic, referral_traffic, direct_traffic, social_traffic, device_category, country, is_demo)
select
  b.id,
  b.slug || '.example.com',
  d::date,
  (200 + (extract(day from d)::int * 7) % 300)::int as users,
  (80 + (extract(day from d)::int * 3) % 120)::int as new_users,
  (260 + (extract(day from d)::int * 9) % 400)::int as sessions,
  (150 + (extract(day from d)::int * 5) % 250)::int as engaged_sessions,
  round((0.45 + (extract(day from d)::int % 10) * 0.02)::numeric, 2),
  (900 + (extract(day from d)::int * 20) % 1200)::int as views,
  (5 + (extract(day from d)::int % 15))::int as conversions,
  (100 + (extract(day from d)::int * 4) % 150)::int as organic_traffic,
  (60 + (extract(day from d)::int * 3) % 100)::int as paid_traffic,
  (20 + (extract(day from d)::int) % 40)::int as referral_traffic,
  (40 + (extract(day from d)::int * 2) % 60)::int as direct_traffic,
  (15 + (extract(day from d)::int) % 30)::int as social_traffic,
  (array['desktop','mobile','tablet'])[1 + (extract(day from d)::int % 3)],
  (array['India','United States','United Kingdom','Malta','UAE'])[1 + (extract(day from d)::int % 5)],
  true
from brands b
cross join generate_series(current_date - 29, current_date, interval '1 day') as d
on conflict do nothing;

insert into analytics_pages (brand_id, website, date, landing_page, page_title, views, users, engagement_rate, conversions, is_exit_page, is_demo)
select b.id, b.slug || '.example.com', current_date - (n % 10), v.page, v.title, 100 + n * 13, 60 + n * 7, 0.5, n % 5, (n % 4 = 0), true
from brands b
cross join generate_series(1, 8) as n
cross join lateral (
  select
    (array['/', '/platform', '/pricing', '/blog/player-retention', '/contact', '/case-studies', '/about', '/demo'])[1 + (n % 8)] as page,
    (array['Home','Platform Overview','Pricing','Player Retention Guide','Contact Us','Case Studies','About','Book a Demo'])[1 + (n % 8)] as title
) v;

insert into analytics_sources (brand_id, website, date, traffic_source, medium, campaign, sessions, users, conversions, is_demo)
select b.id, b.slug || '.example.com', current_date - (n % 14), v.source, v.medium, v.campaign, 80 + n * 11, 50 + n * 6, n % 6, true
from brands b
cross join generate_series(1, 10) as n
cross join lateral (
  select
    (array['google','linkedin','direct','facebook','newsletter'])[1 + (n % 5)] as source,
    (array['organic','cpc','none','paid-social','email'])[1 + (n % 5)] as medium,
    (array['brand-search','operator-acquisition','retention-launch','none','case-study-push'])[1 + (n % 5)] as campaign
) v;

-- ---------------------------------------------------------------------------
-- Demo blog posts, social posts, video projects, calendar items
-- ---------------------------------------------------------------------------

insert into blog_posts (brand_id, topic, primary_keyword, tone, status, seo_title, url_slug, meta_title, meta_description, h1, body, content_score, is_demo)
select b.id, v.topic, v.keyword, v.tone, v.status::content_status, v.topic, lower(replace(v.topic, ' ', '-')), v.topic,
       'Learn about ' || lower(v.topic) || ' — a practical guide.', v.topic,
       'This is a demo article body for "' || v.topic || '". Replace with real content generated from a brief in Blog Studio.',
       70, true
from brands b
join (values
  ('digient', 'Choosing an iGaming Platform Provider', 'igaming platform provider', 'Operator-focused', 'draft'),
  ('digient', 'What Operators Should Ask Before Migrating Platforms', 'platform migration igaming', 'Operator-focused', 'idea'),
  ('optikpi', 'Player Retention Strategies That Actually Work', 'player retention', 'Insight-driven', 'in_review'),
  ('optikpi', 'Real-Time Triggers vs Batch Campaigns', 'real-time triggers', 'Insight-driven', 'idea'),
  ('bookzzy', 'Why Website Chat Converts Better With AI', 'ai website chat', 'Conversion-focused', 'approved'),
  ('bookzzy', 'Smart Forms 101: Reducing Drop-off', 'smart forms', 'Conversion-focused', 'draft'),
  ('craft32-dental', 'Clear Aligners vs Traditional Braces', 'clear aligners chennai', 'Patient-friendly', 'draft'),
  ('craft32-dental', 'What to Expect at Your First Orthodontic Consultation', 'orthodontist chennai', 'Patient-friendly', 'idea')
) as v(slug, topic, keyword, tone, status) on v.slug = b.slug;

insert into social_posts (brand_id, platform, post_type, topic, tone, caption, hook, hashtags, status, is_demo)
select b.id, v.platform, v.post_type, v.topic, v.tone,
       'Demo caption for "' || v.topic || '". Replace with real copy generated from Social Media Studio.',
       v.topic, array['#demo','#marketing'], v.status::content_status, true
from brands b
join (values
  ('digient', 'linkedin', 'Thought leadership', 'Operator platform reliability', 'Operator-focused', 'draft'),
  ('digient', 'linkedin', 'Product feature', 'Game aggregation at scale', 'Operator-focused', 'idea'),
  ('optikpi', 'linkedin', 'Industry insight', 'The cost of ignoring churn signals', 'Insight-driven', 'in_review'),
  ('bookzzy', 'instagram', 'Product promotion', 'ZYNC AI Chat launch', 'Conversion-focused', 'approved'),
  ('bookzzy', 'facebook', 'Customer problem', 'Missed leads after hours', 'Conversion-focused', 'idea'),
  ('craft32-dental', 'instagram', 'Educational post', 'Caring for your clear aligners', 'Patient-friendly', 'draft'),
  ('craft32-dental', 'facebook', 'Testimonial', 'Patient smile journey', 'Patient-friendly', 'idea')
) as v(slug, platform, post_type, topic, tone, status) on v.slug = b.slug;

insert into video_projects (brand_id, video_type, aspect_ratio, target_duration_seconds, concept, title, status, is_demo)
select b.id, v.video_type, v.aspect_ratio, v.duration, v.concept, v.concept, v.status::content_status, true
from brands b
join (values
  ('digient', 'Product explainer', '16:9', 60, 'Digient platform in 60 seconds', 'idea'),
  ('optikpi', 'Feature demonstration', '16:9', 45, 'Real-time trigger demo walkthrough', 'draft'),
  ('bookzzy', 'Social media reel', '9:16', 30, 'ZYNC AI Chat quick demo', 'idea'),
  ('craft32-dental', 'Dental awareness video', '1:1', 40, 'Understanding clear aligners', 'idea')
) as v(slug, video_type, aspect_ratio, duration, concept, status) on v.slug = b.slug;

insert into content_calendar (brand_id, item_type, title, platform, publish_date, status, priority, is_demo)
select b.id, v.item_type::calendar_item_type, v.title, v.platform, current_date + v.offset_days, v.status, 'medium', true
from brands b
join (values
  ('digient', 'blog', 'Publish: Choosing an iGaming Platform Provider', null, 5, 'planned'),
  ('digient', 'social_post', 'LinkedIn: Operator platform reliability', 'linkedin', 2, 'planned'),
  ('optikpi', 'social_post', 'LinkedIn: Churn signals insight', 'linkedin', -1, 'in_review'),
  ('optikpi', 'email', 'Webinar reminder email', null, 3, 'planned'),
  ('bookzzy', 'social_post', 'Instagram: ZYNC AI Chat launch', 'instagram', 1, 'scheduled'),
  ('bookzzy', 'blog', 'Publish: Smart Forms 101', null, 7, 'planned'),
  ('craft32-dental', 'social_post', 'Instagram: Aligner care tips', 'instagram', 4, 'planned'),
  ('craft32-dental', 'event', 'Open house — free consultations', null, 12, 'planned')
) as v(slug, item_type, title, platform, offset_days, status) on v.slug = b.slug;

commit;
