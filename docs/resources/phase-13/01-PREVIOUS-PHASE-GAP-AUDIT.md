# ARRRY RESOURCES — PREVIOUS PHASE GAP AUDIT (PHASE-05 THROUGH PHASE-11)

**Audit Basis:** Direct inspection of source files (`src/`, `supabase/`, `tests/`), database state, and live E2E test execution on branch `feat/admin` (`438320f9aadc3e88e1e6567001db85e57c6276c4`).

---

## 1. Resource Management (Phase-05)

| Feature | Classification | Supporting Files & Evidence |
|---|---|---|
| Draft saving & incomplete drafts | **IMPLEMENTED AND VERIFIED** | `src/lib/resources/schema.ts`, `src/lib/server/admin-resources.ts`, `master-05-11-e2e.mjs` |
| Resource duplication | **IMPLEMENTED AND VERIFIED** | `duplicateResourceAction` in `admin-resources.ts`; verified resetting to private `draft` |
| Manual, duplicate & reserved slug rejection | **IMPLEMENTED AND VERIFIED** | `resourceSlugSchema` + `23505` handling + `tests/unit/resources-crud-and-markdown.test.ts` |
| Private preview (`/admin/resources/[id]/preview`) | **IMPLEMENTED AND VERIFIED** | `src/app/admin/(dashboard)/resources/[id]/preview/page.tsx`; draft preview verified while public returns 404 |
| Image replacement, removal & magic-byte validation | **IMPLEMENTED AND VERIFIED** | `src/lib/resources/image-validation.ts`, `ResourceEditorForm.tsx`; SVG rejected, PNG promoted on publish |
| Publication, unpublication, archive, restore | **IMPLEMENTED AND VERIFIED** | `transitionResourceStatusAction` + `ResourceListClient.tsx` |
| Scheduled publication | **IMPLEMENTED BUT UNVERIFIED AT CLOCK BOUNDARY** | SQL `published_at <= now()` implemented; exact before/boundary/after clock-transition test scheduled in Phase-13.05 |
| Featured sorting | **IMPLEMENTED AND VERIFIED** | `public-queries.ts` + `ResourceEditorForm.tsx` |
| Category reassignment & delete restrictions | **IMPLEMENTED AND VERIFIED** | `deleteOrReassignCategoryAction` in `admin-categories.ts` |
| Concurrent editing protection | **IMPLEMENTED BUT UNVERIFIED IN 2-TAB E2E** | `expected_updated_at` optimistic lock implemented in `updateResourceAction`; 2-context conflict E2E scheduled in Phase-13.06 |
| Unsaved changes guard & `Cmd+S` / `Ctrl+S` | **IMPLEMENTED AND VERIFIED** | `ResourceEditorForm.tsx` (`beforeunload` + keyboard listener) |

## 2. Affiliate Management (Phase-06)

| Feature | Classification | Supporting Files & Evidence |
|---|---|---|
| Independent programme approval & commission activation | **IMPLEMENTED AND VERIFIED** | `src/lib/affiliates/schema.ts`, `src/lib/affiliates/eligibility.ts`, `tests/unit/affiliate-eligibility.test.ts` |
| Zero commission, programme expiry, destination expiry | **IMPLEMENTED AND VERIFIED** | `tests/unit/affiliate-eligibility.test.ts` + SQL `public_resource_links` view |
| Programme pause/resume & official fallback | **IMPLEMENTED AND VERIFIED** | Fixed `AffiliateProgramEditorForm.tsx` commission clear on pause; verified `/go/[slug]` official fallback |
| Direct-link-only vs redirect-permitted programmes | **IMPLEMENTED AND VERIFIED** | `allows_redirect` / `direct_link_required` mutual exclusion + `ExternalResourceLink.tsx` |
| Global affiliate disable (`AFFILIATE_LINKS_ENABLED`) | **IMPLEMENTED AND VERIFIED** | `src/lib/supabase/config.ts` + `link-resolver.ts` |
| Private programme data exclusion | **IMPLEMENTED AND VERIFIED** | `public_resource_links` projection omits `private_notes`, `affiliate_account_ref`, commission fields |
| Historical analytics preservation on archive | **IMPLEMENTED AND VERIFIED** | Verified in `master-05-11-e2e.mjs` step 10 |

## 3. Public Resources & Disclosure (Phase-07, 08, 09)

| Feature | Classification | Supporting Files & Evidence |
|---|---|---|
| Directory search, filters, sorting, pagination, URL sync | **IMPLEMENTED AND VERIFIED** | `ResourcesDirectoryClient.tsx`, `public-queries.ts` |
| Browser Back/Forward history on directory filters | **IMPLEMENTED BUT UNVERIFIED IN E2E** | Uses `router.push` URL params; explicit Back/Forward check added in Phase-13 |
| Product detail pages, related products, sharing, empty/error, 404 | **IMPLEMENTED AND VERIFIED** | `ResourceDetailView.tsx`, `(directory)` scoped `loading.tsx` for true HTTP 404 |
| Disclosure page & inline disclosures | **IMPLEMENTED AND VERIFIED** | `src/app/disclosure/page.tsx`, `AffiliateDisclosure.tsx` |
| **SEO Gaps Discovered (Phase-12 Target)** | **MISSING / PARTIAL** | `src/app/sitemap.ts` omitted `/disclosure` and dynamic `/resources/*`; missing JSON-LD on `/resources/**` & `/disclosure`; missing dynamic `1200×630` OG social images; missing filter/pagination canonical/noindex rules; missing `resource_slug_history` redirects |

## 4. Analytics & Content Integration (Phase-10, 11)

| Feature | Classification | Supporting Files & Evidence |
|---|---|---|
| Views, clicks, idempotency, attribution, placement, redirect/direct, CTR, IST ranges, CSV | **IMPLEMENTED AND VERIFIED** | `resources-analytics.ts`, `admin-analytics.ts`, `/api/analytics/*`, `/go/[slug]`, `/api/admin/analytics/export` |
| Card impressions (`card_impression`) | **PARTIALLY IMPLEMENTED** | `ALLOWED_VIEW_PAGE_TYPES` supports `'card_impression'` and RPC accepts it, while directory cards intentionally avoid noisy impression beacons on scroll to keep analytics lightweight |
| Retention configuration | **INTENTIONALLY DEFERRED / DOCUMENTED** | No automated purge cron active locally; retention guidance documented |
| Disabled analytics behavior | **IMPLEMENTED AND VERIFIED** | `RESOURCE_ANALYTICS_ENABLED=false` returns `202` ignored cleanly |
| Bidirectional Blog / Project / Service cross-linking & DB outage isolation | **IMPLEMENTED AND VERIFIED** | `RelatedResourcesSection.tsx`, `/api/resources/related`, `ResourceDetailView.tsx`, Env C outage check |
