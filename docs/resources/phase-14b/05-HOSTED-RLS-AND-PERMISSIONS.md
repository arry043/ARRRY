# PHASE-14B — Hosted RLS & Permissions Verification

**Hosted Read-Only Verification (`xmlejzdzfceagdxuilqw.supabase.co` with publishable key):**
- `GET /rest/v1/public_resource_categories`: HTTP `200` (`12` categories returned)
- `GET /rest/v1/public_resources`: HTTP `200` (`0` rows)
- `GET /rest/v1/public_resource_links`: HTTP `200` (`0` rows)
- `GET /rest/v1/admin_users`: HTTP `401` (`42501` denied)
- `GET /rest/v1/resources`: HTTP `401` (`42501` denied)
- `GET /rest/v1/affiliate_programs`: HTTP `401` (`42501` denied)
- `GET /rest/v1/resource_views`: HTTP `401` (`42501` denied)
- `GET /rest/v1/resource_clicks`: HTTP `401` (`42501` denied)
- `GET /rest/v1/admin_audit_logs`: HTTP `401` (`42501` denied)

*(Note: Behavioral multi-role tests for non-owner, AAL1, AAL2, and inactive owner ran against isolated local Docker Supabase via `01_rls_and_schema_test.sql` and `local-auth-and-storage.mjs`; hosted owner AAL2 behavioral verification belongs to Phase-14C.)*
