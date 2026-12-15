# ARRRY Website — Production Monitoring & Analytics Guide

---

## 1. Error & Runtime Monitoring

- **Structured Application Logs (`src/lib/logger.ts`):**
  - Emits JSON logs to `stdout`/`stderr` for Vercel Runtime Logs.
  - Automatically redacts sensitive keys (`secret`, `token`, `password`, `api_key`, `authorization`, `cookie`).
  - Never logs full inquiry email contents or provider API keys.
- **Health Check Endpoint (`GET /api/health`):**
  - Implemented at `src/app/api/health/route.ts` with `Cache-Control: no-store`.
  - Returns `200` (`{"ok":true,"status":"healthy","timestamp":"..."}`) with zero sensitive data.
  - Suitable for external uptime monitors (e.g. Better Stack, UptimeRobot, or Vercel Checks) polling every 1–5 minutes.
- **Investigating Contact Failures:**
  1. Check `GET /api/health` to confirm runtime availability.
  2. Inspect Vercel Runtime Logs for `CONFIGURATION_ERROR` (`503`, missing `RESEND_API_KEY` or `CONTACT_RECIPIENT_EMAIL`), `RATE_LIMITED` (`429`), or `502` (`Resend API returned status ...`).
  3. Check the Resend dashboard Logs tab for delivery bounces or sender domain verification issues.

---

## 2. Analytics Recommendation (Deferred Pending Approval)

- **Current State:** `siteConfig.features.analyticsEnabled` is `false`; no third-party analytics script is loaded.
- **Recommended Option:** **Vercel Web Analytics** (free tier available on Vercel, or Pro add-on) or **Plausible** (privacy-first, cookie-free).
- **Privacy Rules:** Track only aggregate page views, service visits, CTA clicks, and inquiry confirmation events—never send form fields, names, or email addresses to analytics.
