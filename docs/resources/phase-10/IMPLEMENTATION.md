# PHASE-10 — Analytics & Attribution Implementation

## Scope Implemented

1. **Database Ingestion RPCs (`20261229000800_resources_affiliate_analytics_v1.sql`):**
   - `record_resource_view(...)` and `record_resource_click(...)` (`SECURITY DEFINER`, `SET search_path = ''`): verify target `resource_id` is present in `public_resources`, verify link ownership when `link_id` is supplied, reject invalid writes cleanly, and deduplicate by `event_id`.
   - Zero PII columns recorded (no IPs, user-agents, emails, or cookies).
2. **Environment & Guards (`src/lib/analytics/resources-analytics.ts`, `src/lib/supabase/config.ts`):**
   - Added `RESOURCE_ANALYTICS_ENABLED=false` (strict boolean parsing).
   - Pure Zod schemas (`analyticsViewPayloadSchema`, `analyticsClickPayloadSchema`) rejecting `@` email characters in UTMs.
   - Automated traffic (`isAutomatedUserAgent`) and Next.js prefetch (`isPrefetchRequest`) filters.
   - Safe referrer host parser, CTR computation (`calculateCtr` returning `null` when views <= 0), and spreadsheet formula-safe CSV escaping (`escapeCsvCell`).
3. **Collection Endpoints & Redirect Tracker:**
   - `POST /api/analytics/view`, `POST /api/analytics/click`: validates payload, skips bots/prefetch, calls Supabase RPCs.
   - `GET /go/[slug]`: resolves active eligible affiliate redirect (respecting `AFFILIATE_LINKS_ENABLED` and `allows_redirect`) with official fallback, logs click server-side once, returns `307` with `Cache-Control: no-store, private, max-age=0` & `X-Robots-Tag: noindex, nofollow`.
   - `<ResourceViewTracker />`: client component mounted strictly on public `/resources/[slug]` detail page (never on `/admin/resources/[id]/preview`).
4. **Admin Analytics Dashboard & Dashboard Summary:**
   - Activated `Analytics` in `src/config/admin-navigation.ts`.
   - `src/lib/server/admin-analytics.ts`: IST (`Asia/Kolkata`) date-range filtering (`today`, `yesterday`, `7d`, `30d`, `90d`, custom), resource/category/source/campaign filtering, source normalization (`LinkedIn`, `YouTube`, `Facebook`, `Instagram`, referrals, direct), Top Resources CTR table, CTA placement breakdown, and Campaign URL Builder presets.
   - `GET /api/admin/analytics/export`: AAL2-protected CSV download with private no-store headers.
   - Connected 30-day Engagement Summary (`analyticsSummary`) into `/admin` dashboard overview (`src/lib/server/admin-dashboard.ts`).
