# ARRRY Resources V2 — Architecture & Database Report (`PHASE-15`)

```mermaid
flowchart LR
  Public["Public Visitor (/resources, /collections, /offers)"] --> Views["Safe Public Views (public_resources, public_resource_collections, public_resource_offers)"]
  Admin["Owner Admin (/admin/*, Email OTP-only)"] --> RLS["RLS (is_active_owner AND has_owner_email_otp_assurance)"]
  RLS --> Tables["V2 Tables (collections, offers, transactions, payouts, campaigns, link_health, settings)"]
```

- **Additive Migrations:** `20261230001200_v2_collections_offers_monetization.sql` and `20261230001300_v2_rls_projections_and_analytics.sql` (Migrations 12 & 13).
- **Financial Precision:** `numeric(14,2)` / `numeric(14,6)` in SQL + integer-cent helpers in `src/lib/finance/calculations.ts`; `affiliate_payout_items` trigger enforces atomic settlement and blocks over-allocation.
- **Security:** `affiliate_transactions`, `affiliate_payouts`, `affiliate_payout_items`, `resource_settings`, `resource_link_health_checks`, and `resource_campaigns` have zero `anon` access. Link health probing enforces SSRF validation (`src/lib/security/safe-url.ts`).
