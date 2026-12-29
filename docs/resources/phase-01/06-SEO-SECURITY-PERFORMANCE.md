# 06 — SEO, Defensive Security & Performance Audit

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [02-ARCHITECTURE-INTEGRATION.md](./02-ARCHITECTURE-INTEGRATION.md) | [04-DATABASE-AND-AUTH-READINESS.md](./04-DATABASE-AND-AUTH-READINESS.md) | [07-TESTING-BASELINE.md](./07-TESTING-BASELINE.md)

---

## 1. SEO Architecture Audit (`VERIFIED` + `PROPOSED`)

- **Existing Utilities (`VERIFIED`):** `src/lib/metadata.ts` (`createPageMetadata` sets canonical URL, Open Graph, Twitter `summary_large_image`, `robots`), `src/lib/structured-data.ts` (`Organization`, `WebSite`, `BreadcrumbList`, `CollectionPage`, `WebPage`, `CreativeWork`), `src/app/sitemap.ts` (`revalidate = 900`), `src/app/robots.ts` (`disallow: ['/api/']`).
- **Future SEO Strategy (`PROPOSED`):**
  - **Public Indexable (`index, follow`):** `/resources`, `/resources/[slug]`, `/resources/category/[slug]`, `/resources/collections/[slug]`, `/disclosure`.
  - **Non-Indexable (`noindex, nofollow` + `robots.ts` disallow):** `/admin/*`, `/auth/*`, `/go/*`, and `?q=` / `?category=` filtered query variants (canonical points to base `/resources` or `/resources/category/[slug]`).
  - **Structured Data:** Use `CollectionPage` + `ItemList` + `BreadcrumbList` on listings; `WebPage` + `BreadcrumbList` + `SoftwareApplication` (only for software tools with verified pricing/category) on detail pages. **Never** emit fabricated `aggregateRating` or `reviewCount`.
  - **Resilient Sitemap:** In `src/app/sitemap.ts`, wrap Supabase resource slug fetching in a `try/catch` with a short timeout; if `RESOURCES_ENABLED !== 'true'` or Supabase fails, return static, service, project, and blog entries cleanly without failing the build or 500-ing `/sitemap.xml`.

---

## 2. Defensive Security & Privacy Review (`VERIFIED` + `PROPOSED`)

- **Existing Controls (`VERIFIED`):**
  - `next.config.ts`: `poweredByHeader: false`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and strict CSP (`default-src 'self'`, `img-src 'self' data: blob:`, `connect-src 'self' https://challenges.cloudflare.com`).
  - `src/lib/env.ts`: Zod validation with `getServerEnv()` browser guard.
  - `src/lib/logger.ts`: Automatic redaction of `secret`, `token`, `password`, `api_key`, `authorization`, `cookie`.
  - `src/lib/server/rate-limit.ts` & `turnstile.ts`: IP normalization, SHA-256 key hashing, Upstash Redis + memory fallback.
- **Future Requirements (`PROPOSED`):**
  - **CSP & Image Config:** Add `https://<project-ref>.supabase.co` to `connect-src` and `img-src` in `next.config.ts` (and `images.remotePatterns`) only when Supabase is configured.
  - **Open Redirect Prevention (`/go/[slug]`):** Never accept arbitrary `?url=` query parameters. `/go/[slug]` must look up the destination exclusively from verified `resource_links` in PostgreSQL and validate `https:` protocol before `NextResponse.redirect(..., 307)` with `Cache-Control: no-store`.
  - **Input & Upload Validation:** Validate all admin forms with Zod; restrict image uploads to `image/png`, `image/jpeg`, `image/webp`, `image/avif` (block `image/svg+xml` uploads or sanitize strictly to prevent stored XSS) and <= 2 MB.
  - **Public Data Separation:** Never expose `affiliate_programs.notes`, `affiliate_account_ref`, `commission_rate`, or `draft`/`archived` resources to public queries or serialized RSC props.

---

## 3. Performance, Caching & Failure Isolation (`VERIFIED` + `PROPOSED`)

- **Baseline (`VERIFIED`):** Shared First Load JS is `103 kB`; static/SSG routes range from `107 kB` (`/privacy-policy`) to `206 kB` (`/blog`); local lab `CLS = 0` across all 7 measured routes.
- **Proposed Caching:**
  - `/resources`, `/resources/[slug]`, `/resources/category/[slug]`: Server Components with `unstable_cache` / `revalidate = 900` + `revalidateTag('resources')` triggered on admin publish/update/archive.
  - `/admin/*`, `/auth/*`, `/go/[slug]`, `/api/analytics/*`: `force-dynamic` / `Cache-Control: no-store`.
- **Failure Isolation Matrix (`PROPOSED`):**
  - **Supabase unavailable / timeout / empty DB:** `/resources` catches errors, logs redacted warning, and renders `StatePanel` (`variant="empty"` or `"error"`). All existing routes (`/`, `/services/*`, `/work/*`, `/blog/*`, `/contact`, `/api/health`) have **zero** Supabase imports and remain 100% unaffected.
  - **Build-time DB unavailability:** `RESOURCES_ENABLED=false` or missing Supabase env vars allow `npm run build` and `sitemap.ts` to succeed without database connectivity.
