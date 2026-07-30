# Roles & Permissions

Defined once in `src/lib/constants/roles.ts` (`PERMISSIONS` matrix) and enforced at
three independent layers so a bug in one layer can't become a privilege escalation:

1. **UI** — `can(role, permission)` hides/disables actions the role can't take.
2. **Server Actions / Route Handlers** — `requirePermission(permission)` from
   `src/lib/auth/session.ts` re-checks server-side before every mutation; UI hiding
   is a convenience, not the security boundary.
3. **Database (RLS)** — Postgres policies re-check role and brand access again
   independent of the application code, using `current_app_role()`,
   `has_brand_access()`, `can_write_content()`, `can_manage_campaigns()`,
   `is_admin()` (`supabase/migrations/0002_core_tables.sql` and `0010_rls_policies.sql`).

## Roles

| Role | Summary |
|---|---|
| **Admin** | Full access: users, brands, integrations, lead status edits, AI knowledge approval, templates, hard deletes, full data export |
| **Marketing Manager** | Dashboards, generate/edit/approve content, upload assets, manage campaigns, reports, lead classification updates |
| **Marketing Executive** | Generate drafts, upload assets, update assigned content, view dashboards, add campaign notes |
| **Viewer** | Read-only: dashboards, reports, approved content |

## Permission matrix

| Permission | Admin | Manager | Executive | Viewer |
|---|:---:|:---:|:---:|:---:|
| Manage users | ✅ | | | |
| Manage brands | ✅ | | | |
| Manage integrations | ✅ | | | |
| Configure AI (knowledge approval) | ✅ | | | |
| Manage templates | ✅ | ✅ | | |
| Delete records (hard delete) | ✅ | | | |
| Export all data | ✅ | | | |
| Edit lead status / owner | ✅ | ✅ | ✅ | |
| Generate content | ✅ | ✅ | ✅ | |
| Approve content | ✅ | ✅ | | |
| Upload assets | ✅ | ✅ | ✅ | |
| Manage campaigns | ✅ | ✅ | | |
| Add campaign notes | ✅ | ✅ | ✅ | |
| View dashboards / reports | ✅ | ✅ | ✅ | ✅ |

## New sign-ups

Every new account starts as **Viewer**, unconditionally — see `docs/SCHEMA.md` for
why this is enforced at the database trigger level rather than just in the sign-up
form. An Admin promotes users from Settings → Users.

## Brand-level access

Independent of role, `user_profiles.brand_access` is a nullable `uuid[]`:
`null` = access to all brands; a specific array = restricted to just those brands.
Admins are typically left `null`. This is checked by `has_brand_access(brand_id)` in
every brand-scoped RLS policy, so a Marketing Executive can be scoped to (for
example) only Bookzzy and Craft32 Dental if desired — set via a direct
`user_profiles` update today (no dedicated UI yet; a natural Settings → Users
extension).
