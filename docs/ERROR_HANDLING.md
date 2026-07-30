# Error Handling

## Principles

- Every user-facing error is a plain-language message, never a raw stack trace or
  Postgres error code. Server Actions and Route Handlers catch and return
  `{ error: string }`; components render that string in a toast or inline banner.
- `console.error` is used server-side for anything worth debugging later — visible
  in Vercel/Netlify function logs — without leaking detail to the client response.

## Covered states

| Situation | Where it's handled | Behaviour |
|---|---|---|
| Google Sheet disconnected / unreachable | `src/lib/integrations/parse.ts` (`fetchCsvUrl`, `fetchViaApiKey`) | Specific message ("check sharing settings", HTTP status) surfaced in the Add-data-source dialog and sync toast, logged to `sync_logs.error_message` |
| Incorrect column mapping | `src/lib/integrations/sync.ts` | Unmapped fields are simply left null rather than throwing; rows that fail entirely (e.g. no date on an analytics row) increment `rows_failed`, visible in sync history |
| Empty data / no brand data yet | Every dashboard/module | `EmptyState` component with an actionable next step (e.g. "Connect a data source →"), never a blank page or fake chart |
| AI API unavailable / errored | `src/lib/ai/provider.ts` | Throws with the provider's HTTP status + message; Studio pages show it in a toast, the content row is still created (so the brief isn't lost) with an empty body the user can retry from |
| No AI provider configured | `src/lib/ai/provider.ts` (`templateFallback`) | Not an error — a clearly labelled non-AI draft is returned so the workflow stays usable |
| File upload failure / invalid format / oversize | `src/app/api/assets/upload/route.ts`, `src/app/api/data-sources/[id]/upload/route.ts` | Server-side MIME allow-list + 25MB (assets) / 15MB (data source upload) limit, checked before any Storage write; specific reason returned |
| Synchronisation failure | `src/lib/integrations/sync.ts` (`runSync`) | Wrapped in try/catch; on failure, `data_sources.last_sync_status = 'error'` and a `sync_logs` row records the message — visible without leaving the Integrations page |
| Permission denied | `src/lib/auth/session.ts` (`requirePermission`) | Redirects to `/?error=permission_denied` for page-level checks; Server Actions return `{ error }` for action-level checks. RLS is the final backstop even if a check is missed in application code |
| No analytics data | `src/lib/data/analytics.ts` (`hasAnyAnalyticsData`) | Website Analytics and Command Centre show an explicit "no analytics data connected" empty state rather than zeroed charts that look like real zero-traffic data |
| No brand selected | Brand Repository | Explicit prompt to select a brand from the top bar — the module is inherently brand-scoped, so "All Brands" is treated as a valid "nothing selected" state there |
| Not authenticated | `src/middleware.ts` | Redirects to `/login?redirectTo=...` for any protected route; returns to the original page after sign-in |

## Administrator error log

`audit_logs` records structured events (`action`, `entity_type`, `entity_id`,
`brand_id`, `metadata`) for exports, and is written to on every Server Action that
mutates data of consequence. There is currently **no dedicated admin-facing error-log
page** in the UI — `sync_logs` (Integrations → each data source → Sync history) is
the closest built equivalent for the most error-prone subsystem (external data
sync). Extending `audit_logs` with a `severity`/`error` field and a Settings →
Error Log tab is a natural next step if you need a unified view.
