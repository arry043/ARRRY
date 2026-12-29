# 06 — Session Management, Logout & Recovery Runbook

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Session Management & Logout

- **Cookie Handling:** `@supabase/ssr` manages session cookies per request via `createServerSupabaseClient()` (async `cookies()`). Middleware (`src/middleware.ts`) refreshes expired tokens on `/admin/:path*` and `/auth/:path*` and sets `Cache-Control: no-store, private, max-age=0`.
- **Server-Side Logout (`signOutAdminAction`):** Calls `supabase.auth.signOut({ scope: 'local' })`, clears `arrry_otp_flow`, and redirects to `/admin/login`.
- **Revocation Limitations:** `signOut({ scope: 'local' })` revokes the current browser session's refresh token and clears cookies; any existing short-lived JWT access token on another device remains valid until its `jwt_expiry` (`3600s` default) unless owner access is deactivated via `public.admin_users.is_active = false`, which `requireAdmin()` and PostgreSQL RLS enforce immediately on every request.

---

## 2. Owner Account Recovery Runbook

- **Lost Authenticator Device:** In Supabase Dashboard -> Authentication -> Users -> select owner -> **MFA Factors** -> remove lost factor; then re-enable bootstrap via trusted SQL (`UPDATE public.admin_users SET mfa_bootstrap_enabled = true WHERE id = '<owner-uuid>';`), sign in via Email OTP, and complete `/admin/mfa/setup`.
- **Lost Email Access / Owner Email Change:** Update owner email in Supabase Auth Users (Dashboard) and confirm the new address; `admin_users.id` (UUID) remains unchanged.
- **Emergency Suspension / Deactivation:** Run `UPDATE public.admin_users SET is_active = false WHERE id = '<owner-uuid>';` — immediately blocks all `requireAdmin()` checks and RLS policies.
- **Interrupted MFA Setup:** Reloading `/admin/mfa/setup` automatically unenrolls stale unverified factors and starts a clean enrollment.
- **Incorrect `ADMIN_USER_ID` or Supabase Outage:** `getAdminAuthState()` fails closed (`OWNER_INACTIVE` / `AUTH_SERVICE_UNAVAILABLE`) while keeping the public ARRRY website operational.
