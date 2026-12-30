# 08 — Performance Report

- **Lighthouse CLI:** Not installed locally (`no-lighthouse-cli`); no invasive production load testing or repeated OTP generation performed.
- **Verified Production Build Footprint (`main` @ `0e952687b4aef7d1b80deb0f7fc1e590f607de48`):**
  - `35/35` static/SSG pages generated
  - `103 kB` shared First Load JS
- **Local Production-Build Lab Timings (Playwright Chromium):**
  - `/`, `/services`, `/services/ai-machine-learning`, `/work`, `/contact`, `/blog`, `/blog/modern-web-application-architecture`: `TTFB` `3–9ms`, `FCP` `40–64ms`, `CLS = 0`.
- **Live Production (`https://arrry.in`):** All 14 public routes and `/api/health` responded cleanly with zero console or layout errors on desktop and mobile (`390x844`). Live PageSpeed Insights / Core Web Vitals field data will populate naturally as organic traffic accrues.
