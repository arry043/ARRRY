# 04 — TOTP MFA Implementation

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Initial Enrollment (`/admin/mfa/setup`)

- Guarded by `requireOwnerIdentity()` — only reachable when `state === 'MFA_ENROLLMENT_REQUIRED'` (active owner UUID + `admin_users.is_active = true` + `mfa_bootstrap_enabled = true` + 0 verified TOTP factors).
- Cleans up any abandoned unverified TOTP factors (`unenroll`) before calling `supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'ARRRY Owner Authenticator' })`.
- Renders the QR data URI safely via `<img src={qrCodeDataUrl} />` (no `dangerouslySetInnerHTML`) with an explicit `Reveal manual setup key` toggle.
- On `verifyMfaSetupAction`, verifies the 6-digit code (`mfa.challenge` + `mfa.verify`), enforces `5` failed attempts / `10` minutes rate limiting, and calls `public.complete_owner_mfa_bootstrap()` to close `mfa_bootstrap_enabled = false`.

## 2. Returning Owner Challenge (`/admin/mfa/verify`)

- Guarded by `requireOwnerIdentity()` — reachable when `state === 'MFA_CHALLENGE_REQUIRED'` (verified TOTP factor exists, session at `aal1`).
- Verifies the 6-digit authenticator code via `mfa.challenge` + `mfa.verify`, records `last_login_at` via `public.record_owner_login()`, and redirects to `/admin` at `aal2`.
