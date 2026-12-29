# 01 — Supabase Setup & Local Development

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02 (Supabase Configuration, PostgreSQL Database Architecture & RLS)  
**Related:** [PHASE-02-REPORT.md](./PHASE-02-REPORT.md) | [04-ENVIRONMENT-CONFIGURATION.md](./04-ENVIRONMENT-CONFIGURATION.md)

---

## 1. Installed Dependencies (`VERIFIED`)

| Package | Version | Scope | Purpose |
|---|---|---|---|
| `@supabase/supabase-js` | `^2.121.0` | `dependencies` | PostgreSQL Data API, Auth, and Storage client |
| `@supabase/ssr` | `^0.12.7` | `dependencies` | Cookie-based SSR Auth client for Next.js 15 App Router |
| `server-only` | `^0.0.1` | `dependencies` | Build-time guard preventing server module imports in client bundles |
| Supabase CLI | `2.117.0` | Global (`/opt/homebrew/bin/supabase`) | Local Docker stack, migrations, type generation |

---

## 2. Local Docker & Supabase Configuration (`VERIFIED`)

- **Project Identifier:** `arrry-resources` (`supabase/config.toml`)
- **Database Engine:** PostgreSQL `17` (local port `54322`, shadow port `54320`)
- **Local Services:** API (`54321`), Studio (`54323`), Mailpit local SMTP (`54324`), Auth, Storage, Realtime.
- **Public Signups Disabled:** `enable_signup = false` under both `[auth]` and `[auth.email]` in `supabase/config.toml`.
- **Allowed Auth Redirects:** `http://localhost:3000/auth/callback` and `http://127.0.0.1:3000/auth/callback`.

---

## 3. Local Development Commands

```bash
# Start local Supabase services (requires Docker Desktop running)
supabase start

# Check service status & local URLs
supabase status

# Stop local Supabase services (preserves local volume)
supabase stop

# Clean reset: replay all migrations + apply supabase/seed.sql
supabase db reset

# Run SQL integration test suite against local PostgreSQL
psql "$(supabase status -o env | grep DB_URL | cut -d= -f2-)" -v ON_ERROR_STOP=1 -f supabase/tests/01_rls_and_schema_test.sql

# Regenerate TypeScript database types after any schema change
supabase gen types typescript --local > src/types/database.generated.ts
```

---

## 4. Hosted Provisioning Prerequisites (Deferred to Phase-14)

- Dedicated ARRRY Supabase project in **Mumbai (`ap-south-1`)** on Free tier initially.
- Disable public email signups in Supabase Dashboard Auth settings.
- Configure `Site URL` (`https://arrry.in`) and Redirect URLs (`https://arrry.in/auth/callback`).
- Provision single-owner `auth.users` account and insert corresponding UUID into `public.admin_users` via trusted SQL.
