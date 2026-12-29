# 02 — Owner Provisioning & Bootstrap Runbook

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Local Disposable Testing Provisioning

- `supabase/tests/local-auth-and-storage.mjs` verifies the local URL (`127.0.0.1` / `localhost` only), creates disposable `auth.users` identities and `public.admin_users` rows inside a `try/finally` block, exercises Mailpit OTP and TOTP MFA, and deletes all disposable fixtures on exit.
- Public signups remain disabled (`[auth] enable_signup = false` in `supabase/config.toml`; `shouldCreateUser: false` in `signInWithOtp`).

## 2. Hosted Owner Provisioning Runbook (Future Phase-14)

1. In Supabase Dashboard -> Authentication -> Providers -> Email, disable **Allow new users to sign up** (or keep invite-only) and enable **TOTP MFA**.
2. Manually invite/create the single owner account in Supabase Auth and copy the user's `id` (UUID).
3. Set `ADMIN_USER_ID=<owner-uuid>` in Vercel Production environment variables (server-only).
4. Execute trusted SQL in Supabase SQL Editor:
   ```sql
   INSERT INTO public.admin_users (id, role, is_active, mfa_bootstrap_enabled)
   VALUES ('<owner-uuid>', 'owner', true, true)
   ON CONFLICT (id) DO NOTHING;
   ```
5. Complete first login at `/admin/login` -> `/admin/verify-email` -> `/admin/mfa/setup`. Completing TOTP verification automatically calls `complete_owner_mfa_bootstrap()` to set `mfa_bootstrap_enabled = false`.
