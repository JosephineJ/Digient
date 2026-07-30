-- Server-side aggregation RPCs for dashboards. These exist so the browser
-- never pulls raw lead/analytics rows just to compute a count or a chart —
-- see src/lib/data/leads.ts and src/lib/data/analytics.ts for callers.
-- p_brand_ids = null means "All Brands" (still scoped by RLS/has_brand_access).

create or replace function lead_status_counts(p_brand_ids uuid[], p_from timestamptz, p_to timestamptz)
returns table (status lead_status, count bigint)
language sql stable security invoker
as $$
  select status, count(*)
  from leads
  where deleted_at is null
    and (p_brand_ids is null or brand_id = any(p_brand_ids))
    and date_created between p_from and p_to
  group by status;
$$;

create or replace function lead_group_counts(p_dimension text, p_brand_ids uuid[], p_from timestamptz, p_to timestamptz, p_limit int default 10)
returns table (label text, count bigint)
language plpgsql stable security invoker
as $$
begin
  if p_dimension not in ('country', 'lead_source', 'company', 'job_title', 'industry') then
    raise exception 'Unsupported dimension %', p_dimension;
  end if;
  return query execute format(
    'select coalesce(%1$I, %2$L)::text as label, count(*)
     from leads
     where deleted_at is null
       and ($1 is null or brand_id = any($1))
       and date_created between $2 and $3
     group by %1$I
     order by count(*) desc
     limit $4',
    p_dimension, 'Unknown'
  ) using p_brand_ids, p_from, p_to, p_limit;
end;
$$;

create or replace function lead_brand_counts(p_from timestamptz, p_to timestamptz)
returns table (brand_id uuid, brand_name text, count bigint)
language sql stable security invoker
as $$
  select b.id, b.name, count(l.id)
  from brands b
  left join leads l on l.brand_id = b.id and l.deleted_at is null and l.date_created between p_from and p_to
  where has_brand_access(b.id)
  group by b.id, b.name
  order by count(l.id) desc;
$$;

create or replace function lead_campaign_counts(p_brand_ids uuid[], p_from timestamptz, p_to timestamptz, p_limit int default 10)
returns table (campaign_id uuid, campaign_name text, count bigint)
language sql stable security invoker
as $$
  select c.id, c.name, count(l.id)
  from leads l
  join campaigns c on c.id = l.campaign_id
  where l.deleted_at is null
    and (p_brand_ids is null or l.brand_id = any(p_brand_ids))
    and l.date_created between p_from and p_to
  group by c.id, c.name
  order by count(l.id) desc
  limit p_limit;
$$;

create or replace function lead_monthly_trend(p_brand_ids uuid[], p_months int default 12)
returns table (month date, total bigint, won bigint, lost bigint)
language sql stable security invoker
as $$
  select
    date_trunc('month', date_created)::date as month,
    count(*) as total,
    count(*) filter (where status = 'won') as won,
    count(*) filter (where status = 'lost') as lost
  from leads
  where deleted_at is null
    and (p_brand_ids is null or brand_id = any(p_brand_ids))
    and date_created >= (date_trunc('month', now()) - (p_months || ' months')::interval)
  group by 1
  order by 1;
$$;

create or replace function lead_owner_counts(p_brand_ids uuid[], p_from timestamptz, p_to timestamptz, p_limit int default 10)
returns table (owner_id uuid, owner_name text, total bigint, won bigint)
language sql stable security invoker
as $$
  select up.id, coalesce(up.full_name, up.email), count(l.id), count(l.id) filter (where l.status = 'won')
  from leads l
  join user_profiles up on up.id = l.assigned_to
  where l.deleted_at is null
    and (p_brand_ids is null or l.brand_id = any(p_brand_ids))
    and l.date_created between p_from and p_to
  group by up.id, up.full_name, up.email
  order by count(l.id) desc
  limit p_limit;
$$;

create or replace function lead_data_quality(p_brand_ids uuid[])
returns table (
  total bigint,
  missing_email bigint,
  invalid_email bigint,
  missing_country bigint,
  unassigned bigint,
  missing_company bigint,
  duplicate_email bigint,
  score numeric
)
language sql stable security invoker
as $$
  with base as (
    select * from leads
    where deleted_at is null and (p_brand_ids is null or brand_id = any(p_brand_ids))
  ),
  dupes as (
    select lower(email) as email from base where email is not null and email <> ''
    group by lower(email) having count(*) > 1
  )
  select
    count(*),
    count(*) filter (where email is null or email = ''),
    count(*) filter (where email is not null and email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
    count(*) filter (where country is null or country = ''),
    count(*) filter (where assigned_to is null),
    count(*) filter (where company is null or company = ''),
    (select count(*) from dupes),
    round(
      100 - least(100, (
        (count(*) filter (where email is null or email = '')) +
        (count(*) filter (where country is null or country = '')) +
        (count(*) filter (where assigned_to is null)) +
        (count(*) filter (where company is null or company = ''))
      )::numeric / greatest(count(*), 1) * 100)
    , 1)
  from base;
$$;

create or replace function analytics_summary(p_brand_ids uuid[], p_from date, p_to date)
returns table (
  users bigint, new_users bigint, sessions bigint, engaged_sessions bigint,
  views bigint, conversions bigint, organic bigint, paid bigint, referral bigint,
  direct bigint, social bigint
)
language sql stable security invoker
as $$
  select
    coalesce(sum(users),0), coalesce(sum(new_users),0), coalesce(sum(sessions),0), coalesce(sum(engaged_sessions),0),
    coalesce(sum(views),0), coalesce(sum(conversions),0), coalesce(sum(organic_traffic),0), coalesce(sum(paid_traffic),0),
    coalesce(sum(referral_traffic),0), coalesce(sum(direct_traffic),0), coalesce(sum(social_traffic),0)
  from analytics_daily
  where (p_brand_ids is null or brand_id = any(p_brand_ids))
    and date between p_from and p_to;
$$;

create or replace function analytics_trend(p_brand_ids uuid[], p_from date, p_to date)
returns table (date date, users bigint, sessions bigint, conversions bigint)
language sql stable security invoker
as $$
  select date, sum(users), sum(sessions), sum(conversions)
  from analytics_daily
  where (p_brand_ids is null or brand_id = any(p_brand_ids))
    and date between p_from and p_to
  group by date
  order by date;
$$;

create or replace function analytics_top_pages(p_brand_ids uuid[], p_from date, p_to date, p_limit int default 10)
returns table (landing_page text, page_title text, views bigint, conversions bigint)
language sql stable security invoker
as $$
  select landing_page, max(page_title), sum(views), sum(conversions)
  from analytics_pages
  where (p_brand_ids is null or brand_id = any(p_brand_ids))
    and date between p_from and p_to
  group by landing_page
  order by sum(views) desc
  limit p_limit;
$$;
