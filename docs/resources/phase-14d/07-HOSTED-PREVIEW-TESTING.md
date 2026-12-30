# 07 — Hosted Preview Testing

- **Preview URL:** `https://arrry-3fw77rhtz-arry043s-projects.vercel.app` (`dpl_7v9a9YEhf2rjm16ob1x7b6AZ8Ra1`)
- **Production URL:** `https://arrry.in` (verified untouched: `/api/health` returns `404` on prior production build)
- **Public & Admin-Entry Route Verification:**
  - `/` (`Resources` nav in header/footer, no public admin login link)
  - `/services`, `/work`, `/about`, `/process`, `/contact`, `/blog`, `/privacy-policy`, `/terms-and-conditions`
  - `/resources` (clean zero-resource empty state: `"New resources are being prepared"`)
  - `/disclosure`, `/sitemap.xml`, `/robots.txt`
  - `/api/health` (`200 OK`, `{"ok":true,"status":"healthy"}`)
  - `/admin` → redirects to `/admin/login` (`Sign in to ARRRY`)
- **Real Hosted Owner Authentication Verification (Completed by Owner):**
  - Real email OTP delivery (`ARRRY <auth@arrry.in>`) verified.
  - Direct `/admin` access without authenticator verified; session survived refresh.
  - All 12 seeded categories, `/admin/resources`, `/admin/affiliates`, and `/admin/analytics` verified.
  - Sign out removed protected `/admin` access; returning owner login via email OTP succeeded.
  - Hosted `public.admin_users.last_login_at` updated to `2026-12-30 06:34:04.8575+00`.
  - `private.auth_rate_limits` returned `0 rows` at `07:44+` UTC after natural 60s/900s window expiration and bounded cleanup.
