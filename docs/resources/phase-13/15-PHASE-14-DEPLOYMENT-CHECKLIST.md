# PHASE-14 — Staged Deployment Checklist (DO NOT EXECUTE IN PHASE-13)

## Stage 1 — Existing Website & Database Infrastructure
- [ ] Provision dedicated ARRRY hosted Supabase project (`ap-south-1`).
- [ ] Apply migrations `20261229000100` through `20261230000900` and verify `resource_categories` seed (12 rows).
- [ ] Verify storage buckets (`resource-drafts` private, `resource-assets` public) and RLS policies.
- [ ] Configure `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel with `RESOURCES_ENABLED=false`, `AFFILIATE_LINKS_ENABLED=false`, `RESOURCE_ANALYTICS_ENABLED=false`.

## Stage 2 — Owner Authentication
- [ ] Disable public signup in Supabase Auth; configure SMTP OTP template.
- [ ] Provision owner Auth user and `public.admin_users` row (`mfa_bootstrap_enabled = true`) + set `ADMIN_USER_ID`.
- [ ] Sign in at `/admin/login`, complete email OTP + TOTP enrollment at `/admin/mfa/setup`, verify `mfa_bootstrap_enabled` closes to `false`.

## Stage 3 — Public Resources (Official Links Only)
- [ ] Create and publish initial resources using verified official URLs (`AFFILIATE_LINKS_ENABLED=false`).
- [ ] Set `RESOURCES_ENABLED=true` and run production smoke tests (`/resources`, `/resources/[slug]`, `/disclosure`, `/sitemap.xml`, `/api/og/resources`).

## Stage 4 — Approved First-Party Analytics
- [ ] Set `RESOURCE_ANALYTICS_ENABLED=true` and verify `/admin/analytics` and `/api/admin/analytics/export`.

## Stage 5 — Verified Affiliate Programmes
- [ ] Individually verify merchant approvals, compliance terms (`allows_redirect` vs `direct_link_required`), and test links.
- [ ] Enable `AFFILIATE_LINKS_ENABLED=true` and confirm inline disclosures render alongside monetized CTAs.
