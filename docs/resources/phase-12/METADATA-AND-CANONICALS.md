# PHASE-12 — Metadata & Canonical Strategy

**Implementation:** [src/lib/resources/seo.ts](src/lib/resources/seo.ts), [src/lib/metadata.ts](src/lib/metadata.ts)

## Indexability & Canonical Matrix

| Route / Query Variant | Canonical Target | Robots Directive | Title Pattern |
|---|---|---|---|
| `/resources` (page 1, no filters) | `https://arrry.in/resources` | `index, follow` | `Developer Resources & Recommended Tools \| ARRRY` |
| `/resources?utm_source=...` | `https://arrry.in/resources` (UTMs stripped) | `index, follow` | `Developer Resources & Recommended Tools \| ARRRY` |
| `/resources?page=2` (unfiltered) | `https://arrry.in/resources?page=2` | `index, follow` | `Developer Resources & Recommended Tools — Page 2 \| ARRRY` |
| `/resources?q=...` / `?pricing=...` / `?experience=...` / `?sort=...` | `https://arrry.in/resources` | `noindex, nofollow` | `Developer Resources & Recommended Tools \| ARRRY` |
| `/resources/category/[slug]` (page 1) | `https://arrry.in/resources/category/[slug]` | `index, follow` | `<Category> Tools & Resources \| ARRRY` |
| `/resources/category/[slug]?page=N` | `https://arrry.in/resources/category/[slug]?page=N` | `index, follow` | `<Category> Tools & Resources — Page N \| ARRRY` |
| `/resources/category/[slug]?q=...` | `https://arrry.in/resources/category/[slug]` | `noindex, nofollow` | `<Category> Tools & Resources \| ARRRY` |
| `/resources/[slug]` (with genuine review) | `https://arrry.in/resources/[slug]` | `index, follow` | Editorial override or `<Name> Review, Features & Pricing \| ARRRY` |
| `/resources/[slug]` (without review) | `https://arrry.in/resources/[slug]` | `index, follow` | `<Name> — Features & Pricing \| ARRRY` |
| `/disclosure` | `https://arrry.in/disclosure` | `index, follow` | `Affiliate Disclosure & Editorial Transparency \| ARRRY` |
| `/admin/**`, `/admin/login` | — | `noindex, nofollow, nocache` | `Administration` |
