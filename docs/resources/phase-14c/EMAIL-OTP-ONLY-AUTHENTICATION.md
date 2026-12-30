# ARRRY Resources — Email OTP-Only Authentication Architecture

**Project:** ARRRY (`https://arrry.in`)  
**Supabase Project:** `arrry-resources` (`xmlejzdzfceagdxuilqw`, Mumbai `ap-south-1`)  
**Owner Identity:** `e8ab86ed-f2fd-46e5-9fc3-1bd9b6815086` (`arifquerry@gmail.com`)  
**Authentication Model:** Single-owner, passwordless Email OTP only (mandatory TOTP MFA removed)

---

## 1. Revised Authentication Flow

```text
/admin (or /admin/*)
  └─ unauthenticated ──► /admin/login
                           └─ enter owner email (shouldCreateUser: false)
                                └─ Resend SMTP sends 6-digit numeric OTP (600s expiry)
                                     └─ /admin/verify-email
                                          └─ verifyOtp({ email, token, type: 'email' })
                                               └─ server verifies getUser() + ADMIN_USER_ID
                                                  + getClaims().amr includes 'otp'
                                                  + public.admin_users (role='owner', is_active=true)
                                                    └─ record_owner_login() ──► /admin
```

Obsolete MFA routes (`/admin/mfa/setup`, `/admin/mfa/verify`) are handled by `src/app/admin/(auth)/mfa/[[...slug]]/page.tsx`, which redirects unauthenticated requests to `/admin/login` and authorized owners to `/admin`.

---

## 2. Removed Mandatory MFA Dependency

- **Removed routes & UI components:**
  - `src/app/admin/(auth)/mfa/setup/page.tsx`
  - `src/app/admin/(auth)/mfa/verify/page.tsx`
  - `src/components/auth/MfaSetupForm.tsx`
  - `src/components/auth/MfaVerifyForm.tsx`
- **Removed server actions & rate-limit helpers:**
  - `verifyMfaSetupAction`, `verifyMfaChallengeAction`, `requireOwnerIdentity`
  - `checkTotpVerifyRateLimit`, `recordTotpVerifyFailure`
- **Hosted owner MFA state:**
  - `public.admin_users.mfa_bootstrap_enabled` is set to `false`.
  - Historical `auth.mfa_factors` inspection on `xmlejzdzfceagdxuilqw` found one `unverified` factor (`d91f2337-e9f2-4445-8efe-9b920fa0d8c4`) created during the earlier paused setup; it was left untouched and is unused under the Email OTP-only model.
- **Dashboard account status:**
  - `CategoryAndSystemCard` and `AdminOwnerMenu` display `Email verified` and `Owner authorized` instead of MFA/AAL2 claims.

---

## 3. Database Authorization & Migration

**Migration:** `supabase/migrations/20261230001000_owner_email_otp_authorization.sql`

- Preserves all nine prior migrations (`20261229000100` through `20261230000900`).
- Adds `private.has_owner_email_otp_assurance()` (`SECURITY DEFINER`, `SET search_path = ''`), which verifies:
  1. `auth.jwt() ->> 'role' = 'authenticated'`
  2. `is_anonymous` is `false`
  3. `auth.jwt() -> 'amr'` contains `'otp'`
- Replaces all privileged RLS policies on:
  - `public.resource_categories`
  - `public.resources`
  - `public.affiliate_programs`
  - `public.resource_links`
  - `public.resource_views`
  - `public.resource_clicks`
  - `public.admin_audit_logs`
  - `public.resource_slug_history`
  - `storage.objects` (`resource-drafts` CRUD and `resource-assets` write policies)
- Updates `public.record_owner_login()` to require `private.is_active_owner() AND private.has_owner_email_otp_assurance()`.
- Revokes `EXECUTE` on `public.complete_owner_mfa_bootstrap()` and `private.has_owner_mfa_assurance()` from `PUBLIC` and `authenticated`.

---

## 4. Server-Side Owner Authorization Rules

`src/lib/server/admin-auth.ts` (`getAdminAuthState()`, `requireAdmin()`, `requireAdminAction()`) enforces all seven conditions on every protected Server Component, Server Action, and Route Handler:

1. `RESOURCES_ENABLED === 'true'` and valid Supabase/Admin config.
2. Valid server-verified Supabase user via `supabase.auth.getUser()` (rejects revoked/expired sessions; never trusts `getSession()` alone).
3. Exact UUID match: `user.id === process.env.ADMIN_USER_ID`.
4. Trusted JWT claims via `supabase.auth.getClaims()` confirming `is_anonymous !== true` and `amr` contains `'otp'` (`hasEmailOtpAmr`).
5. Active database record in `public.admin_users` (`role = 'owner'`, `is_active = true`) via RLS self-read.
6. Non-OTP sign-in methods map to `INVALID_AUTH_METHOD` (`/admin/auth-error?reason=method`), and `verifyEmailOtpAction` signs out invalid/inactive/wrong-method sessions locally.
7. Middleware (`src/middleware.ts`) refreshes session cookies on `/admin/:path*` and `/auth/:path*` and sets `Cache-Control: no-store, private, max-age=0` and `X-Robots-Tag: noindex, nofollow`.

---

## 5. Email OTP & Resend SMTP Configuration

- **Resend domain:** `arrry.in` (`Verified`, inbound receiving OFF).
- **SMTP credential:** Dedicated `ARRRY Resources Auth SMTP` key (`Sending access` scoped to `arrry.in`), configured on `xmlejzdzfceagdxuilqw` (`smtp.resend.com`, port `465`, user `resend`, sender `ARRRY <auth@arrry.in>`).
- **OTP policy:** 6-digit numeric OTP, `600`s (10-minute) expiry, `60`s minimum interval per user, `Allow new users to sign up` disabled, `shouldCreateUser: false`.
- **Template:** `supabase/templates/magic_link.html` synced to Supabase Magic Link template (`Your ARRRY admin verification code`, 10-minute expiry wording, `{{ .Token }}`).

---

## 6. Rate Limiting & Phase-14D Production Recommendation

Current preview uses `src/lib/server/admin-rate-limit.ts`:
- `otp_email`: 3 requests / 15 min, 60s resend cooldown.
- `otp_ip`: 10 requests / 15 min.
- `otp_verify_fail`: 5 failed verifications / 10 min (bounded window, no permanent owner lockout).
- Identifiers are SHA-256 hashed (`rl:<32hex>`).

### Production Rate-Limiting Comparison (for Phase-14D)

| Option | Distributed Across Serverless Instances | Free Tier / Cost | Dependency Footprint | Failure Behaviour | Phase-14D Verdict |
| --- | --- | --- | --- | --- | --- |
| **A. In-memory (`Map`)** | No (per-instance memory only; resets on cold start) | Free | Zero | Always available locally | Preview/local fallback only |
| **B. Dedicated Upstash Redis** | Yes (global REST atomic sliding window) | Free tier (separate account/DB) | External SaaS + 2 env vars | Fails open to memory in current code (2.5s timeout) | Good, but adds external SaaS management |
| **C. Supabase PostgreSQL (`private.auth_rate_limits` + atomic RPC)** | Yes (shared across all Vercel serverless instances) | Free (included in `arrry-resources` DB) | Zero new SaaS/keys | Atomic `INSERT ... ON CONFLICT DO UPDATE` with TTL cleanup; ~1–3ms local-region query | **Recommended for Phase-14D** |

**Recommended Phase-14D PostgreSQL design:**
- Store only `key_hash` (`rl:<sha256>`), `window_start`, `attempt_count`, and `expires_at` in a `private` table with RLS disabled/no `anon`/`authenticated` grants.
- Expose a `SECURITY DEFINER` RPC callable only via explicit server-side validation (or `service_role` / scoped rate-limit role) that atomically increments within the sliding/fixed window, purges expired rows probabilistically, and returns `{ allowed, retry_after_seconds }`.
- Retain Supabase's built-in Auth rate limits (`60s` interval, `30` emails/hour) as an outer defense layer.

---

## 7. Session Handling, Account Recovery & Remaining Limitations

- **Session & Logout:** Cookie-based SSR session via `@supabase/ssr`; `signOutAdminAction` calls `supabase.auth.signOut({ scope: 'local' })`, clears `arrry_otp_flow`, and redirects to `/admin/login`.
- **Account Recovery:**
  - If the owner loses access to `arifquerry@gmail.com`, revoke/deactivate the row in `public.admin_users` (`is_active = false`) via Supabase Dashboard SQL Editor, provision the replacement Auth user, update `public.admin_users` and `ADMIN_USER_ID` in Vercel/local env, and re-verify.
  - To emergency-lock administration without touching code, set `RESOURCES_ENABLED=false` or `is_active = false` in `public.admin_users`.
- **Remaining Limitations:**
  1. Single-factor possession of the owner's email inbox (`arifquerry@gmail.com`) is sufficient to sign in; securing `arifquerry@gmail.com` with strong MFA at the email provider level is essential.
  2. Preview mode currently uses the in-memory rate-limiter fallback (`UPSTASH_REDIS_REST_URL` unset) until Phase-14D implements distributed PostgreSQL rate limiting.
  3. Hosted Supabase real owner OTP login remains awaiting manual owner completion on `http://127.0.0.1:3025/admin/login`.
