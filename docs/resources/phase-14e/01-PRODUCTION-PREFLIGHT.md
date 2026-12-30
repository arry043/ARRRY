# 01 — Production Preflight & Hosting Eligibility

## 1. Technical Readiness (Verified)
- **Repository:** `https://github.com/arry043/ARRRY` (`feat/admin` @ `7e19f14bfd83c1d95dbd2a5829e218da1a207da9`, docs-only delta over `0ea07c7e3d02c60733c297ca4b11971aafd3ae93`).
- **Pull Request:** `https://github.com/arry043/ARRRY/pull/18` (`OPEN`, `MERGEABLE`, `CLEAN`, `isDraft: true`).
- **Current Production Baseline (`https://arrry.in`):**
  - `main` SHA: `13b52c9a186f0cc10e525a229d64c2da9`
  - Production Deployment ID: `j8gXwnf6dvcHSabbJZLiH1h63nC2` (`https://arrry-hj2xdnt3n-arry043s-projects.vercel.app`)
  - All 12 baseline routes (`/`, `/services`, `/work`, `/about`, `/process`, `/contact`, `/blog`, `/privacy-policy`, `/terms-and-conditions`, `/sitemap.xml`, `/robots.txt`, `/api/health`) return HTTP `200`.
- **Hosted Supabase (`xmlejzdzfceagdxuilqw`, `ap-south-1`):**
  - 11 migrations applied (`20261229000100`–`20261230001100`), 12 seeded categories, 1 active owner (`e8ab86ed-f2fd-46e5-9fc3-1bd9b6815086`, `mfa_bootstrap_enabled: false`, `last_login_at: 2026-12-30 06:34:04.8575+00`), 600s OTP expiry, Resend SMTP (`auth@arrry.in`), distributed PostgreSQL rate limiting (`AUTH_RATE_LIMIT_SECRET`).

## 2. Hosting-Plan Eligibility Blocker
- **Current Vercel Account / Team:** `arry043` / `arry043s-projects`
- **Current Vercel Plan:** **Hobby** (verified via `vercel whoami`)
- **Eligibility Finding:** Under Vercel's official Terms of Service, the **Hobby** plan is restricted strictly to **personal, non-commercial use**. Commercial portfolios, client acquisition websites, business/agency sites, and affiliate monetization are **prohibited** on the Hobby plan and require **Vercel Pro** (or hosting on an eligible commercial platform).
- **Action Taken:** Per Phase-14E Section 03, no automatic purchase/upgrade was performed, PR `#18` was **not** merged into `main`, and Production (`https://arrry.in`) was **not** modified.
