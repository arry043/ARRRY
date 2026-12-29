# 05 — Database, Unit & Regression Test Report

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02  
**Related:** [PHASE-02-REPORT.md](./PHASE-02-REPORT.md) | [03-RLS-AND-PERMISSIONS.md](./03-RLS-AND-PERMISSIONS.md)

---

## 1. Database Integration Tests (`VERIFIED`)

Executed `supabase/tests/01_rls_and_schema_test.sql` inside a rolled-back transaction against local PostgreSQL 17 (`supabase_db_arrry-resources`), both before and after `supabase db reset`:

- **Result:** **PASS** (`NOTICE: ALL PHASE-02 DATABASE INTEGRATION TESTS PASSED`)
- **Coverage Verified:**
  - Migration integrity: all 8 V1 tables exist, RLS enabled (`relrowsecurity = true`) on all 8 tables, 12 categories seeded, re-running `seed.sql` is idempotent (`INSERT 0 0`, `category_count = 12`).
  - Owner authorization: `anon` denied, non-owner `authenticated` denied, owner with `aal1` denied, owner with `aal2` permitted, inactive owner denied, single-owner partial unique index enforced.
  - Resource publication: `draft`, `archived`, future `scheduled`, and inactive-category resources hidden from `anon` on `public_resources`; `published` and due `scheduled` resources visible.
  - Data integrity: reserved slugs, negative prices, invalid affiliate programme states, duplicate primary links, and invalid link periods rejected.
  - Affiliate confidentiality: `anon` denied on `affiliate_programs` and `resources` base tables; `public_resource_links` excludes `affiliate_link` and `promotional_offer`.
  - Analytics & audit logs: duplicate `event_id` rejected; mutation triggers populate `admin_audit_logs`; `DELETE`/`UPDATE` on `admin_audit_logs` blocked.
  - Storage: `resource-drafts` and `resource-assets` buckets verified; `anon` upload to `storage.objects` denied.

## 2. Local Supabase Data API Check (`VERIFIED`)

- `GET http://127.0.0.1:54321/rest/v1/public_resource_categories?select=slug,name` (`apikey: PUBLISHABLE_KEY`) -> **HTTP 200**
- `GET http://127.0.0.1:54321/rest/v1/affiliate_programs?select=*` -> **HTTP 401**
- `GET http://127.0.0.1:54321/rest/v1/resources?select=*` -> **HTTP 401**

## 3. Application & Regression Test Results (`VERIFIED`)

| Check | Command | Result | Details |
|---|---|---|---|
| TypeScript | `npm run typecheck` | **PASS** | 0 errors |
| ESLint | `npm run lint` | **PASS** | 0 warnings, 0 errors |
| Unit Tests | `npm test` | **PASS** | 20 files, 94 tests passed (87 existing + 7 new Phase-02 tests) |
| Build (Env A: `RESOURCES_ENABLED=false`) | `npm run build` | **PASS** | 35/35 static pages, `103 kB` shared First Load JS |
| Build (Env B: `RESOURCES_ENABLED=true`) | `RESOURCES_ENABLED=true ... npm run build` | **PASS** | 35/35 static pages, `103 kB` shared First Load JS |
| Playwright E2E (Chromium) | `npx playwright test --project=chromium` | **PASS** | 22/22 passed (7 journeys, SEO, `axe-core`, responsive, lab perf) |
| Playwright (Firefox & WebKit) | `npm run test:e2e` | **NOT RUN** | Chromium verified locally; cross-browser runs in CI |
