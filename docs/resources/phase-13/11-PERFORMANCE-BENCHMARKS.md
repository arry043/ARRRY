# PHASE-13 — Performance & Benchmark Report

## 1. Bundle & Lab Web Vitals (Production Build)

- **Shared First Load JS:** **103 kB** (unchanged from Phase-01 baseline across all builds).
- **Static / SSG Pages:** **35/35** static/SSG marketing + disclosure routes (`/sitemap.xml` converted to dynamic `ƒ` for instant scheduled publication visibility).
- **Playwright Chromium Lab Timings (`seo-a11y-responsive.spec.ts`):**
  - `/` TTFB `4 ms`, FCP `52 ms`, CLS `0`
  - `/services` TTFB `4 ms`, FCP `48 ms`, CLS `0`
  - `/services/ai-machine-learning` TTFB `14 ms`, FCP `76 ms`, CLS `0`
  - `/work` TTFB `3 ms`, FCP `44 ms`, CLS `0`
  - `/contact` TTFB `4 ms`, FCP `44 ms`, CLS `0`
  - `/blog` TTFB `2 ms`, FCP `36 ms`, CLS `0`
  - `/blog/modern-web-application-architecture` TTFB `3 ms`, FCP `44 ms`, CLS `0`
- **Lighthouse CLI:** Not installed locally (`lighthouse not found`); lab timings above reflect Playwright Chromium Navigation & Paint Timing APIs on local `next start` (not real-user field CrUX/INP).

## 2. Large-Dataset Local Benchmarks (`phase-12-13-verify.mjs`)

- **Fixture Size:** `1,000` published `resources` + `20,000` `resource_views` rows in local Docker PostgreSQL 17 (`12` requests per endpoint):

| Operation | Cold (ms) | p50 (ms) | p95 (ms) |
|---|---|---|---|
| Public Directory (`/resources`) | 36.1 | 22.3 | 36.1 |
| Category Filter (`/resources/category/developer-tools`) | 20.2 | 18.3 | 20.2 |
| Keyword Search (`?q=Benchmark+Tool+42`) | 17.7 | 18.6 | 22.1 |
| Pagination (`?page=10`) | 31.9 | 16.1 | 31.9 |
| Resource Detail (`/resources/[slug]`) | 13.9 | 13.6 | 15.1 |
| Cross-Link API (`/api/resources/related`) | 1.7 | 0.7 | 1.7 |
| Admin Analytics (`/admin/analytics`) | 110.2 | 115.4 | 122.4 |
| CSV Export (`/api/admin/analytics/export`) | 113.4 | 111.6 | 123.6 |

*Note: Measured on local Mac + Docker loopback; does not represent hosted network/region latency.*
