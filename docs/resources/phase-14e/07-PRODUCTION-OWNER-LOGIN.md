# 07 — Production Owner Login (`https://arrry.in/admin/login`)

- **Authentication Model:** Email OTP-only (6-digit numeric, 600s expiry, 60s resend cooldown, `shouldCreateUser: false`).
- **Owner Verification Completed:**
  - Real email OTP delivered via `ARRRY <auth@arrry.in>`.
  - Direct `/admin` access without authenticator prompt.
  - Session survived browser refresh.
  - All 12 seeded categories, `/admin/resources`, `/admin/resources/new`, `/admin/affiliates`, and `/admin/analytics` verified.
  - Sign out removed `/admin` access; returning owner login via email OTP succeeded.
- **Hosted Database Telemetry (`xmlejzdzfceagdxuilqw`):**
  - `public.admin_users`: 1 row (`e8ab86ed-f2fd-46e5-9fc3-1bd9b6815086`, `role: owner`, `is_active: true`, `mfa_bootstrap_enabled: false`, `last_login_at: 2026-12-30 10:33:09.956659+00`).
