# Phase-15B — SEO & Public Experience Audit

## 1. Public V2 Routes & Graceful Unconfigured Fallback

- `/resources/collections` and `/resources/collections/[slug]`
- `/resources/offers` and `/resources/offers/[slug]`
- `/disclosure`

**Defect Fixed in Phase-15B:**
- Previously, `listPublicCollections()`, `getPublicCollectionBySlug()`, and `listPublicOffers()` in `src/lib/server/public-v2.ts` called `createPublicSupabaseClient()` outside `try/catch`, causing HTTP `500` when `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` was unset in isolated environments.
- Moved `createPublicSupabaseClient()` inside `try/catch`, so unconfigured environments gracefully render empty states (`Collections are being prepared` / `No active offers right now`) with HTTP `200`.

## 2. Canonical URLs, Metadata & Sitemap

- Verified canonical tags on `/resources/collections`, `/resources/collections/[slug]`, `/resources/offers`, and `/resources/offers/[slug]`.
- Verified `src/app/sitemap.ts` and `robots.txt` exclude `/admin/*` and include public resource routes cleanly.
- Playwright cross-browser suite verified zero horizontal overflow (`320px`–`1920px`) and WCAG 2.2 AA (`axe-core`) compliance.
