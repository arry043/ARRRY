# 06 — Migration & Recovery Strategy

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02

---

## 1. Migration Ordering (`supabase/migrations/`)

1. `20261229000100_foundations_and_auth_helpers.sql` — `pgcrypto`, `private` schema, `set_updated_at()`, `admin_users`, `is_active_owner()`, `has_owner_mfa_assurance()`.
2. `20261229000200_resource_categories_and_resources.sql` — `resource_categories`, `resources`, constraints, `updated_at` triggers.
3. `20261229000300_affiliate_programs_and_links.sql` — `affiliate_programs`, `resource_links`, primary-link uniqueness.
4. `20261229000400_analytics_and_audit_logs.sql` — `resource_views`, `resource_clicks`, `admin_audit_logs`, append-only trigger, mutation audit triggers.
5. `20261229000500_rls_grants_and_public_projections.sql` — RLS enablement, `REVOKE`/`GRANT`, policies, `public_resource_*` views.
6. `20261229000600_storage_and_indexes.sql` — Storage buckets, storage RLS, performance indexes.

---

## 2. Workflows & Recovery

- **Fresh Local Install:** `supabase start && supabase db reset` (applies migrations 01–06 + `supabase/seed.sql`).
- **Existing Database Upgrade:** `supabase db push` (hosted) or `supabase migration up` (local) applies only pending migrations transactionally.
- **Non-Destructive Rollback:** Never drop production tables as a standard rollback. Use `RESOURCES_ENABLED=false` (or `AFFILIATE_LINKS_ENABLED=false`) in Vercel environment variables for instant application-level isolation, and author additive forward-fix migrations for schema corrections.
- **Backup & Restore:** Enable Supabase automated daily backups (and Point-in-Time Recovery when on Pro) before Phase-14 production launch; test restore against a staging branch before major schema changes.
