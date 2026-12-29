# PHASE-13 — Affiliate Eligibility Matrix Report

Tested across `tests/unit/affiliate-eligibility.test.ts`, SQL view `public_resource_links`, `master-05-11-e2e.mjs`, and `phase-12-13-verify.mjs`:

| Condition | Expected Public Destination | Verified |
|---|---|---|
| `RESOURCES_ENABLED=false` | Public directory/links disabled | **PASS** |
| `AFFILIATE_LINKS_ENABLED=false` + active DB programme | Official website fallback (no affiliate CTA/disclosure) | **PASS** |
| `status` in `not_applied`/`applied`/`pending_approval`/`approved`/`paused`/`rejected`/`expired` | Official website fallback | **PASS** |
| `status='active'` + `approval_confirmed=true` + `commission_enabled=false` | Official website fallback | **PASS** |
| Active programme past `expires_at` or link past `expires_at` | Official website fallback | **PASS** |
| Link `is_active=false` or `is_verified=false` | Excluded / fallback | **PASS** |
| `direct_link_required=true` | Direct HTTPS href + beacon tracking (never `/go/`) | **PASS** |
| `allows_redirect=true` & `direct_link_required=false` | `/go/[slug]` `307` redirect + `no-store` + `noindex` | **PASS** |
| Active programme paused in editor UI | Auto-clears `commission_enabled`, reverts public CTA & `/go/[slug]` to official website | **PASS** |
