# 09 — Risk Register

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [02-ARCHITECTURE-INTEGRATION.md](./02-ARCHITECTURE-INTEGRATION.md) | [06-SEO-SECURITY-PERFORMANCE.md](./06-SEO-SECURITY-PERFORMANCE.md)

---

## 1. Confirmed Repository Findings vs Future Integration Risks

- **Confirmed Findings (`VERIFIED`):**
  1. `src/app/layout.tsx` (lines 48–57) couples `<Header />` and `<Footer />` to the root layout, which would leak marketing navigation into `/admin/*` unless isolated via route groups.
  2. `src/config/tokens.ts` (line 17) lists `muted: '#87919A'` while `src/styles/tokens.css` (line 23) was darkened to `#656F7A` for WCAG 2.2 AA contrast.
  3. `arrry-resources-implementation-plan.md` and `AGENTS.md` are absent from the repository; `.env.local` is absent.
- **Future Integration Risks (`PROPOSED`):** All database, auth, affiliate, caching, and privacy risks below.

---

## 2. Prioritized Risk Register

| ID | Risk | Type | Prob. | Impact | Severity | Mitigation | Phase |
|---|---|---|---|---|---|---|---|
| R-01 | Unauthorized admin access or RLS bypass | Future | Low | Critical | **Critical** | Disable public signups; enforce `requireAdmin()` (`getUser()` + `ADMIN_USER_ID` + `admin_users` check) on every RSC/Action/API + PostgreSQL RLS | Phase-03 |
| R-02 | Draft, archived, or future-scheduled resource exposure | Future | Med | High | **High** | Enforce `status IN ('published','scheduled') AND published_at <= now()` in RLS & queries; `noindex` on previews | Phase-02 / 05 |
| R-03 | Build-time failure when Supabase is unreachable or unconfigured | Future | High | High | **High** | Gate with `RESOURCES_ENABLED` flag; wrap `sitemap.ts` & `/resources` queries in `try/catch` with fallback to empty `StatePanel` | Phase-02 / 07 / 12 |
| R-04 | Root layout & CSS conflicts with `/admin/*` | **Confirmed** | High | Med | **High** | Move `<Header />` / `<Footer />` into `src/app/(public)/layout.tsx`; reuse `src/styles/tokens.css` exclusively | Phase-04 |
| R-05 | Open redirect / unvalidated URLs in `/go/[slug]` | Future | Med | High | **High** | Never accept `?url=` params; resolve only from DB `resource_links` + validate `https:` protocol + `no-store` | Phase-06 / 10 |
| R-06 | Missing affiliate disclosure when affiliate links go live | Future | Med | High | **High** | Enforce exit gate: `/disclosure` + inline `AffiliateDisclosure` component must ship **before** any affiliate link is activated | Phase-09 |
| R-07 | Environment validation failures on Vercel / CI | Future | Med | High | **High** | Keep all new Supabase env vars optional in `src/lib/env.ts` until `RESOURCES_ENABLED=true` | Phase-02 / 14 |
| R-08 | Private affiliate notes/commissions leaked in RSC props | Future | Low | High | **High** | Explicit column projections on public queries; `affiliate_programs` table strictly admin-only RLS | Phase-02 / 07 |
| R-09 | Existing website regression or DB dependency leakage | Future | Low | High | **High** | Zero Supabase imports in existing routes/layout; run full existing Vitest + Playwright suite in CI | Phase-02–14 |
| R-10 | Incorrect caching serving stale/unpublished resources | Future | Med | Med | **Medium** | Tag public queries (`revalidateTag('resources')`) and call `revalidateTag` on every admin publish/archive mutation | Phase-05 / 08 |
| R-11 | Affiliate link expiry or programme pause breaking CTAs | Future | Med | Med | **Medium** | Deterministic fallback to `official_website` when `affiliate_programs.status !== 'active'` | Phase-06 |
| R-12 | Third-party affiliate programme redirect restrictions | Future | Med | Med | **Medium** | Per-programme `allows_redirect` boolean; use direct affiliate URL + `sendBeacon` when false | Phase-06 / 10 |
| R-13 | Duplicate or bot-inflated analytics events | Future | High | Low | **Medium** | Bot user-agent filtering + 5s salted-hash deduplication; never infer conversions from clicks | Phase-10 |
| R-14 | Navigation wrapping on desktop header with `Resources` added | **Confirmed** | Low | Low | **Low** | Single 9-char `Resources` link fits `1024px+` header; verify in Playwright `320px–1920px` suite | Phase-07 / 13 |
| R-15 | Search engine indexing of `/admin`, `/go`, or `?q=` URLs | Future | Med | Low | **Low** | `robots.ts` disallow `/admin/`, `/auth/`, `/go/`; `noindex, nofollow` metadata; canonicalize filter params | Phase-12 |
| R-16 | Outdated product pricing or licensing info | Future | High | Low | **Low** | Display `pricing_note` + `updated_at` timestamp + disclaimer; separate `license_type` from `pricing_model` | Phase-05 / 08 |
| R-17 | Storage misconfiguration / SVG XSS via uploads | Future | Low | Med | **Medium** | Restrict uploads to PNG/JPEG/WebP/AVIF (<=2 MB), block SVG uploads, admin-only Storage write RLS | Phase-04 / 05 |
| R-18 | Privacy / GDPR / cookie compliance on click tracking | Future | Low | Med | **Medium** | Cookie-free first-party tracking using salted daily hash (no raw IP); update `/privacy-policy` | Phase-09 / 10 |
| R-19 | Supabase service availability or free-tier pause/cost | Future | Low | Med | **Medium** | Graceful degradation to `StatePanel`; zero impact on core ARRRY marketing site | Phase-07 / 14 |
| R-20 | Stale `muted` color in `src/config/tokens.ts` (`#87919A`) | **Confirmed** | Low | Low | **Low** | Use CSS var `--color-muted` (`#656F7A`); sync `tokens.ts` in Phase-04 | Phase-04 |
