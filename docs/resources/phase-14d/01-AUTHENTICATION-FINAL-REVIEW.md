# 01 — Authentication Final Review (Email OTP-Only)

- **Model:** Single-owner, passwordless Email OTP only.
- **Removed:** Mandatory TOTP MFA, `/admin/mfa/setup`, `/admin/mfa/verify`, `MfaSetupForm.tsx`, `MfaVerifyForm.tsx`, `requireOwnerIdentity`, `verifyMfaSetupAction`, `verifyMfaChallengeAction`.
- **Enforced Server-Side (`src/lib/server/admin-auth.ts`):**
  1. `RESOURCES_ENABLED === 'true'` and valid Supabase/Admin config.
  2. Server-verified identity via `supabase.auth.getUser()` (rejects revoked/expired sessions; never relies on `getSession()` alone).
  3. Exact UUID match: `user.id === ADMIN_USER_ID`.
  4. Verified JWT claims via `supabase.auth.getClaims()` confirming `is_anonymous !== true` and `amr` includes `'otp'` (`hasEmailOtpAmr`). Password/OAuth/anonymous sessions map to `INVALID_AUTH_METHOD` (`/admin/auth-error?reason=method`).
  5. Active `public.admin_users` row (`role = 'owner'`, `is_active = true`).
- **Database Boundary:** `private.is_active_owner() AND private.has_owner_email_otp_assurance()` enforced across all 15 privileged RLS policies (`public.*` and `storage.objects`) and `public.record_owner_login()`.
- **Abandoned Unverified TOTP Factor:** `d91f2337-e9f2-4445-8efe-9b920fa0d8c4` (`status = 'unverified'`) remains untouched and has zero authorization role; `mfa_bootstrap_enabled = false`.
