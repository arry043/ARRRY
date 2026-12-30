# ARRRY Resources — Known Limitations & Scope Boundaries

1. **Lighthouse CLI Absent Locally:** `lighthouse` binary was not installed locally; lab web vitals were captured using Playwright Chromium Navigation & Paint Timing APIs (`TTFB 2–14ms`, `FCP 36–76ms`, `CLS 0`). Real-user field CrUX / INP cannot be measured locally.
2. **Physical Device & Screen-Reader Testing:** Responsive checks used Playwright desktop/mobile viewport emulation (`320×568` to `1920×1080`) and `axe-core` WCAG 2.2 AA automation. Physical iOS/Android hardware and manual VoiceOver/NVDA walkthroughs were not executed.
3. **In-Memory Auth Rate Limiter:** `src/lib/server/admin-rate-limit.ts` provides per-instance rate limiting; multi-region/serverless production should pair with distributed storage if strict cross-instance throttling is required.
4. **Deferred V2 Modules:** Collections (`/admin/collections`), Offers (`/admin/offers`), Earnings (`/admin/earnings`), Settings (`/admin/settings`), Activity Log UI (`/admin/activity`), and automated link-health monitoring remain deferred to future phases.
5. **External Search Engine Indexing:** Local tests verify SSR HTML, canonicals, JSON-LD, `robots.txt`, and `sitemap.xml`; actual Google/Bing crawl and ranking behavior cannot be tested locally.
