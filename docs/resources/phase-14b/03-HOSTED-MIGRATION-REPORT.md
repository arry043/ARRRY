# PHASE-14B — Hosted Migration & Seed Report

**Target Project:** `arrry-resources` (`xmlejzdzfceagdxuilqw`, `ap-south-1`)  
**Dry-Run Verification:** `supabase db push --dry-run` verified 9 pending migrations cleanly (`seeds: []`, `roles: []`).  
**Applied Command:** `supabase db push --yes --include-seed` — **PASS**  
**Parity Check:** `supabase migration list` confirmed 1:1 local-to-remote parity for all 9 migrations.

| Migration | Responsibility | Local Verified | Hosted Applied |
|---|---|---|---|
| `20261229000100_foundations_and_auth_helpers.sql` | Extensions, `private` schema, `admin_users`, auth helpers | Yes | **Yes** |
| `20261229000200_resource_categories_and_resources.sql` | `resource_categories`, `resources`, constraints | Yes | **Yes** |
| `20261229000300_affiliate_programs_and_links.sql` | `affiliate_programs`, `resource_links`, commission checks | Yes | **Yes** |
| `20261229000400_analytics_and_audit_logs.sql` | `resource_views`, `resource_clicks`, immutable `admin_audit_logs` | Yes | **Yes** |
| `20261229000500_rls_grants_and_public_projections.sql` | RLS policies, `public_resource_*` views | Yes | **Yes** |
| `20261229000600_storage_and_indexes.sql` | `resource-drafts` / `resource-assets` buckets & storage RLS | Yes | **Yes** |
| `20261229000700_aal2_analytics_and_audit_hardening.sql` | Strict AAL2 enforcement on analytics & audit history | Yes | **Yes** |
| `20261229000800_resources_affiliate_analytics_v1.sql` | V1 editorial/compliance fields, GIN indexes, analytics RPCs | Yes | **Yes** |
| `20261230000900_resource_slug_history.sql` | `resource_slug_history` permanent redirect mapping + RLS | Yes | **Yes** |

## Seed Verification (`supabase/seed.sql`)

Seeded strictly the 12 approved categories (`ON CONFLICT (slug) DO NOTHING`); verified 12 rows via both REST (`public_resource_categories`) and Dashboard (`resource_categories`).
