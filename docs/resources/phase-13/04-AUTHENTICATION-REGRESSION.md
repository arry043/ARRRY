# PHASE-13 — Authentication Regression Report

Verified against real local Supabase Auth + Mailpit (`54324`) via `supabase/tests/local-auth-and-storage.mjs`, `supabase/tests/browser-dashboard-e2e.mjs`, `supabase/tests/master-05-11-e2e.mjs`, and `supabase/tests/phase-12-13-verify.mjs`:

- Unknown email rejected cleanly with generic response (`shouldCreateUser: false` — zero account enumeration).
- First owner login (Mailpit 6-digit OTP → AAL1 → TOTP QR/manual enrollment → AAL2 → bootstrap closed).
- Returning owner login (Mailpit OTP → `/admin/mfa/verify` → TOTP challenge → AAL2).
- 60-second OTP resend cooldown verified in browser UI.
- AAL1 owner blocked from `/admin`, `/admin/resources`, `/admin/analytics`, and private data.
- Inactive owner blocked (`/admin/auth-error?reason=inactive`).
- Logout clears session cookie cleanly; subsequent `/admin` or browser Back returns to `/admin/login`.
- Scoped `src/middleware.ts` preserves zero auth overhead on public marketing routes.
- All auth pages carry `noindex, nofollow, nocache` metadata and `Cache-Control: no-store`.
