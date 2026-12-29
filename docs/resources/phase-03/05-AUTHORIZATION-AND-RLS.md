# 05 — Authorization & Row Level Security Matrix

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Server-Side Guards (`src/lib/server/admin-auth.ts`)

- `getVerifiedUser()`: Calls `supabase.auth.getUser()` (never trusts `getSession()` alone).
- `requireOwnerIdentity()`: Permits `aal1` or `aal2` active owner solely for `/admin/mfa/setup` and `/admin/mfa/verify`.
- `requireAdmin()`: Requires verified user + `ADMIN_USER_ID` match + `admin_users.is_active = true` + `role = 'owner'` + `aal === 'aal2'`.
- `requireAdminAction()`: Enforces the same contract for Server Actions and Route Handlers, throwing `401`/`403`/`503` `AppError`.

## 2. Verified Effective Database Permission Matrix

| Entity | Anonymous | Non-Owner | Owner `aal1` | Owner `aal2` |
|---|---|---|---|---|
| `public_resource_categories` | Read active | Read active | Read active | Read active |
| `public_resources` | Read eligible | Read eligible | Read eligible | Read eligible |
| `public_resource_links` | Read non-affiliate | Read non-affiliate | Read non-affiliate | Read non-affiliate |
| `admin_users` | None | None | Self-read | Self-read |
| `resource_categories`, `resources`, `affiliate_programs`, `resource_links` | None | None | Denied | Full CRUD |
| `resource_views`, `resource_clicks`, `admin_audit_logs` | None | None | Denied | Read |
| `resource-drafts` / `resource-assets` (Storage) | Assets read only | Assets read only | Denied writes | Full manage |
