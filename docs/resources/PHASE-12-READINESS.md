# ARRRY Resources — Phase-12 Readiness & Hardening Handoff

## 1. Current System Status

All V1 core capabilities from **Phase-05 through Phase-11** are implemented, integrated, and verified locally on branch `feat/admin`:
- Category & Resource CRUD with private draft preview and `resource-drafts` → `resource-assets` promotion
- Single-owner AAL2 MFA authorization on every admin server component, server action, and export route
- Independent Affiliate Programmes & Resource Links with 8-layer eligibility & automatic official fallback
- Public `/resources`, `/resources/category/[slug]`, `/resources/[slug]`, `/disclosure`, and `/go/[slug]`
- First-party privacy-safe analytics, IST reporting, CSV export, and Campaign URL Builder
- Bidirectional cross-linking preserving all 36 static/SSG marketing & transparency pages

## 2. Phase-12 Action Checklist (Production Hardening & Launch Staging)

1. **Hosted Infrastructure Provisioning (Not Started in Phase-05..11):**
   - Create dedicated ARRRY hosted Supabase project (Mumbai region `ap-south-1` preferred).
   - Apply migrations `20261229000100` through `20261229000800` and seed `resource_categories`.
   - Follow `docs/resources/phase-03/` owner bootstrap runbook to register the real owner Auth UUID in `public.admin_users`, enroll real hardware/app TOTP MFA, and close `mfa_bootstrap_enabled`.
2. **Environment Configuration:**
   - Configure hosted `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` at build + runtime so `next.config.ts` CSP (`img-src` / `connect-src`) embeds the exact Supabase project origin.
   - Roll out cautiously: verify `/admin` first with `RESOURCES_ENABLED=true`, `AFFILIATE_LINKS_ENABLED=false`, `RESOURCE_ANALYTICS_ENABLED=true`; enable `AFFILIATE_LINKS_ENABLED=true` only after live partner approvals and link checks.
3. **Security & Browser Coverage:**
   - Execute full CSP, HSTS, rate-limit, and cross-browser Firefox/WebKit checks in staging CI (only Chromium was installed locally).
4. **Deferred V2 Scope (Explicitly Out of Phase-05..11):**
   - Collections (`/admin/collections`, `/resources/collections/[slug]`)
   - Promotional Offers / Coupons (`/admin/offers`)
   - Affiliate Earnings Ledger (`/admin/earnings`)
   - Admin Settings & Read-Only Audit Viewer UI (`/admin/settings`)
   - Automated scheduled link health checker (`/api/...` or worker)
