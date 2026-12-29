# 09 — Phase-02 Corrections

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

| Finding | Correction | Verification | Status |
|---|---|---|---|
| **A. AAL1 Owner Business Data Access:** Phase-02 allowed `aal1` owner to read `resource_views`, `resource_clicks`, and `admin_audit_logs`. | Added additive migration `20261229000700_aal2_analytics_and_audit_hardening.sql` requiring `private.is_active_owner() AND private.has_owner_mfa_assurance()` (`aal2`) on all 3 tables, plus `mfa_bootstrap_enabled` window on `admin_users`. | Verified in `01_rls_and_schema_test.sql` and `local-auth-and-storage.mjs` (`aal1` owner returns 0 rows). | **FIXED & VERIFIED** |
| **B. Real Storage API Verification:** Phase-02 verified storage buckets via SQL only. | Executed real HTTP Storage API tests in `local-auth-and-storage.mjs`: anon upload denied, AAL1 upload denied, AAL2 upload/download/delete permitted, SVG MIME rejected, >2 MiB rejected, private `resource-drafts` download blocked for anon, public `resource-assets` readable, test objects cleaned up. | All Storage API assertions passed against `127.0.0.1:54321/storage/v1`. | **VERIFIED** |
| **C. Database Failure Isolation:** Verify `RESOURCES_ENABLED=true` with unreachable Supabase endpoint. | Executed `next build` with `RESOURCES_ENABLED=true` and `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:59999`. | Build succeeded (`35/35` static pages, `103 kB` shared JS); existing public routes unaffected. | **VERIFIED** |
