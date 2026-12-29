# 03 — Email OTP Implementation

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Flow & Security Controls

- **Request (`requestEmailOtpAction`):** Validates email with Zod, enforces rate limits (`3 / 15 min` per email hash, `10 / 15 min` per IP hash, `60s` resend cooldown), calls `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })`, and returns a generic response regardless of whether the email belongs to the owner.
- **Flow Cookie (`arrry_otp_flow`):** `HttpOnly`, `SameSite=Lax`, `path=/admin`, 15-minute `maxAge`, storing only `{ email, sentAt }` for cooldown calculation — **never** the OTP code.
- **Local Email Template (`supabase/templates/magic_link.html`):** Delivers the 6-digit numeric `{{ .Token }}` to local Mailpit (`54324`).
- **Verification (`verifyEmailOtpAction`):** Enforces max `5` failed attempts per `10` minutes, verifies via `supabase.auth.verifyOtp({ email, token, type: 'email' })`, clears `arrry_otp_flow`, and signs out immediately if the user is not the active owner.
- **Distributed Rate Limiting:** Uses Upstash Redis REST when `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are configured, with an in-memory fallback for local development (Upstash is required in multi-instance production).
