-- Digient growth-dashboard schema
-- Run once against the "digient" database (created automatically by init-multi-db.sh).
-- n8n workflows write into these tables; Metabase reads from them to build dashboards.

CREATE TABLE IF NOT EXISTS leads (
    id              SERIAL PRIMARY KEY,
    zoho_lead_id    TEXT UNIQUE,
    full_name       TEXT,
    email           TEXT,
    country         TEXT,
    lead_source     TEXT,
    landing_page    TEXT,
    stage           TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    synced_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
    id              SERIAL PRIMARY KEY,
    keyword         TEXT,
    country         TEXT,
    surfer_score    INTEGER,
    url             TEXT,
    published_at    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS backlinks (
    id              SERIAL PRIMARY KEY,
    domain          TEXT,
    target_url      TEXT,
    strategy        TEXT,          -- broken_link | guest_post | haro | skyscraper
    status          TEXT,          -- gained | lost
    detected_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS outreach_log (
    id              SERIAL PRIMARY KEY,
    prospect_email  TEXT,
    sequence_name   TEXT,
    status          TEXT,          -- sent | opened | replied
    sent_at         TIMESTAMPTZ,
    replied_at      TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS social_posts (
    id              SERIAL PRIMARY KEY,
    channel         TEXT,          -- twitter | linkedin | facebook | instagram ...
    post_url        TEXT,
    caption         TEXT,
    posted_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads (created_at);
CREATE INDEX IF NOT EXISTS idx_backlinks_detected_at ON backlinks (detected_at);
CREATE INDEX IF NOT EXISTS idx_outreach_sent_at ON outreach_log (sent_at);
