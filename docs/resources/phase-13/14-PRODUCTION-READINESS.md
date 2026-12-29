# PHASE-13 — Production Readiness Specification

## Environment Variable Classification

| Variable | Classification | Default / Rule |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL`, `RESEND_API_KEY`, `CONTACT_*`, `TURNSTILE_*` | **Required for existing website** | Already configured for marketing & contact form |
| `RESOURCES_ENABLED` | **Required for Resources** | Keep `false` until Stage 3; enable dynamically without code changes |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Required for Resources & Auth** | Must be set at **build time** and runtime so `next.config.ts` CSP embeds exact Supabase origin |
| `ADMIN_USER_ID` | **Required for Authentication** | Verified owner Auth UUID matching `public.admin_users.id` |
| `RESOURCE_ANALYTICS_ENABLED` | **Required for Analytics** | Keep `false` until Stage 4 |
| `AFFILIATE_LINKS_ENABLED` | **Required for Affiliate Monetization** | Keep `false` until Stage 5 after individual programme approvals |

## Infrastructure Requirements

- **Hosted Supabase Project:** Dedicated ARRRY project (Mumbai `ap-south-1` recommended), PostgreSQL 17, migrations `20261229000100` through `20261230000900`, 12 category seeds, `resource-drafts` (private) & `resource-assets` (public) buckets.
- **Auth & Rate Limiting:** Disable public signups in Supabase Auth, configure custom SMTP (Resend) for OTP delivery, redirect allowlist (`https://arrry.in/admin/**`), and note that `admin-rate-limit.ts` uses in-memory per-instance limits (add distributed Redis/Upstash rate limiting in multi-instance serverless production if needed).
- **Backup & Rollback:** Enable daily Supabase PITR/backups; immediate global rollback via setting `AFFILIATE_LINKS_ENABLED=false` or `RESOURCES_ENABLED=false`.
