# 03 — Database Migration Report

- **Hosted Project:** `arrry-resources` (`xmlejzdzfceagdxuilqw`, Mumbai `ap-south-1`)
- **Total Migrations Applied:** 11 (`20261229000100` through `20261230001100`)
  - Added in Phase-14C/14D:
    - `20261230001000_owner_email_otp_authorization`
    - `20261230001100_distributed_auth_rate_limits`
- **Hosted Verification Results:**
  - `supabase_migrations.schema_migrations`: 11 rows
  - `public.resource_categories`: 12 seeded categories preserved
  - `public.admin_users`: 1 row (`e8ab86ed-f2fd-46e5-9fc3-1bd9b6815086`, `owner`, `is_active: true`, `mfa_bootstrap_enabled: false`)
  - `private.auth_rate_limit_config`: 1 row configured
  - `pg_policies` with `has_owner_email_otp_assurance`: 15 policies (8 `public.*` + 7 `storage.objects`)
