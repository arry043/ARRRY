# ARRRY Website — Performance Audit Report (Phase 11)

**Audit Date:** 2026-12-16  
**Measurement Environment:** Local production server (`next start -p 3015 -H 127.0.0.1`) running `next@15.5.29` on macOS (`arm64`), measured with Chromium (`Playwright`) PerformanceObserver and `next build` bundle analyzer output.  
**Important Note:** These are **local lab measurements**. Real-world field Core Web Vitals (CrUX / Field LCP, INP, CLS) are **not available** until production deployment. Lighthouse CLI was not run in this environment.

---

## 1. Route Bundle Sizes (`next build`)

Shared First Load JS across all routes: **`103 kB`**.

| Route | Route Size | First Load JS | Rendering |
|---|---|---|---|
| `/` | `8.62 kB` | `175 kB` | Static (`○`) |
| `/services` | `4.68 kB` | `189 kB` | Static (`○`) |
| `/services/[slug]` (10 routes) | `3.23 kB` | `119 kB` | SSG (`●`) |
| `/work` | `3.60 kB` | `170 kB` | Static (`○`) |
| `/work/[slug]` | `2.41 kB` | `114 kB` | SSG (`●`) |
| `/about` | `1.45 kB` | `148 kB` | Static (`○`) |
| `/process` | `5.86 kB` | `162 kB` | Static (`○`) |
| `/contact` | `7.17 kB` | `145 kB` | Static (`○`) |
| `/blog` | `11.4 kB` | `200 kB` | Static (`○`) |
| `/blog/[slug]` (3 routes) | `3.24 kB` | `164 kB` | SSG (`●`) |
| `/privacy-policy` | `166 B` | `107 kB` | Static (`○`) |
| `/terms-and-conditions` | `166 B` | `107 kB` | Static (`○`) |

---

## 2. Lab Timings (Playwright + Chromium PerformanceObserver)

| Route | Lab TTFB | Lab FCP | Lab CLS |
|---|---|---|---|
| `/` | `3 ms` | `28 ms` | `0` |
| `/services` | `4 ms` | `44 ms` | `0` |
| `/services/ai-machine-learning` | `6 ms` | `44 ms` | `0` |
| `/work` | `6 ms` | `40 ms` | `0` |
| `/contact` | `4 ms` | `36 ms` | `0` |
| `/blog` | `5 ms` | `56 ms` | `0` |
| `/blog/modern-web-application-architecture` | `5 ms` | `36 ms` | `0` |

---

## 3. Fixes Implemented

1. **Eliminated Homepage CLS (`0.2208` → `0`):**
   - Identified initial-paint footer layout shift (`FOOTER prevY=561 -> currY=0`) caused by `min-h-[60vh]` in `src/app/loading.tsx` and unreserved height in `#main-content` (`src/app/layout.tsx`) and `DemoTabSkeleton` (`src/components/home/InteractiveServiceShowcase.tsx`).
   - Updated `src/app/loading.tsx` and `#main-content` to `min-h-[calc(100dvh-4rem)]` and `DemoTabSkeleton` to `min-h-[380px]`.
2. **Media & Font Optimization:**
   - All blog cover images (`1344x756`, `16:9`) use `next/image` with `AVIF`/`WebP` enabled and `priority` on hero/featured covers.
   - Fonts (`Plus_Jakarta_Sans`, `Inter`, `JetBrains_Mono`) use `next/font/google` with `display: 'swap'` and `latin` subsetting.

---

## 4. Remaining Limitations

- Field Core Web Vitals (LCP, INP, CLS under real mobile networks and devices) require live production traffic (Phase 13).
- Lighthouse CLI scores were not collected locally.
