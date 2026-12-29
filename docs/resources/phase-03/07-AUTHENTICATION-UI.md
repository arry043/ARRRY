# 07 — Authentication UI/UX

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-03

---

## 1. Implemented Screens (`src/app/admin/`)

1. **`/admin/login` ([LoginForm.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/auth/LoginForm.tsx)):** Email input (`text-base` >=16px), `Send verification code`, `Back to website`.
2. **`/admin/verify-email` ([OtpVerifyForm.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/auth/OtpVerifyForm.tsx)):** Single accessible 6-digit numeric OTP input (`inputMode="numeric"`, `autoComplete="one-time-code"`, paste support), `Verify email`, live `Resend code in 00:60` countdown, `Use a different email`.
3. **`/admin/mfa/setup` ([MfaSetupForm.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/auth/MfaSetupForm.tsx)):** QR code `<img>` (`alt` text, no raw HTML injection), `Reveal manual setup key` toggle (`JetBrains Mono`), 6-digit authenticator input, `Verify and continue`, `Sign out`.
4. **`/admin/mfa/verify` ([MfaVerifyForm.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/components/auth/MfaVerifyForm.tsx)):** Two-step verification code input, `Verify and continue`, `Sign out`.
5. **`/admin` ([page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/page.tsx)):** Temporary protected verification screen showing Email verification, Authenticator, and Owner authorization `Verified` badges, `AAL: aal2`, live `resource_categories` count, and `Sign out`.
6. **`/admin/auth-error` ([auth-error/page.tsx](file:///Users/arry03/Desktop/ARRRY/ARRRY/src/app/admin/auth-error/page.tsx)):** Accessible `StatePanel` (`role="alert"`) for `disabled`, `unauthorized`, `inactive`, `unavailable`, and `expired`.

## 2. Design & Accessibility Compliance

- Uses `AdminAuthShell` (`max-w-[420px]`, `--color-soft-white` canvas, `--color-muted` CSS var `#656F7A`, `Logo`, `Card`, `Button`, `Input`, `FormField`, `StatePanel`).
- Isolated from marketing `<Header />` and `<Footer />` via `PublicChrome` (`src/components/layout/PublicChrome.tsx`).
- Verified at 9 viewports (`320x568` to `1920x1080`) with zero horizontal overflow and zero `axe-core` WCAG 2.2 AA violations.
