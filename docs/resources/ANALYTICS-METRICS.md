# ARRRY Resources — Analytics Metrics & Attribution Specification

**Authoritative Implementations:**
- Pure Helpers & Schemas: `src/lib/analytics/resources-analytics.ts`
- Ingestion Endpoints: `src/app/api/analytics/view/route.ts`, `src/app/api/analytics/click/route.ts`, `src/app/go/[slug]/route.ts`
- Server Aggregation & CSV Export: `src/lib/server/admin-analytics.ts`, `src/app/api/admin/analytics/export/route.ts`
- Database RPCs: `public.record_resource_view`, `public.record_resource_click` (`supabase/migrations/20261229000800_resources_affiliate_analytics_v1.sql`)

---

## 1. Tracked Metrics & Definitions

| Metric | Source Table | Inclusion Rules |
|---|---|---|
| **Qualified Detail Views** | `resource_views` (`page_type = 'detail'`) | Published public resource views triggered by non-bot, non-prefetch browsers; de-duplicated by client `event_id` UUID (`ON CONFLICT (event_id) DO NOTHING`). |
| **Outbound Clicks** | `resource_clicks` | Non-bot, non-prefetch clicks to `/go/[slug]` or beacon `/api/analytics/click` on valid published resources & active links. |
| **Affiliate Clicks** | `resource_clicks` (`is_affiliate = true`) | Outbound clicks resolved to an eligible, active affiliate link when `AFFILIATE_LINKS_ENABLED=true`. |
| **Official Clicks** | `resource_clicks` (`is_affiliate = false`) | Outbound clicks to official site, docs, GitHub, download, or tutorial destinations. |
| **Detail Page CTR (%)** | Computed | `Number(((detailClicks / detailViews) * 100).toFixed(2))`; returns `null` (rendered as `—`) when `detailViews <= 0`. |

---

## 2. Privacy & Noise Filtering Guards

- **Zero PII Stored:** No raw IP addresses, browser cookies, user-agent strings, or email identifiers are stored in `resource_views` or `resource_clicks`. UTM fields containing `@` are rejected by Zod.
- **Bot & Prefetch Exclusion:** Requests matching automated user-agent signatures (`bot`, `crawler`, `spider`, `headless`, `lighthouse`, `curl`, `wget`, `playwright`, etc.) or `Purpose: prefetch` / `Sec-Purpose: prefetch` / `Next-Router-Prefetch` headers are ignored cleanly (`202` on API beacons; redirect still executes on `/go/[slug]`).
- **Admin Preview Isolation:** `/admin/resources/[id]/preview` renders no public tracking script.
- **No Double Counting:** `/go/[slug]` tracks server-side on redirect (`isTrackedRedirect`), while direct-link clicks fire once via `ResourceLink` client beacon.

---

## 3. Timezone & Data Export

- **Storage:** All `occurred_at` timestamps are stored in **UTC**.
- **Admin Aggregation:** Range presets (`Today`, `Yesterday`, `Last 7 days`, `Last 30 days`, `Last 90 days`, custom `From`/`To`) compute UTC boundaries aligned to **`Asia/Kolkata` (`IST`, UTC+05:30)** midnights.
- **CSV Export (`/api/admin/analytics/export`):** Protected by `requireAdminAction()` (AAL2 verified), `Cache-Control: no-store, private, max-age=0`, and `escapeCsvCell()` formula-injection neutralization (prefixing `=`, `+`, `-`, `@`, `\t`, `\r` with `'`).
