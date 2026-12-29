# PHASE-14A — Dependency & Build Report

- **Package Manager & Lockfile:** `npm 10.9.9` with `package-lock.json` preserved (`node v22.23.3`).
- **Production Dependencies Audit:** `npm audit --omit=dev --audit-level=high` — `0 vulnerabilities`.
- **Clean-Checkout Verification:** Installed `378` packages cleanly from `package-lock.json` via `npm ci` in `/tmp/arrry-rc1-clean` without `.env` or cached `.next`.
- **Build Footprint:** `35/35` static/SSG routes + dynamic `/resources/**`, `/admin/**`, `/api/**`, `/go/[slug]`, `/sitemap.xml` with **103 kB** shared First Load JS.
