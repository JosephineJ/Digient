# Digient Growth Stack — Free, Open-Source Setup Guide

This replaces the "hire a developer, pay for n8n hosting + Looker Studio workaround + Buffer"
part of the original SEO/SMM automation plan with one self-hosted, open-source stack that
runs on a genuinely free server. Everything — automation, dashboards, social posting — lives
in the same place. Your existing paid tools (SEMrush, Apollo, Zoho CRM, Claude API, Surfer SEO,
DeepL) plug into it exactly as described in the original plan; only the hosting and the
dashboard/social layers change.

## What changed vs. the original plan, and why

| Original plan | Problem | Replaced with | Cost |
|---|---|---|---|
| n8n on a $6/mo DigitalOcean droplet | Needed a paid VPS + someone to provision it | n8n (same software — it's already free/open-source) self-hosted on a **free-tier VM** | ₹0 |
| Looker Studio + manual Zoho→Sheets sync + optional Supermetrics ($50/mo) | Clunky workaround, no native Zoho connector | **Metabase** (open-source BI tool) reading directly from a Postgres database that n8n keeps in sync | ₹0 |
| Buffer ($18/mo) | Paid | **Postiz** (open-source social scheduler) — same auto-posting job | ₹0 |
| Outreach mail | Apollo already covers this | Unchanged — n8n still drives Apollo Sequences | already paid |

Everything else in the original plan (SEMrush, Apollo, Zoho CRM, Claude API, Surfer SEO, DeepL,
all 4 backlink strategies, the weekly Monday routine) stays exactly the same. Only the server
underneath it is now free and fully under your control.

## The stack, in one picture

```
                         ┌─────────────────────────────────────────┐
                         │        One free VM (Oracle Cloud)        │
                         │                                           │
  SEMrush ──┐            │   ┌────────┐   ┌──────────┐   ┌────────┐ │
  Apollo ───┼──APIs──────┼──▶│  n8n   │──▶│ Postgres │◀──│Metabase│ │──▶ dashboard.digient.com
  Zoho CRM ─┤            │   │(brain) │   │ (leads,  │   │  (BI)  │ │    (your Monday view)
  Claude ───┤            │   └───┬────┘   │ SEO data)│   └────────┘ │
  Surfer ───┤            │       │        └──────────┘              │
  DeepL ────┘            │       ▼                                  │
                         │   ┌────────┐                             │
                         │   │ Postiz │──▶ social.digient.com        │
                         │   │ (SMM)  │    (auto-posts blog links)   │
                         │   └────────┘                              │
                         └─────────────────────────────────────────┘
                                automation.digient.com (n8n UI)
```

All three apps (n8n, Metabase, Postiz) run in Docker containers on one machine, behind a
reverse proxy (Caddy) that gives each one its own HTTPS subdomain automatically.

---

## Step 1 — Get a free server (30 min)

**Recommended: Oracle Cloud "Always Free" tier.** It's the only major cloud with a free tier
generous enough (4 ARM CPUs, 24GB RAM, 200GB disk, forever, no credit-card auto-charge) to
comfortably run all three apps at once.

1. Go to oracle.com/cloud/free and sign up (needs a card for identity verification only —
   Always Free resources are never billed).
2. Create a Compute Instance: shape **VM.Standard.A1.Flex**, 4 OCPUs / 24GB RAM, image
   **Ubuntu 22.04**.
3. In the instance's networking rules, open ports **80** and **443** (for HTTPS) and **22**
   (for SSH).
4. Note the public IP address.

If Oracle sign-up is temporarily out of capacity in your region, the fallback is any ₹400–500/mo
VPS (Hetzner, DigitalOcean) — still far cheaper than the original ₹6,700/mo tool stack, and the
software here is identical either way.

## Step 2 — Point your domain (10 min)

In your DNS provider (wherever digient.in / your domain is managed), add three A records
pointing to the server's IP:

```
automation.digient.in   ->  <server IP>
dashboard.digient.in    ->  <server IP>
social.digient.in       ->  <server IP>
```

## Step 3 — Install Docker and deploy the stack (20 min, your developer or you via copy-paste)

SSH into the server, then:

```bash
# Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && newgrp docker

# Get this repo onto the server
git clone <this-repo-url> digient-stack
cd digient-stack

# Configure secrets
cp .env.example .env
nano .env   # fill in DOMAIN, ACME_EMAIL, and generate the random passwords/keys as noted in the file

# Launch everything
docker compose up -d
```

Caddy automatically requests free HTTPS certificates from Let's Encrypt for all three
subdomains the first time it starts — no manual SSL setup needed.

Load the leads/SEO dashboard schema once:

```bash
docker compose exec -T postgres psql -U <POSTGRES_USER> -d digient < scripts/schema.sql
```

## Step 4 — First login to each app

- **n8n** (automation): `https://automation.digient.in` — log in with `N8N_ADMIN_USER` /
  `N8N_ADMIN_PASSWORD` from your `.env`. Import the starter workflow in
  `n8n-workflows/zoho-lead-sync.json` (Workflows → Import from File), then add your SEMrush,
  Apollo, Zoho, Claude, Surfer, DeepL and Slack credentials exactly as described in the
  original plan's Section 4 — the API keys and steps are unchanged, only the tool asking for
  them (n8n) is now running on your own free server instead of someone else's.
- **Metabase** (dashboards): `https://dashboard.digient.in` — first visit walks you through
  creating an admin account, then "Add a database" → Postgres → host `postgres`, database
  `digient`, using the credentials from `.env`. Metabase will auto-detect the `leads`,
  `blog_posts`, `backlinks`, `outreach_log`, and `social_posts` tables and can auto-generate
  starter dashboards ("X-ray this table") for each — this is your new Monday dashboard,
  replacing Looker Studio.
- **Postiz** (SMM auto-posting): `https://social.digient.in` — create your admin account,
  connect your social channels (LinkedIn, X, Facebook, etc.) under Settings, then in n8n add a
  Postiz node at the end of the daily content-publisher workflow (Workflow 1 in the original
  plan, Section 6 Step 9) so every published blog post auto-generates a social caption via
  Claude and posts it — this is the direct replacement for the Buffer step.

## Step 5 — Rebuild the 3 core n8n workflows

Follow the original plan's Section 6, Steps 9–10 exactly — the workflow logic (Claude writes →
Surfer scores → publish → Postiz posts; SEMrush research; country page builder; the 4 backlink
workflows) is unchanged. The only node that's different is the last step of each: instead of a
Looker/Sheets write, add a **Postgres node** writing into the matching table
(`blog_posts`, `backlinks`, `outreach_log`) from `scripts/schema.sql`, so Metabase picks it up
automatically.

## Step 6 — Your weekly routine stays the same

Monday morning: open `dashboard.digient.in` instead of a Looker Studio email, check the same 7
numbers from the original plan's Section 7, action any Slack alerts. Everything else is
unchanged.

## Ongoing cost

| Item | Cost |
|---|---|
| Server (Oracle Always Free) | ₹0/mo |
| n8n, Metabase, Postiz, Postgres, Caddy | ₹0 (all open-source) |
| Domain (if you don't already have one) | ~₹800/yr |
| SEMrush, Apollo, Zoho CRM | already paying |
| Claude API, Surfer SEO, DeepL | same as original plan (~₹12,940/mo) |
| Buffer | removed — saved $18/mo |

Net effect: the exact same automation and lead-gen engine from the original plan, minus the
VPS rent, the Looker/Supermetrics workaround, and the Buffer subscription — because n8n was
always free software, it just needed somewhere free to live.

## Backups (do this — self-hosting means you own the risk)

Everything lives in the Docker named volumes (`postgres_data`, `n8n_data`, etc.). Set up a
weekly cron job on the server:

```bash
docker compose exec -T postgres pg_dumpall -U <POSTGRES_USER> | gzip > backup-$(date +%F).sql.gz
```

Copy that file off the server (e.g. to Google Drive or S3) on a schedule — Oracle's free tier
has no built-in backup service.
