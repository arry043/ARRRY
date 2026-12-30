# 11 — Phase-14F Readiness

Production is live with `RESOURCES_ENABLED=true`, `AFFILIATE_LINKS_ENABLED=false`, and `RESOURCE_ANALYTICS_ENABLED=false`.

Next steps for **Phase-14F** (do not execute until authorized):
1. **Initial Approved Resource Publication:** Author and publish the first curated official-destination resources via `https://arrry.in/admin/resources/new` (using `resource-drafts` → `resource-assets` promotion).
2. **Analytics Activation:** Enable `RESOURCE_ANALYTICS_ENABLED=true` in Vercel Production and verify first-party view/click tracking and CSV export.
3. **Affiliate Programme Verification:** Add and verify approved affiliate programmes in `/admin/affiliates` with accurate commission/expiration/redirect rules.
4. **Commercial Disclosure Review:** Confirm `/disclosure` and per-resource disclosure notices accurately reflect active programmes.
5. **Affiliate Link Activation:** Enable `AFFILIATE_LINKS_ENABLED=true` in Vercel Production and verify `/go/[slug]` and direct-link eligibility.
