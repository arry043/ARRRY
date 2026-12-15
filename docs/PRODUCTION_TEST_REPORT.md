# ARRRY — Phase 13.1 Production Test Report

**Report Date:** 2026-12-16  
**Live Deployment Inspected:** `https://arrry.in` (Vercel project `arry043s-projects/arrry`, `prj_BmED8cSsI62ueGzaCs8fNSCie66Y`, Hobby plan, Node `26.x`, region `iad1`)  
**Local Release Candidate:** Branch `dev` (uncommitted Phase 13 + 13.1 changes on top of `fb29e87`)

---

## 1. Live Production Inspection (`https://arrry.in`)

- **DNS & HTTPS:**
  - `arrry.in` resolves to Vercel Edge IPs (`64.29.17.1`, `216.198.79.1`) over HTTPS (`HTTP/2 200`).
  - `www.arrry.in` CNAMEs to `c9ba7260e820a6a7.vercel-dns-017.com.` and redirects (`HTTP/2 307`) to `https://arrry.in/`.
  - `http://arrry.in/` redirects (`308`) to `https://arrry.in/`.
  - Cloudflare nameservers active: `desiree.ns.cloudflare.com`, `roan.ns.cloudflare.com`.
- **Live Route Smoke Check:**
  - `GET /`, `/services`, `/services/ai-machine-learning`, `/work`, `/blog`, `/contact`: `200`.
  - `GET /blog/cloud-deployment-fundamentals-draft`: `404`.
  - `POST /api/contact` (`{}`): `400` (Zod validation active).
  - `GET /api/health`: `404` (local Phase 13 `/api/health` route not yet deployed).
- **Critical Production Findings (Blockers):**
  1. **Zero Environment Variables Configured on Vercel (`vercel env ls --project arrry`):**
     - `NEXT_PUBLIC_SITE_URL` is missing → live `https://arrry.in/robots.txt`, `https://arrry.in/sitemap.xml`, and `<link rel="canonical">` currently emit **`http://localhost:3000`**.
     - `RESEND_API_KEY`, `CONTACT_RECIPIENT_EMAIL`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` are missing → live contact email delivery is unconfigured (`503`).
  2. **Analytics & External Monitoring:** Not enabled (`analyticsEnabled: false`, no external uptime monitor).
  3. **Production Lighthouse & Live Resend Test:** Blocked until env vars are configured, Phase 13 changes are deployed, and user authorizes a live test email.

---

## 2. Local Release Candidate Verification (Phase 13.2)

- `npm run typecheck`: **Passed** (`0` errors).
- `npm run lint`: **Passed** (`0` errors, `0` warnings).
- `npm test`: **Passed** (`17` files, `78` tests, including `tests/unit/rate-limit.test.ts`, `tests/unit/seo-production.test.ts`, and `tests/unit/health.test.ts`).
- `npm audit`: **Passed** (`0` vulnerabilities via `postcss@^8.5.35` override).
- `npm run build`: **Passed** (`30/30` static routes + `/api/contact` + `/api/health`).
- `npm run test:e2e`: **Passed** (`31 passed, 2 skipped` across **Chromium**, **Firefox 162.0**, and **WebKit 27.2**).
- **Live Lighthouse (`https://arrry.in`):** Mobile `91 / 100 / 100 / 100` (`LCP 3.0s`, `CLS 0`), Desktop `100 / 100 / 100 / 100` (`LCP 0.7s`, `CLS 0`).
