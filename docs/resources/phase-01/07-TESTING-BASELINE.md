# 07 — Testing & Performance Baseline

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Audited Revision:** `939643447df5ad5c10a054f2e5df57a3058e4787`  
**Related:** [01-REPOSITORY-AUDIT.md](./01-REPOSITORY-AUDIT.md) | [06-SEO-SECURITY-PERFORMANCE.md](./06-SEO-SECURITY-PERFORMANCE.md)

---

## 1. Baseline Verification Results (`VERIFIED`)

All checks were executed locally against the unmodified repository without installing dependencies or editing code.

| Check | Command | Result | Duration | Details |
|---|---|---|---|---|
| TypeScript Typecheck | `npm run typecheck` (`tsc --noEmit`) | **PASS** | `1.12s` | 0 errors (`strict: true`) |
| ESLint | `npm run lint` (`eslint .`) | **PASS** | `2.19s` | 0 warnings, 0 errors |
| Unit Tests | `npm test` (`vitest run`) | **PASS** | `0.91s` | 19 test files, 87 tests passed (includes mocked Resend/Turnstile tests; no real emails sent) |
| Production Build | `npm run build` (`next build`) | **PASS** | `9.62s` | Next.js `15.5.29`; 35/35 static pages generated; `103 kB` shared First Load JS |
| Playwright E2E + A11y + Perf (Chromium) | `npx playwright test --project=chromium` | **PASS** | `26.04s` | 22/22 passed: 7 user journeys, SEO/sitemap/robots, 12-route `axe-core` WCAG 2.2 AA (0 violations), 12-route responsive (320px–1920px), 7-route lab perf |
| Playwright (Firefox & WebKit) | `npm run test:e2e` (all 3 projects) | **NOT RUN** | — | Chromium run locally; Firefox & WebKit run in GitHub Actions CI |
| Lighthouse CLI | — | **NOT RUN** | — | Local lab timings collected via Playwright `PerformanceObserver` instead |

---

## 2. Local Lab Performance & Bundle Baseline (`VERIFIED`)

*Note: Local lab measurements on `next start -p 3015 -H 127.0.0.1` (macOS arm64) are not real-user field CrUX metrics.*

| Route | Route Size | First Load JS | Lab TTFB | Lab FCP | Lab CLS |
|---|---|---|---|---|---|
| `/` | `8.62 kB` | `175 kB` | `3 ms` | `60 ms` | `0` |
| `/services` | `4.93 kB` | `189 kB` | `3 ms` | `48 ms` | `0` |
| `/services/ai-machine-learning` | `3.23 kB` | `125 kB` | `8 ms` | `72 ms` | `0` |
| `/work` | `3.60 kB` | `170 kB` | `5 ms` | `44 ms` | `0` |
| `/contact` | `7.43 kB` | `145 kB` | `5 ms` | `40 ms` | `0` |
| `/blog` | `17.5 kB` | `206 kB` | `5 ms` | `52 ms` | `0` |
| `/blog/modern-web-application-architecture` | `3.25 kB` | `164 kB` | `6 ms` | `52 ms` | `0` |

---

## 3. Proposed Future Testing Coverage Matrix (`PROPOSED`)

| Area | Test Type | Target Scope | Phase |
|---|---|---|---|
| Resource CRUD & Zod Validation | Vitest (Unit) | Schema validation, reserved slugs, pros/cons, pricing/license fields | Phase-05 |
| Admin Authorization & RLS | Vitest + Integration | `requireAdmin()` rejects unauthenticated & non-owner users; RLS blocks anon writes | Phase-03 |
| Draft & Scheduled Isolation | Vitest + Playwright | `draft`, `archived`, and future `scheduled` resources return `404` publicly & excluded from sitemap | Phase-05 / 08 |
| Affiliate Fallback & Link Validation | Vitest (Unit) | Active vs paused/expired/pending programme fallback; invalid URL disables CTA | Phase-06 |
| Category Filtering & Search | Vitest + Playwright | Category pages, filter pills, search query, empty `StatePanel` | Phase-07 |
| Analytics Events & Deduplication | Vitest (Unit) | Click logging, bot filtering, 5s deduplication, zero-denominator CTR/EPC | Phase-10 |
| Scheduled Publishing | Vitest (Unit) | `published_at <= now()` visibility transition without rebuild | Phase-08 |
| Sitemap & Metadata | Vitest + Playwright | Dynamic `/resources/*` in `sitemap.xml`; DB-down fallback preserves existing sitemap | Phase-12 |
| Responsive & Accessibility | Playwright + `axe-core` | 320px–1920px overflow/image checks + WCAG 2.2 AA on `/resources*` & `/disclosure` | Phase-13 |
| Database Failure & Regression | Vitest + Playwright | Graceful degradation when Supabase is unreachable; all 22 existing E2E tests stay green | Phase-13 |
