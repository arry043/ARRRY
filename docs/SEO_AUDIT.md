# ARRRY Website — SEO Audit Report (Phase 11)

**Audit Date:** 2026-12-16  
**Environment:** Local production server (`next start -p 3015`) verified via Playwright + Vitest (`tests/unit/seo-integration.test.ts`, `tests/e2e/seo-a11y-responsive.spec.ts`).

---

## 1. Summary of Fixes Implemented

1. **`src/app/terms-and-conditions/page.tsx`:** Replaced Phase 02 `PageScaffold` placeholder (`phaseNote`) with production Terms & Conditions copy.
2. **`src/app/robots.ts`:** Added `disallow: ['/api/']` while keeping public routes crawlable and referencing `/sitemap.xml`.
3. **`src/lib/metadata.ts`:** Added default Open Graph image fallback (`/assets/brand/arrry-logo.png`, `1024x1024`) when a route does not supply a custom `image`, ensuring every public route outputs `og:image` and `twitter:image`.
4. **`src/app/page.tsx`:** Added `Organization` and `WebSite` JSON-LD structured data using verified `siteConfig` values only (no fabricated addresses or ratings).

---

## 2. Route-Level Audit Matrix

| Route | Indexable | Unique Title & Description | Canonical | Open Graph | Structured Data | Sitemap | Status |
|---|---|---|---|---|---|---|---|
| `/` | Yes | Yes | `/` | Website + default logo | `Organization`, `WebSite` | Yes | **Pass** |
| `/services` | Yes | Yes | `/services` | Website + default logo | — | Yes | **Pass** |
| `/services/[slug]` (10 routes) | Yes | Yes (unique per slug) | `/services/[slug]` | Website + default logo | `Service` | Yes (all 10) | **Pass** |
| `/work` | Yes | Yes | `/work` | Website + default logo | — | Yes | **Pass** |
| `/work/arrry-web-platform` | Yes | Yes | `/work/arrry-web-platform` | Website + default logo | — | Yes | **Pass** |
| `/work/client-portal-draft` | No (`404`) | Excluded | Excluded | Excluded | Excluded | Excluded | **Pass** |
| `/about` | Yes | Yes | `/about` | Website + default logo | — | Yes | **Pass** |
| `/process` | Yes | Yes | `/process` | Website + default logo | — | Yes | **Pass** |
| `/contact` | Yes | Yes | `/contact` | Website + default logo | — | Yes | **Pass** |
| `/blog` | Yes | Yes | `/blog` | Website + default logo | — | Yes | **Pass** |
| `/blog/[slug]` (3 published) | Yes | Yes (unique per article) | `/blog/[slug]` | `article` + cover image | `BlogPosting` | Yes (published only) | **Pass** |
| `/blog/*` (draft/scheduled) | No (`404`) | Excluded | Excluded | Excluded | Excluded | Excluded | **Pass** |
| `/privacy-policy` | Yes | Yes | `/privacy-policy` | Website + default logo | — | Yes | **Pass** |
| `/terms-and-conditions` | Yes | Yes | `/terms-and-conditions` | Website + default logo | — | Yes | **Pass** |

---

## 3. Remaining Limitations

- Canonical URLs in local verification use `NEXT_PUBLIC_SITE_URL=http://localhost:3000`; production deployment (Phase 13) must set `NEXT_PUBLIC_SITE_URL` to the final `https://` production domain.
- Dedicated `1200x630` social share OG banner can be added later if desired; currently pages without custom cover images fall back to the `1024x1024` brand logo.

---

## 4. Production Verification (2026-12-16)

Verified on https://arrry.in after merge PR #12 (SEO commit 4a1a1f5):

- Titles: unique, descriptive titles confirmed live for home, /services, /services/ai-machine-learning, /about, /contact, /blog and a published blog article.
- Blog 404: an unknown /blog/<slug> renders the branded 404 page; published articles render normally.
- Schema: Schema.org validator reports 0 errors / 0 warnings for home (Organization, WebSite) and for /blog/modern-web-application-architecture (BreadcrumbList, BlogPosting).
- Open Graph: home scan reports 0 errors; og:image is https://arrry.in/assets/brand/arrry-og-default.png at 1200x630, resolving the former 1024x1024 logo fallback limitation above.
- Canonical / discovery: www.arrry.in redirects to arrry.in; /robots.txt allows public routes, disallows /api/, and references https://arrry.in/sitemap.xml; sitemap URLs use https://arrry.in.
- PageSpeed Insights (mobile, home): Performance 96, Accessibility 100, Best Practices 96, SEO 100; FCP 1.1s, LCP 2.8s, TBT 40ms, CLS 0. Field data: no data yet.

## 5. Next SEO Phases

- [ ] Phase A - Indexation: verify the arrry.in property in Google Search Console and Bing Webmaster Tools, submit /sitemap.xml, and request indexing for home, /services, /blog and each published article; monitor coverage and canonical selection.
- [ ] Phase B - Content and internal linking: publish service-led article clusters, link each article to its matching service page and related articles, and keep author, dates and cover images complete on every post.
- [ ] Phase C - Entity and trust: add verified social profiles as Organization sameAs, publish approved case studies, and add CreativeWork schema only where the work details are verified.
- [ ] Phase D - Performance: reduce mobile LCP below 2.5s (render-blocking requests were the largest PageSpeed insight), then re-run PageSpeed for home, a service page and a blog article.
- [ ] Phase E - Monitoring: monthly checks of Search Console queries, indexed pages, 404s, sitemap freshness and structured-data validity; update this audit after each phase.
