# 08 — Proposed Implementation File Map

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [02-ARCHITECTURE-INTEGRATION.md](./02-ARCHITECTURE-INTEGRATION.md) | [10-PHASE-ROADMAP.md](./10-PHASE-ROADMAP.md)

---

## 1. Files to Remain Untouched (`VERIFIED`)

All existing marketing pages (`src/app/page.tsx`, `about/`, `process/`, `contact/`, `services/`, `work/`, `blog/`, `privacy-policy/`, `terms-and-conditions/`), `src/content/*`, `src/styles/tokens.css`, `src/components/ui/*` (existing primitives), `src/components/home/*`, `src/components/services/*`, `src/components/demos/*`, and `src/app/api/contact/*` remain untouched (with optional cross-links in Phase-11 only).

---

## 2. Future File-by-File Integration Plan (`PROPOSED`)

| File Path | New / Modify | Responsibility | Phase | Dependencies |
|---|---|---|---|---|
| `package.json`, `package-lock.json` | Modify | Add `@supabase/supabase-js`, `@supabase/ssr` | Phase-02 | None |
| `.env.example`, `src/lib/env.ts` | Modify | Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USER_ID`, `RESOURCES_ENABLED` | Phase-02 | `zod` |
| `next.config.ts` | Modify | Add Supabase host to CSP (`connect-src`, `img-src`) & `images.remotePatterns` | Phase-02 / 14 | `env.ts` |
| `src/types/resources.ts`, `src/types/affiliates.ts` | New | Domain types & public projections | Phase-02 | None |
| `supabase/migrations/*.sql`, `supabase/seeds/*.sql` | New | V1/V2 schema, RLS policies, indexes, initial categories | Phase-02 / 15 | Supabase CLI |
| `src/lib/supabase/client.ts`, `server.ts`, `admin.ts`, `middleware.ts` | New | Browser, SSR async-cookie, service-role, and session refresh clients | Phase-02 / 03 | `@supabase/ssr`, `@supabase/supabase-js` |
| `src/middleware.ts` | New | Scope session refresh & redirect guard to `/admin/:path*`, `/auth/:path*` | Phase-03 | `lib/supabase/middleware.ts` |
| `src/lib/server/admin-auth.ts` | New | `requireAdmin()` server guard (`getUser()` + `ADMIN_USER_ID` + `admin_users`) | Phase-03 | `lib/supabase/server.ts` |
| `src/app/layout.tsx` & `src/app/(public)/layout.tsx` | Modify / New | Isolate public `Header`/`Footer` into `(public)` route group | Phase-04 | Existing `Header`, `Footer` |
| `src/app/auth/callback/route.ts` | New | Supabase OTP / Magic Link code exchange | Phase-03 | `lib/supabase/server.ts` |
| `src/app/admin/**` | New | Login, dashboard, resources CRUD, categories, affiliates, analytics, settings | Phase-04–06, 10, 15 | `admin-auth.ts`, `components/admin/*` |
| `src/components/admin/**` | New | `AdminSidebar`, `AdminHeader`, `ResourceEditor`, `AdminTable`, `PublishControls`, etc. | Phase-04–06, 10 | `components/ui/*` |
| `src/lib/resources/*`, `src/lib/affiliates/*`, `src/lib/analytics/*` | New | Zod schemas, public queries, link fallback resolver, click/CTR/EPC helpers | Phase-05–10 | `zod`, `lib/supabase/*` |
| `src/content/disclosure.ts` | New | Static editorial & affiliate disclosure copy | Phase-09 | None |
| `src/app/(public)/disclosure/page.tsx` | New | Public `/disclosure` page (required before affiliate links go live) | Phase-09 | `content/disclosure.ts` |
| `src/app/(public)/resources/**` | New | `/resources`, `/resources/[slug]`, `/resources/category/[slug]`, `/resources/collections/[slug]` | Phase-07–08, 15 | `lib/resources/*`, `components/resources/*` |
| `src/components/resources/**` | New | `ResourceCard`, `ResourceGrid`, `ResourceFilters`, `ResourceDetail`, `AffiliateButton`, etc. | Phase-07–09, 15 | `components/ui/*` |
| `src/app/go/[slug]/route.ts`, `src/app/api/analytics/click/route.ts` | New | Safe tracked redirect & direct-link click beacon | Phase-10 | `lib/affiliates/*`, `lib/analytics/*` |
| `src/config/navigation.ts`, `src/config/site.ts` | Modify | Add `Resources` nav link, `/disclosure` footer link, `resourcesEnabled` flag | Phase-07 / 09 | None |
| `src/app/sitemap.ts`, `src/app/robots.ts` | Modify | Add dynamic resource URLs with DB-failure fallback; disallow `/admin/`, `/auth/`, `/go/` | Phase-12 | `lib/resources/*` |
| `tests/unit/resources/**`, `tests/e2e/resources*.spec.ts` | New | Unit, auth, fallback, E2E, SEO, and a11y tests | Phase-05–13 | `vitest`, `@playwright/test` |
