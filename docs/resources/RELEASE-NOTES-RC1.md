# Release Notes — ARRRY Resources — Local Release Candidate 1

**Designation:** `ARRRY Resources — Local Release Candidate 1`
**Target Branch:** `feat/admin`
**Deployment Status:** Local Release Candidate Only (Not Deployed)

## Implemented Features (Phases 01–13)
- **Database & Security:** 9 PostgreSQL migrations (`20261229000100`–`20261230000900`), strict RLS, public projections (`public_resource_categories`, `public_resources`, `public_resource_links`, `resource_slug_history`), private `resource-drafts` → public `resource-assets` media buckets, and 12 seeded categories.
- **Single-Owner Auth:** Passwordless email OTP (`shouldCreateUser: false`) + mandatory TOTP MFA (`aal2`) via `requireAdmin()` / `requireAdminAction()`.
- **Admin Dashboard:** Responsive shell, category CRUD with reassignment delete protection, 9-section Markdown/media/SEO resource editor with optimistic concurrency and private preview, independent affiliate programme & link manager, and IST analytics dashboard with Campaign URL Builder & formula-safe CSV export.
- **Public Experience & SEO:** `/resources`, `/resources/category/[slug]`, `/resources/[slug]` (with HTTP `404` for drafts & `308` historical slug redirects), `/disclosure`, `/go/[slug]` compliant redirect, `/api/og/resources` (`1200×630`), dynamic `sitemap.xml`, JSON-LD structured data, and progressive blog/portfolio/service cross-linking.

## Feature Flags (Safe Defaults)
- `RESOURCES_ENABLED=false`
- `AFFILIATE_LINKS_ENABLED=false`
- `RESOURCE_ANALYTICS_ENABLED=false`

## Local Setup Commands
```bash
npm ci
supabase start
supabase migration up
npm run typecheck && npm run lint && npm test && npm run build
```

## Known Limitations
- Lighthouse CLI not installed locally (lab timings measured via Playwright Navigation & Paint Timing APIs).
- Physical iOS/Android hardware and manual VoiceOver/NVDA screen-reader walkthroughs not executed locally.
- Hosted Supabase, production SMTP OTP delivery, and live merchant programme approvals remain Phase-14B/production prerequisites.
