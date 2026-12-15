# ARRRY Website — Production Deployment Guide (Phase 13)

**Status:** **PREPARED** (Awaiting explicit user approval and production credentials before first deployment)

---

## 1. Selected Deployment Platform

- **Platform:** **Vercel** (Next.js App Router native hosting)
- **Why it is appropriate:**
  - Zero-config support for Next.js 15 App Router, Server Components, SSG (`generateStaticParams`), `next/image` (`AVIF`/`WebP`), and Route Handlers (`/api/contact`, `/api/health`).
  - Built-in HTTPS/TLS provisioning, preview deployments per pull request, and instant one-click deployment rollback.
  - Matches ARRRY's database-free launch architecture (`$0/month` Hobby tier for initial evaluation, or `$20/month` Pro tier for commercial team use—confirm plan before launch).

---

## 2. Build & Runtime Configuration

- **Framework Preset:** Next.js
- **Node.js Runtime:** `>=22.0.0` (pinned in `package.json` `engines.node` and `.github/workflows/ci.yml`)
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Start Command (self-hosted / local production):** `npm run start`
- **Database:** Not required (database-free architecture).

---

## 3. Domain, DNS & HTTPS Setup (User Action Required)

1. Choose the canonical production domain (e.g. `https://arrry.com` or `https://www.arrry.com`).
2. Add the domain in the Vercel project under **Settings → Domains** and configure `www` ↔ apex redirect to avoid duplicate canonical URLs.
3. Apply the DNS records provided by Vercel (`A` record for apex / `CNAME` for `www`) at your DNS registrar.
4. Wait for automatic TLS/HTTPS certificate issuance and verify HTTP → HTTPS redirection.
5. Set `NEXT_PUBLIC_SITE_URL` in Vercel **Production** environment variables to the exact canonical `https://` URL (no trailing slash).

---

## 4. Pre-Deployment & Post-Deployment Smoke Checks

1. Verify GitHub Actions CI (`Typecheck, Lint, Test & Build`) passes on the target commit.
2. Confirm all required production environment variables are set (see [PRODUCTION_ENVIRONMENT.md](./PRODUCTION_ENVIRONMENT.md)).
3. After deployment, verify:
   - `GET https://<domain>/api/health` returns `200` (`{"ok":true,"status":"healthy"}`).
   - `GET https://<domain>/robots.txt` and `GET https://<domain>/sitemap.xml` reference the production `https://` domain (no `localhost`).
   - All 10 `/services/[slug]`, `/work`, `/blog`, `/about`, `/process`, and `/contact` load cleanly on desktop and mobile.
   - Submit **one** authorized test inquiry on `/contact` and confirm delivery in `CONTACT_RECIPIENT_EMAIL`.
