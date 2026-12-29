# 03 — Row Level Security, Permissions & Storage Policies

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-02  
**Migration:** `20261229000500_rls_grants_and_public_projections.sql`, `20261229000600_storage_and_indexes.sql`

---

## 1. Verified Permission Matrix

| Entity | Anonymous (`anon`) | Non-Owner (`authenticated`) | Active Owner without MFA (`aal1`) | Active Owner with MFA (`aal2`) |
|---|---|---|---|---|
| `public_resource_categories` (View) | Read active | Read active | Read active | Read active |
| `public_resources` (View) | Read eligible | Read eligible | Read eligible | Read eligible |
| `public_resource_links` (View) | Read official/docs/etc. | Read official/docs/etc. | Read official/docs/etc. | Read official/docs/etc. |
| `resource_categories` (Table) | None | None | Denied | Full CRUD |
| `resources` (Table) | None | None | Denied | Full CRUD |
| `affiliate_programs` (Table) | None | None | Denied | Full CRUD |
| `resource_links` (Table) | None | None | Denied | Full CRUD |
| `admin_users` (Table) | None | None | Self-read | Self-read |
| `resource_views` / `resource_clicks` | None | None | Read | Read |
| `admin_audit_logs` (Table) | None | None | Read (append-only) | Read (append-only) |

---

## 2. Authorization & Confidentiality Design

- **Non-Recursive Owner Helpers (`private` schema):**
  - `private.is_active_owner()` (`SECURITY DEFINER`, `SET search_path = ''`) checks `public.admin_users` without triggering RLS recursion.
  - `private.has_owner_mfa_assurance()` enforces `(auth.jwt() ->> 'aal') = 'aal2'` for all administrative mutations.
- **Public Projections:** `anon` and `authenticated` have **zero** `SELECT` grants on base tables (`resources`, `resource_categories`, `resource_links`, `affiliate_programs`). They can only query `public_resource_categories`, `public_resources`, and `public_resource_links` views, which filter out `draft`, `archived`, future `scheduled` rows, inactive categories, and (in Phase-02) all `affiliate_link` / `promotional_offer` rows.

---

## 3. Supabase Storage Configuration

- **`resource-drafts` bucket:** `public = false`, `2 MiB` (`2097152` bytes) limit, MIME types `image/png`, `image/jpeg`, `image/webp`, `image/avif`. Owner-only (`is_active_owner() AND has_owner_mfa_assurance()`) read/write/delete.
- **`resource-assets` bucket:** `public = true`, `2 MiB` limit, same 4 image MIME types (SVG blocked). Public `SELECT`, owner-only (`aal2`) insert/update/delete.
- **Path Convention:** `resources/{resource_id}/logo/{asset_id}.webp` and `resources/{resource_id}/cover/{asset_id}.webp`.
