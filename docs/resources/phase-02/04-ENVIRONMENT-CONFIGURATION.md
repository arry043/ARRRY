# 04 — Environment Configuration

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02  
**Files:** `.env.example`, `src/lib/env.ts`, `src/lib/supabase/config.ts`

---

## 1. Variable Inventory

| Variable | Scope | Default | Required Condition | Purpose |
|---|---|---|---|---|
| `RESOURCES_ENABLED` | Server-only | `false` | Optional (strict `"true"` or `"false"`) | Master feature flag for Resources DB access |
| `AFFILIATE_LINKS_ENABLED` | Server-only | `false` | Optional (strict `"true"` or `"false"`) | Master gate for affiliate link monetization |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | `undefined` | Required when `RESOURCES_ENABLED=true` | Supabase API URL (`http://` or `https://`) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | `undefined` | Required when `RESOURCES_ENABLED=true` | Supabase publishable/anon key |
| `ADMIN_USER_ID` | Server-only | `undefined` | Required for admin operations when `RESOURCES_ENABLED=true` | Single-owner `auth.users.id` UUID |

---

## 2. Feature Flag & Failure Isolation Behaviour

- **Case 1 (`RESOURCES_ENABLED=false`, no Supabase vars):** Existing site builds and runs with zero DB clients initialized.
- **Case 2 (`RESOURCES_ENABLED=false`, invalid Supabase vars):** Existing site remains 100% operational; Resources config returns `null` without throwing.
- **Case 3 (`RESOURCES_ENABLED=true`, missing/invalid Supabase vars):** `getPublicSupabaseConfig()` / `getAdminSupabaseConfig()` throws an actionable, redacted error when accessed; unrelated marketing routes remain unaffected.
- **Case 4 (`RESOURCES_ENABLED=true`, valid config):** Public and SSR Supabase clients initialize lazily per request.
- **Case 5 (`AFFILIATE_LINKS_ENABLED=false`):** Affiliate destinations remain disabled regardless of database programme status.
- **No Default Service Role Key:** `SUPABASE_SERVICE_ROLE_KEY` is intentionally omitted in Phase-02; normal CRUD uses verified owner sessions + RLS.
