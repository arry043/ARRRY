# ARRRY Resources V2 — Release Notes

- **Database:** Added Migrations `20261230001200_v2_collections_offers_monetization.sql` and `20261230001300_v2_rls_projections_and_analytics.sql` (Migrations 12 & 13).
- **Collections:** Admin CRUD (`/admin/collections`) + public `/resources/collections` & `/resources/collections/[slug]`.
- **Offers & Coupons:** Admin CRUD (`/admin/offers`), public `/resources/offers` & `/resources/offers/[slug]`, and accessible `CouponCard` with clipboard fallback & screen-reader live status.
- **Earnings & Payouts:** Exact integer-cent accounting, multi-currency FX conversion, CSV dry-run import (`/admin/earnings/import`), formula-safe CSV export (`/api/admin/earnings/export`), and atomic payout settlement reconciliation (`/admin/payouts`).
- **Growth & Ops:** Persistent campaigns (`/admin/campaigns`), SSRF-safe link health checks (`/admin/link-health`), owner settings (`/admin/settings`), append-only audit logs (`/admin/audit-logs`), and 15-resource draft importer (`/admin/resources/import`).
