# PHASE-14B — Hosted Authentication Foundation

Verified in `xmlejzdzfceagdxuilqw` Dashboard (`Authentication -> Sign In / Providers / Multi-Factor / Users`):

- **Allow new users to sign up (public registration):** **OFF** (disabled and saved).
- **Email Authentication:** **ENABLED** (`Confirm email` enabled).
- **TOTP MFA (App Authenticator):** **ENABLED** (max `10` factors per user; `Limit duration of AAL1 sessions` ON; SMS MFA disabled/Pro-only).
- **Users:** **0** (`No users in your project`).

## Remaining Phase-14C Scope

- Configure **Resend SMTP** with verified sender domain and numeric 6-digit OTP email template.
- Provision the single real owner Auth user + `public.admin_users` row (`mfa_bootstrap_enabled = true`) and set `ADMIN_USER_ID`.
- Complete live first TOTP enrollment at `/admin/mfa/setup`, document recovery, and configure `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` for distributed auth rate limiting.
