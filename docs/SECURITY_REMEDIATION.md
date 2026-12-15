# ARRRY — Security Remediation & Dependency Audit (Phase 13.2)

**Audit Date:** 2026-12-16  
**Commands Executed:** `npm audit`, `npm ls next postcss`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`

---

## 1. PostCSS Advisories — **RESOLVED**

- **Previously Affected Path:** `next@15.5.29` → `node_modules/next/node_modules/postcss@8.4.31` (`GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849`).
- **Remediation Applied:** Added `"overrides": { "postcss": "^8.5.35" }` in `package.json` and refreshed `package-lock.json`.
- **Verified Tree (`npm ls next postcss`):**
  - `next@15.5.29` → `postcss@8.5.35 deduped`
  - `@tailwindcss/postcss@4.3.5` → `postcss@8.5.35 overridden`
  - `vite@8.4.2` → `postcss@8.5.35 deduped`
- **Audit Result (`npm audit`):** **`found 0 vulnerabilities`**.
- **Compatibility:** `tsc --noEmit`, `eslint .`, `vitest run` (`78/78`), `next build` (`30/30` static routes), and Playwright across Chromium, Firefox 162.0, and WebKit 27.2 all passed with zero breaking changes to React 19 or Next.js 15.

---

## 2. Content Security Policy (CSP) Hardening

- Updated `next.config.ts` so `'unsafe-eval'` in `script-src` is included **only** when `NODE_ENV === 'development'`.
- Production builds enforce `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com` without `'unsafe-eval'`.
