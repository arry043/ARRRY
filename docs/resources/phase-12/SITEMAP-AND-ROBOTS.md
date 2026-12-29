# PHASE-12 — Dynamic Sitemap & Robots Configuration

**Files:** [src/app/sitemap.ts](src/app/sitemap.ts), [src/app/robots.ts](src/app/robots.ts)

## Dynamic Sitemap Behaviour

- Uses `export const dynamic = 'force-dynamic';` so newly published, scheduled (at `published_at <= now()`), unpublished, archived, and category-deactivated resources reflect immediately without redeployment.
- Preserves all static marketing paths, `/disclosure`, services, published projects, and published blogs.
- When `RESOURCES_ENABLED=true`, queries `public_resource_categories` and `public_resources` under a **3,000 ms** timeout guard:
  - Emits `/resources` (`priority: 0.85`, `daily`)
  - Emits `/resources/category/[slug]` only for active categories with >= 1 published resource
  - Emits `/resources/[slug]` with genuine `lastModified: new Date(updated_at || published_at)`
- When `RESOURCES_ENABLED=false` or Supabase is unreachable/times out, logs a redacted warning and returns the non-DB marketing sitemap cleanly.

## Robots Rules

`src/app/robots.ts` allows `/` and explicitly disallows `/api/`, `/admin/`, `/auth/`, `/go/`, referencing `https://arrry.in/sitemap.xml` (using `siteConfig.url`). Auth and admin layouts also enforce `robots: { index: false, follow: false, nocache: true }` and `Cache-Control: no-store` headers.
