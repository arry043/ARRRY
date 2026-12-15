# ARRRY — Performance Test Report (Phase 13.2)

**Report Date:** 2026-12-16

---

## 1. Live Production Lighthouse (`https://arrry.in`, Pre-Phase-13.2 Deploy)

Executed against `https://arrry.in/` using Chrome headless + Lighthouse CLI:

| Profile | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | FCP |
|---|---|---|---|---|---|---|---|---|
| **Mobile** | **91** | **100** | **100** | **100** | `3.0 s` | `0` | `20 ms` | `1.4 s` |
| **Desktop** | **100** | **100** | **100** | **100** | `0.7 s` | `0` | `0 ms` | `0.4 s` |

- **Target Comparison:** Performance `90+` (**Met**), Accessibility `95+` (**Met**), Best Practices `95+` (**Met**), SEO `95+` (**Met**), CLS `<= 0.1` (**Met**: `0`), Desktop LCP `<= 2.5 s` (**Met**: `0.7 s`), Mobile simulated-4G LCP (`3.0 s`, slightly above `2.5 s`).
- **Real-User Field Metrics:** Unavailable (insufficient production CrUX traffic).

---

## 2. Local Production Lab Measurements (`next start -p 3015`)

Measured with Chromium PerformanceObserver via Playwright (`tests/e2e/seo-a11y-responsive.spec.ts`):

| Route | Lab TTFB | Lab FCP | Lab CLS |
|---|---|---|---|
| `/` | `4 ms` | `64 ms` | `0` |
| `/services` | `5 ms` | `60 ms` | `0` |
| `/services/ai-machine-learning` | `8 ms` | `76 ms` | `0` |
| `/work` | `5 ms` | `36 ms` | `0` |
| `/contact` | `5 ms` | `48 ms` | `0` |
| `/blog` | `5 ms` | `56 ms` | `0` |
| `/blog/modern-web-application-architecture` | `7 ms` | `60 ms` | `0` |
