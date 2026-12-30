# Phase-15B — Advanced Analytics Verification

## 1. Server-Side Aggregation & V2 Metrics

Updated `src/lib/server/admin-analytics.ts` and `src/components/admin/analytics/AnalyticsDashboardClient.tsx`:
- **Engagement RPC:** `public.get_v2_engagement_summary(p_start, p_end)` aggregates `resource_engagement_events` into `collectionViews`, `offerViews`, `couponCopies`, `collectionResourceClicks`, and `offerRedemptionClicks`.
- **Monetization KPIs:**
  - `confirmedConversions`: count of `confirmed`, `partially_settled`, and `settled` transactions in the selected date range.
  - `confirmedEarningsBase`: total base-currency (`INR`) earnings for the period.
  - `epc`: Earnings Per Affiliate Click (`confirmedEarningsBase / affiliateClicks`, or `null` when clicks = 0).
  - `rpmv`: Revenue Per Thousand Views (`(confirmedEarningsBase / detailViews) * 1000`, or `null` when views = 0).
- **Previous-Period Comparison:** Parallel count queries over the immediately preceding window (`[start - duration, start)`) for Detail Views, Outbound Clicks, and Affiliate Clicks.
- **Programme Performance Comparison:** Accessible table comparing `confirmedConversions`, `confirmedEarningsBase`, and `pendingEarningsBase` per affiliate programme.

## 2. Frontend Instrumentation & Privacy Gate

- Added `src/components/resources/EngagementViewTracker.tsx` and mounted it on:
  - `src/app/resources/collections/[slug]/page.tsx` (`collection_view`)
  - `src/app/resources/offers/[slug]/page.tsx` (`offer_view`)
- `CouponCard.tsx` instruments `coupon_copy` and `offer_redemption_click` via `/api/analytics/engagement`.
- When `RESOURCE_ANALYTICS_ENABLED=false` (current production & preview default):
  - Client trackers exit immediately without network calls.
  - `POST /api/analytics/engagement` fails closed with HTTP `202 { recorded: false, reason: 'disabled' }`.
