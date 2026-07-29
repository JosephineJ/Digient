# Digient

Digient marketing repository.

## Growth stack (free, open-source, self-hosted)

This repo contains a one-server deployment that replaces the paid/hosted parts of the SEO +
SMM + lead-gen automation plan with free, open-source equivalents — automation, lead/SEO
dashboards, and social auto-posting all run together on one free-tier server.

- **n8n** — automation brain (same workflows as the original plan: SEMrush research, Claude
  content generation, Apollo outreach, Zoho CRM lead sync, backlink workflows)
- **Metabase** — open-source dashboards fed by Postgres (replaces Looker Studio + the
  Zoho-to-Sheets workaround)
- **Postiz** — open-source social scheduler (replaces Buffer)
- **Postgres** — shared database holding synced leads, SEO, and backlink data
- **Caddy** — automatic HTTPS reverse proxy

Start here: [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md).

```bash
cp .env.example .env   # fill in your domain, passwords, and API keys
docker compose up -d
```
