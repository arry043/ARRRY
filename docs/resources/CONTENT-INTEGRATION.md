# ARRRY Resources — Blog, Portfolio & Services Cross-Linking Architecture

**Implemented Files:**
- API Projection Endpoint: `src/app/api/resources/related/route.ts`
- Client Progressive Component: `src/components/resources/RelatedResourcesSection.tsx`
- Marketing Integrations: `src/components/blog/BlogArticleTemplate.tsx`, `src/components/work/ProjectDetailView.tsx`, `src/components/services/ServiceDetailTemplate.tsx`
- Reverse Editorial Links: `src/components/resources/ResourceDetailView.tsx`
- Admin Selector Helper: `src/lib/content/related-content-options.ts`

---

## 1. Preserving Static / SSG & Database Independence

Existing marketing detail routes (`/blog/[slug]`, `/work/[slug]`, `/services/[slug]`) are compiled as **static/SSG pages (`●` in `next build`)** and must continue rendering identically when `RESOURCES_ENABLED=false` or when Supabase is unreachable.

- Rather than converting `/blog/[slug]`, `/work/[slug]`, or `/services/[slug]` into dynamic database-dependent server routes, `<RelatedResourcesSection />` runs as a lightweight progressive Client Component.
- When `/blog/[slug]`, `/work/[slug]`, or `/services/[slug]` renders, `<RelatedResourcesSection />` queries `GET /api/resources/related?type=<blog|project|service>&slug=<slug>` (capped at 3 resources, filtered against `public_resources` array GIN indexes).
- If `RESOURCES_ENABLED=false`, Supabase is unavailable, or zero published resources reference that content slug, `/api/resources/related` returns `{ ok: true, items: [] }` cleanly and `<RelatedResourcesSection />` renders `null` (preserving exact existing page appearance).

---

## 2. Reverse Cross-Linking on Resource Detail Pages

On `/resources/[slug]` (`ResourceDetailView.tsx`):
- **Related ARRRY Projects:** Resolves `related_project_slugs` against `getPublishedProjects()`, displaying standard `<ProjectCard />` components.
- **Learn more with ARRRY (Blog):** Resolves `related_blog_slugs` against `getPublishedArticles()`, displaying standard `<BlogArticleCard />` components.
- **Need help implementing this technology? (Services):** Resolves `related_service_slugs` against `serviceCategories`, linking directly to `/services/[slug]`.
- Only published blog articles and portfolio projects ever appear publicly; drafts remain excluded.
