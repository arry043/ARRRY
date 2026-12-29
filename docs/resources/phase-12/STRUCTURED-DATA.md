# PHASE-12 — Structured Data (JSON-LD)

**Implementation:** [src/lib/structured-data.ts](src/lib/structured-data.ts)

## Emitted Schema Types

- **`/resources` & `/resources/category/[slug]`:**
  - `CollectionPage` (`isPartOf` linked to `/#website`)
  - `BreadcrumbList`
  - `ItemList` listing displayed public resources
- **`/resources/[slug]`:**
  - `BreadcrumbList` (`Home` → `Resources` → `<Category>` → `<Resource>`)
  - `WebPage` (`dateModified: updatedAt`, `isPartOf: /#website`) with `mainEntity`:
    - `SoftwareApplication` (when software/cloud/AI/dev/design category or `license_type` applies) or `Product`
    - `offers` emitted **only** when `starting_price !== null && pricing_currency` (or explicit `pricing_model === 'free'` -> price `0`), never fabricated when unknown
    - `review` (`@type: 'Review'`, `author: /#organization`) emitted **only** when genuine review/recommendation text (>= 20 chars) exists AND `experience_level !== 'research_based'`
    - Never fabricates `aggregateRating`, `ratingValue`, or `reviewCount`
- **`/disclosure`:** `BreadcrumbList` + `WebPage`

All JSON-LD payloads serialize via `serializeJsonLd()` (`JSON.stringify(...).replace(/</g, '\\u003c')`) to prevent script breakout from user-authored editorial strings.
