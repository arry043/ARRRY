# 02 — Architecture & Integration Plan

**Project:** ARRRY Resources & Affiliate Management System  
**Phase:** PHASE-01 (Audit & Integration Planning)  
**Related:** [01-REPOSITORY-AUDIT.md](./01-REPOSITORY-AUDIT.md) | [04-DATABASE-AND-AUTH-READINESS.md](./04-DATABASE-AND-AUTH-READINESS.md) | [06-SEO-SECURITY-PERFORMANCE.md](./06-SEO-SECURITY-PERFORMANCE.md)

---

## 1. Existing Routing Inventory (`VERIFIED`)

| Route | Source File | Rendering Strategy | Data Source | Revalidation |
|---|---|---|---|---|
| `/` | `src/app/page.tsx` | Static (`○`) | `src/content/home.ts`, `src/config/services.ts` | Build-time |
| `/services` | `src/app/services/page.tsx` | Static (`○`) | `src/config/services.ts`, `src/content/services.ts` | Build-time |
| `/services/[slug]` (10) | `src/app/services/[slug]/page.tsx` | SSG (`●`, `generateStaticParams`) | `src/content/services.ts` | Build-time |
| `/work` | `src/app/work/page.tsx` | Static (`○`) | `src/content/projects.ts` | Build-time |
| `/work/[slug]` (1 pub) | `src/app/work/[slug]/page.tsx` | SSG (`●`, `generateStaticParams`) | `src/content/projects.ts` | Build-time |
| `/about` | `src/app/about/page.tsx` | Static (`○`) | `src/content/about.ts` | Build-time |
| `/process` | `src/app/process/page.tsx` | Static (`○`) | `src/content/process.ts` | Build-time |
| `/contact` | `src/app/contact/page.tsx` | Static (`○`) | `src/config/services.ts` | Build-time |
| `/blog` | `src/app/blog/page.tsx` | Static + ISR (`○`) | `src/content/blog.ts`, `blog-service-articles.ts` | `revalidate = 900` (15m) |
| `/blog/[slug]` (8) | `src/app/blog/[slug]/page.tsx` | SSG + ISR (`●`, `dynamicParams = false`) | `src/lib/content/blog-queries.ts` | `revalidate = 900` (15m) |
| `/privacy-policy` | `src/app/privacy-policy/page.tsx` | Static (`○`) | Inline JSX | Build-time |
| `/terms-and-conditions` | `src/app/terms-and-conditions/page.tsx` | Static (`○`) | Inline JSX | Build-time |
| `/api/contact` | `src/app/api/contact/route.ts` | Dynamic (`ƒ`) | Resend + Turnstile + Upstash/Memory | `no-store` |
| `/api/health` | `src/app/api/health/route.ts` | Dynamic (`ƒ`) | Static JSON | `no-store` |
| `/sitemap.xml` | `src/app/sitemap.ts` | Static + ISR (`○`) | Static paths + services + projects + blog | `revalidate = 900` (15m) |
| `/robots.txt` | `src/app/robots.ts` | Static (`○`) | `siteConfig.url` | Build-time |

---

## 2. Blog Architecture Audit & Adaptation (`VERIFIED`)

The existing blog system (`src/lib/content/blog-schema.ts`, `src/lib/content/blog-queries.ts`, `src/components/blog/*`) is the closest reference for Resources:

1. **Directly Reusable Patterns:**
   - Zod schema validation (`blogArticleSchema`) with strict slug regex (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`), `status` enum (`draft`, `published`, `scheduled`, `archived`), and `isArticlePublic(article, now)` visibility gating (`publishedAt <= now`).
   - Filter/search query pattern (`BlogListingClient.tsx` pill filters + search input + `StatePanel` empty state).
   - Breadcrumb + `CollectionPage` / `BreadcrumbList` JSON-LD pattern.
2. **Build-Time Assumptions That CANNOT Be Reused:**
   - `src/app/blog/[slug]/page.tsx` sets `export const dynamicParams = false;` and `generateStaticParams()` from a static TS array. **For Resources, `dynamicParams` MUST be `true` (default)** so newly published resources created in `/admin` become accessible immediately without a new deployment, paired with `revalidateTag()` / `revalidatePath()` on admin mutations.
3. **Cross-Linking Blog/Projects ↔ Resources (`PROPOSED`):**
   - Store references by stable `slug` (e.g., `related_blog_slugs text[]`, `related_project_slugs text[]`, `related_service_slugs text[]` on `resources`, or a `resource_relationships` table in V2). Validate slugs against static registries at read time so broken links are filtered gracefully.

---

## 3. Proposed Route Integration & Layout Isolation (`PROPOSED`)

### Public & Redirect Routes
- `/resources` — Public directory (ISR / `revalidateTag('resources')`, fallback to `StatePanel` if DB unavailable or `RESOURCES_ENABLED=false`).
- `/resources/[slug]` — Individual resource detail (`dynamicParams = true`, `notFound()` for draft/archived/future-scheduled).
- `/resources/category/[slug]` — Category-filtered listing.
- `/resources/collections/[slug]` — Curated collection detail (V2 / Phase-15).
- `/disclosure` — Affiliate disclosure & editorial transparency page (static TS content in `src/content/disclosure.ts`, zero DB dependency).
- `/go/[slug]` — Dynamic Route Handler (`force-dynamic`, `no-store`) for tracked outbound redirects **only when permitted by the affiliate programme**; validates destination URL and falls back to official URL or 404.

### Private Admin & Auth Routes
- `/admin/login` — Email OTP / Magic Link sign-in (isolated from admin dashboard chrome).
- `/admin`, `/admin/resources`, `/admin/resources/new`, `/admin/resources/[id]/edit`, `/admin/categories`, `/admin/affiliates`, `/admin/collections`, `/admin/offers`, `/admin/analytics`, `/admin/earnings`, `/admin/settings` — All `force-dynamic`, `noindex, nofollow`, protected by middleware + Server Component/Action `requireAdmin()` guard.
- `/auth/callback` — Supabase PKCE/OTP code exchange Route Handler.

### Root Layout Isolation (`VERIFIED` Issue → `PROPOSED` Fix)
Currently `src/app/layout.tsx` (lines 48-57) unconditionally renders `<Header />` and `<Footer />` around `{children}`. If `/admin/*` uses the root layout as-is, the public marketing header (with Services mega-menu) and dark footer will wrap the admin dashboard.
- **Recommended Solution:** Move `<Header />` and `<Footer />` out of `src/app/layout.tsx` into a route group `src/app/(public)/layout.tsx` (or conditionally render a minimal wrapper), keeping `src/app/layout.tsx` strictly for `<html>`, `<body>`, fonts (`plusJakarta`, `jetbrainsMono`), `MotionProvider`, and global CSS. Alternatively, use Next.js Route Groups `(public)` for all existing public pages + `/resources` + `/disclosure`, and `(admin)` for `/admin/*` + `/auth/*`. Route groups do **not** change any URLs.

### Reserved Slugs
Reserve `/resources/category` and `/resources/collections` (and `admin`, `api`, `auth`, `go`, `disclosure`) from being used as a resource `[slug]` via Zod validation.

---

## 4. System Architecture & Data Flow (`PROPOSED`)

```mermaid
flowchart TB
    Visitor["Public Visitor"] -->|"GET /resources, /resources/slug"| NextPublic["Next.js RSC + ISR Cache"]
    Visitor -->|"GET /go/slug"| GoHandler["Route Handler /go/slug"]
    Owner["Owner (Arif)"] -->|"/admin/login & /admin/*"| Middleware["Next.js Middleware (/admin, /auth)"]
    Middleware -->|"Session Check"| AdminRSC["Admin RSC & Server Actions"]

    NextPublic -->|"Public Projection (Anon Key + RLS)"| SupabaseDB[("Supabase PostgreSQL + RLS")]
    GoHandler -->|"Resolve Active Link + Log Click"| SupabaseDB
    AdminRSC -->|"requireAdmin() + Verified User Session"| SupabaseDB
    AdminRSC -->|"Upload Product Images"| SupabaseStorage[("Supabase Storage")]
    AdminRSC -->|"revalidateTag / revalidatePath"| NextPublic

    ExistingSite["Existing ARRRY Routes (/, /services, /work, /blog, /contact)"] -.->|"Zero DB Dependency"| StaticContent["Static TS Content + Resend"]
```
