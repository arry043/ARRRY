# 01 — Authentication Architecture

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03 (Single-Owner Authentication, MFA & Authorization)

---

## 1. Architecture Summary

- **Single-Owner Model:** Passwordless Email OTP (`shouldCreateUser: false`) + mandatory TOTP MFA (`aal2`) via Supabase Auth and `@supabase/ssr`.
- **Middleware (`src/middleware.ts`):** Scoped strictly to `/admin/:path*` and `/auth/:path*`. Refreshes session cookies and applies `Cache-Control: no-store, private, max-age=0` and `X-Robots-Tag: noindex, nofollow`. Existing public routes never execute auth middleware.
- **Deterministic Server State (`src/lib/server/admin-auth.ts`):** `DISABLED`, `UNAUTHENTICATED`, `UNAUTHORIZED_USER`, `OWNER_INACTIVE`, `MFA_ENROLLMENT_REQUIRED`, `MFA_CHALLENGE_REQUIRED`, `AUTHENTICATED_OWNER`, `AUTH_SERVICE_UNAVAILABLE`.

```mermaid
flowchart LR
    Login["/admin/login"] -->|"signInWithOtp (shouldCreateUser=false)"| Verify["/admin/verify-email"]
    Verify -->|"verifyOtp -> AAL1 + Owner Check"| Gate{"Has verified TOTP?"}
    Gate -->|"No + bootstrap=true"| Setup["/admin/mfa/setup"]
    Gate -->|"Yes"| Challenge["/admin/mfa/verify"]
    Setup -->|"mfa.verify -> AAL2 + close bootstrap"| Admin["/admin (requireAdmin)"]
    Challenge -->|"mfa.verify -> AAL2"| Admin
```
