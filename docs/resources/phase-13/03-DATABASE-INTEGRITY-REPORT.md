# PHASE-13 — Database Integrity Report

- **Target Environment:** Local Docker Supabase (`arrry-resources`, PostgreSQL 17, 9 SQL migrations `20261229000100`–`20261230000900`).
- **Migration Status:** All 9 migrations applied cleanly; `src/types/database.generated.ts` matches live schema.
- **Seed Data:** 12 default `resource_categories` intact (`0` leftover test owners/resources/programmes).
- **Verified Roles (`supabase/tests/01_rls_and_schema_test.sql` & `local-auth-and-storage.mjs`):**
  - Anonymous visitor: denied all private tables (`admin_users`, `resources`, `affiliate_programs`, `resource_links`, `resource_views`, `resource_clicks`, `admin_audit_logs`, `resource-drafts` storage). Can read only `public_resources`, `public_resource_categories`, `public_resource_links`, and `resource_slug_history` rows referencing `public_resources`.
  - Authenticated non-owner: denied all admin reads/writes and private storage.
  - Owner AAL1: restricted strictly to self-identity check for MFA bootstrap/verify; denied business tables and private storage.
  - Active Owner AAL2: full CRUD & Storage upload/promotion; immutable `admin_audit_logs` enforced by `trg_admin_audit_logs_immutable`.
  - Inactive Owner: denied all administrative operations.
