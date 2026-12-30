# PHASE-14B — Hosted Database Schema & Row Counts

**Project:** `arrry-resources` (`xmlejzdzfceagdxuilqw`, PostgreSQL `17.12.0.012`)

| Table / View | Expected Count | Actual Count | RLS | Status |
|---|---|---|---|---|
| `public.resource_categories` | 12 | **12** | Enabled | **PASS** |
| `public.admin_users` | 0 | **0** | Enabled | **PASS** |
| `public.resources` | 0 | **0** | Enabled | **PASS** |
| `public.affiliate_programs` | 0 | **0** | Enabled | **PASS** |
| `public.resource_links` | 0 | **0** | Enabled | **PASS** |
| `public.resource_views` | 0 | **0** | Enabled | **PASS** |
| `public.resource_clicks` | 0 | **0** | Enabled | **PASS** |
| `public.resource_slug_history` | 0 | **0** | Enabled | **PASS** |
| `public.admin_audit_logs` | System seed entries | **12** (`category.insert`) | Enabled | **PASS** |
| `public.public_resource_categories` (view) | 12 | **12** (HTTP `200`) | Projection | **PASS** |
| `public.public_resources` (view) | 0 | **0** (HTTP `200`) | Projection | **PASS** |
| `public.public_resource_links` (view) | 0 | **0** (HTTP `200`) | Projection | **PASS** |
