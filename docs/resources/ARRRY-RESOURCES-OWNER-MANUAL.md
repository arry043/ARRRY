# ARRRY Resources — Owner User Manual

1. **Log In:** Open `/admin/login`, enter `arifquerry@gmail.com`, and enter the 6-digit email OTP at `/admin/verify-email`.
2. **Log Out:** Open the top-right owner menu and click **Sign out**.
3. **Add / Import Resources:** Use `/admin/resources/new` for individual tools or `/admin/resources/import` for dry-run & draft-first import of the 15 starter candidates.
4. **Manage Categories:** Visit `/admin/categories` to add or edit categories.
5. **Publish / Schedule Resources:** Set status to `published` or `scheduled` in `/admin/resources/[id]/edit`.
6. **Collections:** Create curated stacks at `/admin/collections/new`, reorder items with keyboard Move Up / Move Down buttons, and add editorial notes.
7. **Offers & Coupons:** Manage time-bounded deals and coupon codes at `/admin/offers`.
8. **Affiliate Programmes:** Track applications and approvals at `/admin/affiliates`. Only `active` + `approval_confirmed` programmes with `commission_enabled=true` and `AFFILIATE_LINKS_ENABLED=true` emit affiliate links.
9. **Earnings & CSV Import/Export:** Record verified transactions at `/admin/earnings/new`, dry-run import CSVs at `/admin/earnings/import`, and export formula-safe CSVs via `/api/admin/earnings/export`.
10. **Payouts & Reconciliation:** Record payouts and reconcile against confirmed commissions at `/admin/payouts/new`.
11. **Analytics & Campaigns:** Review performance at `/admin/analytics` and manage UTM URLs at `/admin/campaigns`.
12. **Link Health, Audit Logs & Settings:** Check official URLs at `/admin/link-health`, inspect append-only logs at `/admin/audit-logs`, and configure reporting defaults at `/admin/settings`.
13. **Disable Monetization Safely:** Set `AFFILIATE_LINKS_ENABLED=false` or `RESOURCES_ENABLED=false` in Vercel Production.
